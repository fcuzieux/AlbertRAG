import { useState, FormEvent } from 'react';
import ReactMarkdown from 'react-markdown';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { Textarea } from '../components/Textarea';
import { useWebhook, WebhookResult } from '../hooks/useWebhook';
import { useToast } from '../contexts/ToastContext';
import { useConfig } from '../contexts/ConfigContext';
import { useModels } from '../contexts/ModelsContext';
import { useCollections } from '../contexts/CollectionsContext';
import { useUser } from '../contexts/UserContext';
import { modelsToOptions } from '../utils/modelUtils';

export const ChatPage: React.FC = () => {
  const { config } = useConfig();
  const { models, loading: modelsLoading } = useModels();
  const { collections } = useCollections();
  const { user } = useUser();
  const { callWebhook, loading } = useWebhook();
  const { success, error, warning } = useToast();
  
  const [retryCount, setRetryCount] = useState(0);
  
  // Trier les collections : d'abord les privées de l'utilisateur, puis les publiques
  const sortedCollections = [...collections].sort((a, b) => {
    const aIsUserPrivate = user && a.owner === user.id && a.visibility === 'private';
    const bIsUserPrivate = user && b.owner === user.id && b.visibility === 'private';
    const aIsUserPublic = user && a.owner === user.id && b.visibility === 'public';
    const bIsUserPublic = user && b.owner === user.id && b.visibility === 'public';
    
    // Ordre : 1. Privées de l'utilisateur, 2. Publiques de l'utilisateur, 3. Publiques des autres
    if (aIsUserPrivate && !bIsUserPrivate) return -1;
    if (!aIsUserPrivate && bIsUserPrivate) return 1;
    if (aIsUserPublic && !bIsUserPublic) return -1;
    if (!aIsUserPublic && bIsUserPublic) return 1;
    return 0;
  });

  // Options des modèles avec les modèles disponibles
  const modelOptions = modelsToOptions(models);
  
  // Déterminer le modèle par défaut : utiliser le defaultModel de la config ou le premier disponible
  const defaultModel = config.defaultModel || (modelOptions.length > 0 ? modelOptions[0].value : 'openai/gpt-oss-120b');
  
  const [formData, setFormData] = useState({
    collection_id: '',
    model: defaultModel,
    max_tokens: 1500,
    score_threshold: 0.3,
    rag_limit: 20,
    temperature: 0.4,
    system_prompt: 'Tu es un assistant pédagogique qui répond en s\'appuyant sur les extraits fournis. Cite pour chaque affirmation le numéro de l\'extrait concerné, sous la forme [1], [2], etc. Si l\'information ne figure dans aucun extrait, indique-le explicitement.',
    user_message: '',
  });
  
  const [result, setResult] = useState<any>(null);
  const [isThinking, setIsThinking] = useState(false);

  const handleFieldChange = (fieldName: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [fieldName]: value }));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault();
      const submitEvent = { preventDefault: () => {} } as FormEvent<HTMLFormElement>;
      handleSubmit(submitEvent);
    }
  };

  const callChatWebhook = async (): Promise<WebhookResult> => {
    const payload = {
      collection_id: Number(formData.collection_id),
      messages: [
        { role: 'system', content: formData.system_prompt },
        { role: 'user', content: formData.user_message },
      ],
      model: formData.model,
      max_tokens: Number(formData.max_tokens),
      score_threshold: Number(formData.score_threshold),
      rag_limit: Number(formData.rag_limit),
      temperature: Number(formData.temperature),
    };
    return await callWebhook('albert-rag-chat', payload);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.collection_id) {
      error('Erreur', 'Le champ collection_id est requis');
      return;
    }
    if (!formData.user_message) {
      error('Erreur', 'Le message utilisateur est requis');
      return;
    }

    setIsThinking(true);
    setRetryCount(0);
    
    try {
      let result: WebhookResult;
      
      // Premier essai
      result = await callChatWebhook();
      
      // Si timeout et pas encore de re-tentative, ré-essayer une fois
      if (result.isTimeout && retryCount === 0) {
        warning('Timeout', 'Timeout de l\'API Albert. Tentative de ré-essai...');
        setRetryCount(1);
        result = await callChatWebhook();
      }
      
      if (result.error) {
        error('Erreur', result.error);
      } else {
        setResult(result.data);
        success('Succès', 'Réponse générée avec succès');
      }
    } catch (err) {
      error('Erreur', 'Une erreur est survenue');
    } finally {
      setIsThinking(false);
    }
  };

  const clearForm = () => {
    setFormData({
      collection_id: '',
      model: config.defaultModel || 'openai/gpt-oss-120b',
      max_tokens: 1500,
      score_threshold: 0.3,
      rag_limit: 20,
      temperature: 0.4,
      system_prompt: 'Tu es un assistant pédagogique qui répond en s\'appuyant sur les extraits fournis. Cite pour chaque affirmation le numéro de l\'extrait concerné, sous la forme [1], [2], etc. Si l\'information ne figure dans aucun extrait, indique-le explicitement.',
      user_message: '',
    });
    setResult(null);
    setRetryCount(0);
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="ds-page-title">Chat RAG</h1>
        <p className="r-card-desc">
          Répondre à une question en s'appuyant sur les documents de votre collection Albert.
        </p>
      </div>

      {/* Informations */}
      <Card title="Informations">
        <p className="r-card-desc mb-4">
          Répondre à une question en s'appuyant sur les documents de votre collection Albert.
        </p>
        <code className="r-code-block">
          {config.baseUrl.replace(/\/$/, '')}/albert-rag-chat
        </code>
      </Card>

      {/* Paramètres RAG */}
      <Card title="Paramètres RAG">
        <form onSubmit={handleSubmit} className="ds-row" style={{ flexDirection: 'column', gap: '16px' }}>
          <div className="ds-grid-3">
            <Select
              label="Collection *"
              value={formData.collection_id}
              onChange={(e) => handleFieldChange('collection_id', e.target.value)}
              required
              disabled={sortedCollections.length === 0}
              options={[
                { value: '', label: sortedCollections.length === 0 ? 'Aucune collection disponible' : 'Sélectionnez une collection' },
                ...sortedCollections.map((collection) => {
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
            <Select
              label="Modèle"
              options={modelOptions}
              value={formData.model}
              onChange={(e) => handleFieldChange('model', e.target.value)}
              disabled={modelsLoading}
              hint={modelsLoading ? 'Chargement des modèles...' : 'Sélectionnez un modèle disponible'}
            />
            <Input
              label="Max Tokens"
              type="number"
              min="100"
              max="10000"
              step="100"
              value={formData.max_tokens}
              onChange={(e) => handleFieldChange('max_tokens', e.target.value)}
              placeholder="1500"
            />
            <Input
              label="Seuil de score"
              type="number"
              min="0"
              max="1"
              step="0.1"
              value={formData.score_threshold}
              onChange={(e) => handleFieldChange('score_threshold', e.target.value)}
              placeholder="0.3"
            />
            <Input
              label="Limite RAG"
              type="number"
              min="5"
              max="100"
              step="1"
              value={formData.rag_limit}
              onChange={(e) => handleFieldChange('rag_limit', e.target.value)}
              placeholder="20"
            />
            <Input
              label="Température"
              type="number"
              min="0"
              max="1"
              step="0.1"
              value={formData.temperature}
              onChange={(e) => handleFieldChange('temperature', e.target.value)}
              placeholder="0.4"
            />
          </div>
          
          <Textarea
            label="System Prompt"
            value={formData.system_prompt}
            onChange={(e) => handleFieldChange('system_prompt', e.target.value)}
            placeholder="Tu es un assistant pédagogique..."
            rows={3}
          />
          
          <Textarea
            label="Votre question *"
            value={formData.user_message}
            onChange={(e) => handleFieldChange('user_message', e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Posez votre question..."
            rows={4}
            required
          />
          
          <div className="flex gap-3 pt-4 items-center">
            <Button type="submit" variant="primary" isLoading={loading || isThinking}>
              <span className="material-icons-round">send</span>
              Envoyer
            </Button>
            <Button type="button" variant="secondary" onClick={clearForm}>
              <span className="material-icons-round">delete</span>
              Effacer
            </Button>
            {isThinking && (
              <span className="flex items-center gap-2 text-muted">
                <span className="material-icons-round animate-spin">hourglass_empty</span>
                Réflexion...
              </span>
            )}
          </div>
        </form>
      </Card>

      {/* Résultat */}
      {result && (
        <Card title="Réponse">
          <div className="chat-response-container">
            <div className="r-card" style={{ background: 'var(--r-surface-alt)', maxHeight: '400px', overflowY: 'auto' }}>
              <div className="r-markdown">
                <ReactMarkdown>
                  {result.choices?.[0]?.message?.content || 'Pas de réponse'}
                </ReactMarkdown>
              </div>
            </div>
          </div>
          
          {/* Sources */}
          {result.chunks && result.chunks.length > 0 && (
            <div className="mt-4">
              <div className="flex items-center gap-2 mb-2">
                <span>📎</span>
                <h3 className="r-stat-label" style={{ fontSize: '1.1rem', fontWeight: 600 }}>Sources</h3>
              </div>
              <div className="r-card" style={{ background: 'var(--r-surface)' }}>
                {result.chunks.map((chunk: any, index: number) => {
                  const metadata = chunk.metadata || chunk.chunk?.metadata || {};
                  const title = metadata.title || 'Document sans titre';
                  const date = metadata.date || null;
                  const uri = metadata.uri || metadata.source_uri || null;
                  const relevance = (chunk.score * 100).toFixed(0);
                  
                  return (
                    <div key={index} className="mb-3 pb-3" style={index < result.chunks.length - 1 ? { borderBottom: '1px solid var(--r-border)' } : {}}>
                      <div className="text-sm">
                        <span className="text-indigo-600 font-medium">[{index + 1}]</span>
                        <span className="ml-2">Pertinence: {relevance}%</span>
                        <span className="ml-2">- Source: "{title}"</span>
                        {date && <span className="ml-2 text-muted">date:"{date}"</span>}
                        {date && <br />}
                        {uri && (
                          <a 
                            href={uri} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="ml-2 text-indigo-600 hover:underline"
                          >
                            Link:"{uri}"
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          
          <div className="ds-grid-3 mt-4">
            <div className="r-stat-card">
              <span className="r-stat-label">Modèle</span>
              <span className="r-stat-value" style={{ fontSize: '1.2rem' }}>{result.model}</span>
            </div>
            <div className="r-stat-card">
              <span className="r-stat-label">Chunks</span>
              <span className="r-stat-value" style={{ fontSize: '1.2rem' }}>{result.rag_chunks}</span>
            </div>
            <div className="r-stat-card">
              <span className="r-stat-label">Durée</span>
              <span className="r-stat-value" style={{ fontSize: '1.2rem' }}>{result.duration_ms}ms</span>
            </div>
          </div>
          
          <div className="mt-4">
            <details className="r-accordion">
              <summary className="r-accordion-trigger">
                <span>Données techniques</span>
                <span className="material-icons-round r-accordion-chevron">expand_more</span>
              </summary>
              <div className="r-accordion-body">
                <pre className="r-code-block">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </div>
            </details>
          </div>
        </Card>
      )}
    </div>
  );
};
