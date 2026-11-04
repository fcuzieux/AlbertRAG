import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Model } from '../types';
import { useConfig } from './ConfigContext';

interface ModelsContextType {
  models: Model[];
  loading: boolean;
  error: string | null;
  refreshModels: () => Promise<void>;
}

const ModelsContext = createContext<ModelsContextType | undefined>(undefined);

interface ModelsProviderProps {
  children: ReactNode;
}

// Modèles par défaut (fallback si le webhook échoue)
const DEFAULT_MODELS: Model[] = [
  { id: 'openai/gpt-oss-120b', name: 'OpenAI GPT OSS 120B', provider: 'OpenAI' },
  { id: 'mistral/mistral-7b', name: 'Mistral 7B', provider: 'Mistral' },
  { id: 'mistral/mixtral-8x7b', name: 'Mistral Mixtral 8x7B', provider: 'Mistral' },
];

export const ModelsProvider: React.FC<ModelsProviderProps> = ({ children }) => {
  const { config } = useConfig();
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchModels = useCallback(async () => {
    // Si l'URL de base n'est pas configurée ou est vide, utiliser les modèles par défaut
    if (!config.baseUrl || config.baseUrl.trim() === '') {
      setModels(DEFAULT_MODELS);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Vérifier que l'URL est valide avant d'appeler
      if (!config.baseUrl || config.baseUrl.trim() === '') {
        console.log('ModelsContext: No base URL configured, using default models');
        setModels(DEFAULT_MODELS);
        return;
      }

      const url = `${config.baseUrl.replace(/\/$/, '')}/albert-rag-models-list`;
      console.log(`ModelsContext: Fetching models from ${url}`);
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(config.timeout),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const responseData = await response.json();
      console.log('ModelsContext: Response data:', responseData);
      
      // Gérer la structure de réponse d'Albert RAG
      // Format attendu: { object: "list", data: [{ id: "...", aliases: [...] }, ...] }
      let fetchedModels: Model[];
      
      if (responseData.data && Array.isArray(responseData.data)) {
        // Structure Albert RAG avec data
        fetchedModels = responseData.data.map((model: any) => {
          // Extraire le nom du modèle
          // Préférer les aliases qui contiennent un '/' (ex: "openai/gpt-oss-120b")
          // sinon utiliser le premier alias, sinon l'id
          let name = model.id;
          if (model.aliases && model.aliases.length > 0) {
            // Chercher un alias avec un '/' (nom complet du modèle)
            const fullNameAlias = model.aliases.find((a: string) => a.includes('/'));
            name = fullNameAlias || model.aliases[0];
          }
          return {
            id: model.id,
            name: name,
            provider: model.owned_by || model.provider,
            context_length: model.max_context_length,
            description: model.description,
          };
        });
      } else if (Array.isArray(responseData)) {
        // Si la réponse est un tableau direct
        fetchedModels = responseData.map((model: any) => ({
          id: model.id || model.name,
          name: model.name || model.id,
          provider: model.provider,
          context_length: model.context_length,
          description: model.description,
        }));
      } else if (responseData.models && Array.isArray(responseData.models)) {
        // Si la réponse a une propriété models
        fetchedModels = responseData.models.map((model: any) => ({
          id: model.id || model.name,
          name: model.name || model.id,
          provider: model.provider,
          context_length: model.context_length,
          description: model.description,
        }));
      } else {
        // Si on ne comprend pas la structure, utiliser les modèles par défaut
        console.warn('Unknown response structure:', responseData);
        fetchedModels = DEFAULT_MODELS;
      }

      // Si aucun modèle n'a été récupéré, utiliser les modèles par défaut
      if (!fetchedModels || fetchedModels.length === 0) {
        console.log('ModelsContext: No models found, using defaults');
        fetchedModels = DEFAULT_MODELS;
      } else {
        console.log(`ModelsContext: Loaded ${fetchedModels.length} models`);
      }

      setModels(fetchedModels);
    } catch (err) {
      console.error('Failed to fetch models:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch models');
      // En cas d'erreur, utiliser les modèles par défaut
      setModels(DEFAULT_MODELS);
    } finally {
      setLoading(false);
    }
  }, [config.baseUrl, config.timeout]);

  // Charger les modèles au montage et quand l'URL de base change
  useEffect(() => {
    fetchModels();
  }, [fetchModels]);

  const refreshModels = useCallback(async () => {
    await fetchModels();
  }, [fetchModels]);

  return (
    <ModelsContext.Provider value={{ models, loading, error, refreshModels }}>
      {children}
    </ModelsContext.Provider>
  );
};

export const useModels = (): ModelsContextType => {
  const context = useContext(ModelsContext);
  if (!context) {
    throw new Error('useModels must be used within a ModelsProvider');
  }
  return context;
};
