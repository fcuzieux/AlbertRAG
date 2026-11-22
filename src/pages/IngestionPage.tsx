import { useState, FormEvent } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { Textarea } from '../components/Textarea';
import { useWebhook } from '../hooks/useWebhook';
import { useToast } from '../contexts/ToastContext';
import { useConfig } from '../contexts/ConfigContext';
import { useCollections } from '../contexts/CollectionsContext';
import { useUser } from '../contexts/UserContext';

export const IngestionPage: React.FC = () => {
  const { config } = useConfig();
  const { collections } = useCollections();
  const { user } = useUser();
  const { callWebhook, loading } = useWebhook();
  const { success, error } = useToast();
  
  // Filtrer les collections appartenant à l'utilisateur
  const userCollections = collections.filter(
    (collection) => user && collection.owner === user.id
  );
  
  // Trier les collections : d'abord les privées, puis les publiques
  const sortedUserCollections = [...userCollections].sort((a, b) => {
    const aIsPrivate = a.visibility === 'private';
    const bIsPrivate = b.visibility === 'private';
    // Privées en premier
    if (aIsPrivate && !bIsPrivate) return -1;
    if (!aIsPrivate && bIsPrivate) return 1;
    return 0;
  });

  const [formData, setFormData] = useState({
    collection_id: '',
    source: '',
    content: ''
  });
  
  const [result, setResult] = useState<any>(null);

  const handleFieldChange = (fieldName: string, value: string) => 
    setFormData(prev => ({ ...prev, [fieldName]: value }));

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.collection_id) {
      error('Erreur', 'Le champ collection_id est requis');
      return;
    }
    if (!formData.content) {
      error('Erreur', 'Le champ content est requis');
      return;
    }
    
    try {
      const payload = {
        collection_id: Number(formData.collection_id),
        source: formData.source || 'document',
        content: formData.content
      };
      
      const result = await callWebhook('albert-rag-ingest', payload);
      if (result.error) {
        error('Erreur', result.error);
      } else {
        setResult(result.data);
        success('Succès', 'Document ingéré avec succès');
      }
    } catch (err) {
      error('Erreur', 'Une erreur est survenue');
    }
  };

  const clearForm = () => {
    setFormData({
      collection_id: '',
      source: '',
      content: ''
    });
    setResult(null);
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="ds-page-title">Ingestion RAG</h1>
        <p className="r-card-desc">
          Recevoir un document, le découper en chunks et l'envoyer dans une collection Albert.
        </p>
      </div>

      {/* Informations */}
      <Card title="Informations">
        <p className="r-card-desc mb-4">
          Recevoir un document, le découper en chunks et l'envoyer dans une collection Albert.
        </p>
        <code className="r-code-block">
          {(() => {
            let baseUrl = config.baseUrl.replace(/\/$/, '');
            if (!baseUrl.match(/\/webhook(\/|$)/)) {
              baseUrl = `${baseUrl}/webhook`;
            }
            return `${baseUrl}/albert-rag-ingest`;
          })()}
        </code>
      </Card>

      {/* Formulaire d'ingestion */}
      <Card title="Formulaire d'ingestion">
        <form onSubmit={handleSubmit} className="ds-row" style={{ flexDirection: 'column', gap: '16px' }}>
          <Select
            label="Collection *"
            value={formData.collection_id}
            onChange={(e) => handleFieldChange('collection_id', e.target.value)}
            required
            disabled={sortedUserCollections.length === 0}
            options={[
              { value: '', label: sortedUserCollections.length === 0 ? 'Aucune collection disponible' : 'Sélectionnez une collection' },
              ...sortedUserCollections.map((collection) => {
                const isPrivate = collection.visibility === 'private';
                const visibilityLabel = isPrivate ? 'Privée' : 'Publique';
                return {
                  value: collection.id.toString(),
                  label: `${collection.name} [${visibilityLabel}] (ID: ${collection.id})`
                };
              })
            ]}
          />
          
          <Input
            label="Source"
            value={formData.source}
            onChange={(e) => handleFieldChange('source', e.target.value)}
            placeholder="mon-document-kebab-case"
          />
          
          <Textarea
            label="Contenu *"
            value={formData.content}
            onChange={(e) => handleFieldChange('content', e.target.value)}
            placeholder="# Titre\n\nLe texte du document..."
            rows={8}
            required
          />
          
          <div className="flex gap-3 pt-4">
            <Button type="submit" variant="primary" isLoading={loading}>
              <span className="material-icons-round">upload</span>
              Ingestion le document
            </Button>
            <Button type="button" variant="secondary" onClick={clearForm}>
              <span className="material-icons-round">delete</span>
              Effacer
            </Button>
          </div>
        </form>
      </Card>

      {/* Résultats */}
      {result && (
        <Card title="Résultats">
          <details className="r-accordion">
            <summary className="r-accordion-trigger">
              <span>Voir les données complètes</span>
              <span className="material-icons-round r-accordion-chevron">expand_more</span>
            </summary>
            <div className="r-accordion-body">
              <pre className="r-code-block">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          </details>
        </Card>
      )}
    </div>
  );
};
