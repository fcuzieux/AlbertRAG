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

// Modèles par défaut - seront remplacés par les modèles de l'API une fois l'URL configurée
const DEFAULT_MODELS: Model[] = [];

export const ModelsProvider: React.FC<ModelsProviderProps> = ({ children }) => {
  const { config } = useConfig();
  const [models, setModels] = useState<Model[]>(DEFAULT_MODELS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchModels = useCallback(async () => {
    // Si l'URL de base n'est pas configurée ou est vide, ne pas charger de modèles
    if (!config.baseUrl || config.baseUrl.trim() === '') {
      setModels(DEFAULT_MODELS);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Assurer que l'URL contient /webhook/ pour les webhooks n8n
      let baseUrl = config.baseUrl.replace(/\/$/, '');
      if (!baseUrl.match(/\/webhook(\/|$)/)) {
        baseUrl = `${baseUrl}/webhook`;
      }
      const url = `${baseUrl}/albert-rag-models-list`;
      
      const response = await fetch(url, {
        method: 'POST',  // Utiliser POST au lieu de GET pour éviter les problèmes CORS
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),  // Body vide pour GET-like
        signal: AbortSignal.timeout(config.timeout),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const responseData = await response.json();

      // Gérer la structure de réponse d'Albert RAG
      // Format attendu: { object: "list", data: [{ id: "...", type: "...", aliases: [...] }, ...] }
      let fetchedModels: Model[] = [];

      if (responseData.data && Array.isArray(responseData.data)) {
        // Structure Albert RAG avec data
        // Filtrer uniquement les modèles de type text-generation
        fetchedModels = responseData.data
          .filter((model: any) => model.type === 'text-generation')
          .map((model: any) => {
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
        fetchedModels = responseData
          .filter((model: any) => model.type === 'text-generation' || model.id.includes('text-generation'))
          .map((model: any) => ({
            id: model.id || model.name,
            name: model.name || model.id,
            provider: model.provider,
            context_length: model.context_length,
            description: model.description,
          }));
      } else if (responseData.models && Array.isArray(responseData.models)) {
        // Si la réponse a une propriété models
        fetchedModels = responseData.models
          .filter((model: any) => model.type === 'text-generation' || model.id.includes('text-generation'))
          .map((model: any) => ({
            id: model.id || model.name,
            name: model.name || model.id,
            provider: model.provider,
            context_length: model.context_length,
            description: model.description,
          }));
      }

      // Si aucun modèle de type text-generation n'a été trouvé, ne pas utiliser de fallback
      // La select box affichera juste "Aucun"
      setModels(fetchedModels);
    } catch (err) {
      console.error('Failed to fetch models:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch models');
      // En cas d'erreur, garder un tableau vide pour forcer l'utilisateur à corriger l'URL
      setModels(DEFAULT_MODELS);
    } finally {
      setLoading(false);
    }
  }, [config.baseUrl, config.timeout]);

  // Charger les modèles quand l'URL de base change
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
