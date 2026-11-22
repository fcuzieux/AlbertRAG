import { useState, FormEvent } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { useWebhook } from '../hooks/useWebhook';
import { useToast } from '../contexts/ToastContext';
import { useConfig } from '../contexts/ConfigContext';
import { useCollections } from '../contexts/CollectionsContext';
import { useUser } from '../contexts/UserContext';

const API_ENDPOINTS = [
  { id: 'models-list', name: 'Lister les modèles', path: 'albert-rag-models-list', fields: [] },
  { id: 'collections-list', name: 'Lister les collections', path: 'albert-rag-collections-list', fields: [
    { name: 'visibility', type: 'select', label: 'Visibilité', options: [{ value: '', label: 'Toutes' }, { value: 'public', label: 'Publiques' }, { value: 'private', label: 'Privées' }] },
    { name: 'limit', type: 'number', label: 'Limite', placeholder: '100' },
    { name: 'offset', type: 'number', label: 'Offset', placeholder: '0' },
  ]},
  { id: 'collections-create', name: 'Créer une collection', path: 'albert-rag-collections-create', fields: [
    { name: 'name', type: 'string', label: 'Nom', required: true, placeholder: 'mon-cours' },
    { name: 'description', type: 'string', label: 'Description', placeholder: 'Description optionnelle' },
    { name: 'visibility', type: 'select', label: 'Visibilité', options: [{ value: 'private', label: 'Privée' }, { value: 'public', label: 'Publique' }] },
  ]},
  { id: 'collections-update', name: 'Mettre à jour une collection', path: 'albert-rag-collections-update', fields: [
    { name: 'collection_id', type: 'number', label: 'ID Collection', required: true, placeholder: '12345' },
    { name: 'name', type: 'string', label: 'Nom', placeholder: 'Nouveau nom' },
    { name: 'description', type: 'string', label: 'Description', placeholder: 'Nouvelle description' },
    { name: 'visibility', type: 'select', label: 'Visibilité', options: [{ value: 'private', label: 'Privée' }, { value: 'public', label: 'Publique' }] },
  ]},
  { id: 'collections-delete', name: 'Supprimer une collection', path: 'albert-rag-collections-delete', fields: [
    { name: 'collection_id', type: 'number', label: 'ID Collection', required: true, placeholder: '12345' },
  ]},
  { id: 'documents-list', name: 'Lister les documents', path: 'albert-rag-list', fields: [
    { name: 'collection_id', type: 'number', label: 'ID Collection', required: true, placeholder: '12345' },
    { name: 'limit', type: 'number', label: 'Limite', placeholder: '100' },
    { name: 'offset', type: 'number', label: 'Offset', placeholder: '0' },
  ]},
  { id: 'document-delete', name: 'Supprimer un document', path: 'albert-rag-delete', fields: [
    { name: 'document_id', type: 'number', label: 'ID Document', required: true, placeholder: '42' },
  ]},
  { id: 'document-edit', name: 'Editer un document', path: 'albert-rag-edit', fields: [
    { name: 'document_id', type: 'number', label: 'ID Document', required: true, placeholder: '42' },
  ]},
  { id: 'chunks-list', name: 'Lister les chunks', path: 'albert-rag-chunks', fields: [
    { name: 'document_id', type: 'number', label: 'ID Document', required: true, placeholder: '42' },
    { name: 'limit', type: 'number', label: 'Limite', placeholder: '20' },
    { name: 'offset', type: 'number', label: 'Offset', placeholder: '0' },
  ]},
  { id: 'search', name: 'Recherche sémantique', path: 'albert-rag-search', fields: [
    { name: 'collection_id', type: 'number', label: 'ID Collection', required: true, placeholder: '12345' },
    { name: 'query', type: 'string', label: 'Requête', required: true, placeholder: 'Ma question...' },
    { name: 'method', type: 'select', label: 'Méthode', options: [{ value: 'semantic', label: 'Sémantique' }, { value: 'keyword', label: 'Mots-clés' }], defaultValue: 'semantic' },
    { name: 'limit', type: 'number', label: 'Limite', required: true, placeholder: '5' },
    { name: 'score_threshold', type: 'number', label: 'Seuil de score', placeholder: '0.3' },
  ]},
];

