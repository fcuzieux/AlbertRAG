import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Collection, Document, CollectionsListResponse, DocumentsListResponse } from '../types';
import { useConfig } from './ConfigContext';
import { useWebhook } from '../hooks/useWebhook';
import { useToast } from './ToastContext';

interface CollectionsContextType {
  collections: Collection[];
  documents: Document[];
  selectedCollection: Collection | null;
  loading: boolean;
  error: string | null;
  fetchCollections: () => Promise<void>;
  createCollection: (name: string, description: string, visibility: 'public' | 'private') => Promise<Collection | null>;
  deleteCollection: (collectionId: number) => Promise<boolean>;
  fetchDocuments: (collectionId: number, limit?: number, offset?: number) => Promise<{ success: boolean }>;
  selectCollection: (collection: Collection | null) => void;
}

const CollectionsContext = createContext<CollectionsContextType | undefined>(undefined);

interface CollectionsProviderProps {
  children: ReactNode;
}

export const CollectionsProvider: React.FC<CollectionsProviderProps> = ({ children }) => {
  const { config } = useConfig();
  const { callWebhook, loading: webhookLoading } = useWebhook();
  const { error: showError, success } = useToast();
  
  const [collections, setCollections] = useState<Collection[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedCollection, setSelectedCollection] = useState<Collection | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCollections = useCallback(async () => {
    if (!config.baseUrl || config.baseUrl.trim() === '') {
      setCollections([]);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await callWebhook('albert-rag-collections-list', {});
      
      if (result.error) {
        throw new Error(result.error);
      }

      const responseData = result.data as CollectionsListResponse;
      
      if (responseData.data && Array.isArray(responseData.data)) {
        setCollections(responseData.data);
      } else if (Array.isArray(result.data)) {
        setCollections(result.data);
      } else {
        setCollections([]);
      }
    } catch (err) {
      console.error('Failed to fetch collections:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch collections';
      setError(errorMessage);
      showError('Erreur', errorMessage);
      setCollections([]);
    } finally {
      setLoading(false);
    }
  }, [config.baseUrl, callWebhook, showError]);

  const createCollection = useCallback(async (name: string, description: string, visibility: 'public' | 'private') => {
    if (!config.baseUrl || config.baseUrl.trim() === '') {
      showError('Erreur', 'URL de base non configurée');
      return null;
    }

    if (!name || name.trim() === '') {
      showError('Erreur', 'Le nom de la collection est requis');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await callWebhook('albert-rag-collections-create', {
        name: name.trim(),
        description: description.trim() || null,
        visibility: visibility,
      });

      if (result.error) {
        throw new Error(result.error);
      }

      const newCollection = result.data as Collection;
      
      // Rafraîchir la liste des collections
      await fetchCollections();
      
      // Sélectionner la nouvelle collection
      setSelectedCollection(newCollection);
      
      // Charger les documents de la nouvelle collection
      await fetchDocuments(newCollection.id);
      
      success('Succès', 'Collection créée avec succès');
      return newCollection;
    } catch (err) {
      console.error('Failed to create collection:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to create collection';
      setError(errorMessage);
      showError('Erreur', errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [config.baseUrl, callWebhook, fetchCollections, showError, success]);

  const deleteCollection = useCallback(async (collectionId: number) => {
    if (!config.baseUrl || config.baseUrl.trim() === '') {
      showError('Erreur', 'URL de base non configurée');
      return false;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await callWebhook('albert-rag-collections-delete', {
        collection_id: collectionId,
      });

      if (result.error) {
        throw new Error(result.error);
      }

      // Rafraîchir la liste des collections
      await fetchCollections();
      
      // Réinitialiser la collection sélectionnée si c'est celle supprimée
      if (selectedCollection && selectedCollection.id === collectionId) {
        setSelectedCollection(null);
        setDocuments([]);
      }
      
      success('Succès', 'Collection supprimée avec succès');
      return true;
    } catch (err) {
      console.error('Failed to delete collection:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete collection';
      setError(errorMessage);
      showError('Erreur', errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  }, [config.baseUrl, callWebhook, fetchCollections, selectedCollection, showError, success]);

  const fetchDocuments = useCallback(async (collectionId: number, limit: number = 20, offset: number = 0) => {
    if (!config.baseUrl || config.baseUrl.trim() === '') {
      setDocuments([]);
      return { success: true };
    }

    setLoading(true);
    setError(null);

    try {
      const result = await callWebhook('albert-rag-list', {
        collection_id: collectionId,
        limit: limit,
        offset: offset,
      });

      if (result.error) {
        throw new Error(result.error);
      }

      const responseData = result.data as DocumentsListResponse;
      let docs: Document[] = [];
      
      if (responseData.data && Array.isArray(responseData.data)) {
        docs = responseData.data;
      } else if (Array.isArray(result.data)) {
        docs = result.data;
      }
      
      setDocuments(docs);
      return { success: true };
    } catch (err) {
      console.error('Failed to fetch documents:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch documents';
      setError(errorMessage);
      setDocuments([]);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [config.baseUrl, callWebhook]);

  const selectCollection = useCallback((collection: Collection | null) => {
    setSelectedCollection(collection);
    if (collection) {
      fetchDocuments(collection.id);
    } else {
      setDocuments([]);
    }
  }, [fetchDocuments]);

  // Rafraîchir automatiquement les collections quand l'URL change
  // (optionnel, mais utile si l'utilisateur change la config)

  const value: CollectionsContextType = {
    collections,
    documents,
    selectedCollection,
    loading: loading || webhookLoading,
    error,
    fetchCollections,
    createCollection,
    deleteCollection,
    fetchDocuments,
    selectCollection,
  };

  return (
    <CollectionsContext.Provider value={value}>
      {children}
    </CollectionsContext.Provider>
  );
};

export const useCollections = (): CollectionsContextType => {
  const context = useContext(CollectionsContext);
  if (!context) {
    throw new Error('useCollections must be used within a CollectionsProvider');
  }
  return context;
};