export const ApiPage: React.FC = () => {
  const { config } = useConfig();
  const { callWebhook, loading } = useWebhook();
  const { success, error } = useToast();
  const { collections } = useCollections();
  const { user } = useUser();
  const [activeEndpoint, setActiveEndpoint] = useState('models-list');
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [results, setResults] = useState<Record<string, any>>({});
  
  // Collections de l'utilisateur (pour Supprimer, Mettre à jour, etc.)
  const userCollectionsList = collections.filter(
    (collection) => user && collection.owner === user.id
  );
  const sortedUserCollections = [...userCollectionsList].sort((a, b) => {
    const aIsPrivate = a.visibility === 'private';
    const bIsPrivate = b.visibility === 'private';
    if (aIsPrivate && !bIsPrivate) return -1;
    if (!aIsPrivate && bIsPrivate) return 1;
    return 0;
  });
  
  // Toutes les collections (pour Recherche, Lister documents)
  const sortedAllCollections = [...collections].sort((a, b) => {
    const aIsUserPrivate = user && a.owner === user.id && a.visibility === 'private';
    const bIsUserPrivate = user && b.owner === user.id && b.visibility === 'private';
    const aIsUserPublic = user && a.owner === user.id && a.visibility === 'public';
    const bIsUserPublic = user && b.owner === user.id && b.visibility === 'public';
    
    // Ordre : 1. Privées de l'utilisateur, 2. Publiques de l'utilisateur, 3. Publiques des autres
    if (aIsUserPrivate && !bIsUserPrivate) return -1;
    if (!aIsUserPrivate && bIsUserPrivate) return 1;
    if (aIsUserPublic && !bIsUserPublic) return -1;
    if (!aIsUserPublic && bIsUserPublic) return 1;
    return 0;
  });
  
  const endpoint = API_ENDPOINTS.find(e => e.id === activeEndpoint) || API_ENDPOINTS[0];
  
  // Déterminer quelles collections utiliser selon l'endpoint
  const getCollectionsForEndpoint = () => {
    // Endpoints qui doivent montrer toutes les collections (publiques + privées)
    const allCollectionsEndpoints = ['search', 'documents-list'];
    return allCollectionsEndpoints.includes(activeEndpoint) ? sortedAllCollections : sortedUserCollections;
  };
  
  const handleFieldChange = (fieldName: string, value: string | number) => 
    setFormData(prev => ({ ...prev, [fieldName]: value }));

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const requiredFields = endpoint.fields.filter(f => f.required);
    const missingFields = requiredFields.filter(f => !formData[f.name]);
    
    if (missingFields.length > 0) {
      error('Champs manquants', 'Les champs suivants sont requis: ' + missingFields.map(f => f.label).join(', '));
      return;
    }
    
    try {
      const payload: Record<string, any> = {};
      endpoint.fields.forEach(field => {
        if (formData[field.name] !== undefined && formData[field.name] !== '') {
          payload[field.name] = field.type === 'number' ? Number(formData[field.name]) : formData[field.name];
        }
      });
      
      const result = await callWebhook(endpoint.path, payload);
      if (result.error) {
        error('Erreur', result.error);
      } else {
        setResults(prev => ({ ...prev, [endpoint.id]: result.data }));
        success('Succès', 'Appel à ' + endpoint.name + ' réussi');
      }
    } catch (err) {
      error('Erreur', 'Une erreur est survenue');
    }
  };

  const clearForm = () => {
    setFormData({});
    setResults(prev => ({ ...prev, [endpoint.id]: undefined }));
  };

  const renderField = (field: any) => {
    const commonProps = {
      key: field.name,
      label: field.label,
      value: formData[field.name] || field.defaultValue || '',
      onChange: (e: any) => handleFieldChange(field.name, e.target.value),
      required: field.required,
      placeholder: field.placeholder
    };
    
    // Si c'est un champ collection_id et qu'on a des collections, utiliser un sélecteur
    if (field.name === 'collection_id') {
      const collectionsToUse = getCollectionsForEndpoint();
      
      if (collectionsToUse.length > 0) {
        return (
          <Select
            {...commonProps}
            options={[
              { value: '', label: 'Sélectionnez une collection' },
              ...collectionsToUse.map((collection) => {
                const isPrivate = collection.visibility === 'private';
                const visibilityLabel = isPrivate ? 'Privée' : 'Publique';
                const ownerLabel = user && collection.owner === user.id ? ' (à moi)' : '';
                return {
                  value: collection.id.toString(),
                  label: `${collection.name} [${visibilityLabel}${ownerLabel}] (ID: ${collection.id})`
                };
              })
            ]}
          />
        );
      }
    }
    
    if (field.type === 'select') return <Select {...commonProps} options={field.options || []} />;
    if (field.type === 'number') return <Input {...commonProps} type="number" />;
    return <Input {...commonProps} type="text" />;
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="ds-page-title">API RAG - Administration</h1>
      </div>

      {/* Sélection de l'endpoint */}
      <Card title="Sélectionner un endpoint">
        <div className="ds-row endpoint-buttons-container">
          {API_ENDPOINTS.map(ep => (
            <button
              key={ep.id}
              onClick={() => setActiveEndpoint(ep.id)}
              className={`r-btn r-btn-${activeEndpoint === ep.id ? 'primary' : 'secondary'} r-btn-sm`}
            >
              {ep.name}
            </button>
          ))}
        </div>
      </Card>

      {/* Formulaire */}
      <Card title={`Formulaire: ${endpoint.name}`}>
        <form onSubmit={handleSubmit} className="ds-row" style={{ flexDirection: 'column', gap: '16px' }}>
          {endpoint.fields.length > 0 ? (
            <div className="ds-grid-2">
              {endpoint.fields.map(renderField)}
            </div>
          ) : (
            <p className="r-card-desc">Cet endpoint ne nécessite pas de payload.</p>
          )}
          
          <div className="flex gap-3 pt-4">
            <Button type="submit" variant="primary" isLoading={loading}>
              <span className="material-icons-round">api</span>
              Appeler l'endpoint
            </Button>
            <Button type="button" variant="secondary" onClick={clearForm}>
              <span className="material-icons-round">delete</span>
              Effacer
            </Button>
          </div>
        </form>
      </Card>

      {/* Résultats */}
      {results[endpoint.id] && (
        <Card title="Résultats">
          <details className="r-accordion">
            <summary className="r-accordion-trigger">
              <span>Voir les données complètes</span>
              <span className="material-icons-round r-accordion-chevron">expand_more</span>
            </summary>
            <div className="r-accordion-body">
              <pre className="r-code-block">
                {JSON.stringify(results[endpoint.id], null, 2)}
              </pre>
            </div>
          </details>
        </Card>
      )}

      {/* URL de l'endpoint */}
      <Card title="URL de l'endpoint">
        <code className="r-code-block">
          {(() => {
            let baseUrl = config.baseUrl.replace(/\/$/, '');
            if (!baseUrl.match(/\/webhook(\/|$)/)) {
              baseUrl = `${baseUrl}/webhook`;
            }
            return `${baseUrl}/${endpoint.path}`;
          })()}
        </code>
      </Card>
    </div>
  );
};
