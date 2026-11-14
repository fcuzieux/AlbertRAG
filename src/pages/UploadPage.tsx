import { useState, FormEvent, ChangeEvent } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { useToast } from '../contexts/ToastContext';
import { useConfig } from '../contexts/ConfigContext';
import { useCollections } from '../contexts/CollectionsContext';
import { useUser } from '../contexts/UserContext';

export const UploadPage: React.FC = () => {
  const { config } = useConfig();
  const { collections, fetchCollections } = useCollections();
  const { user } = useUser();
  const { success, error: showError } = useToast();

  const [formData, setFormData] = useState({
    file: null as File | null,
    collection_id: '',
    name: '',
    metadata: '',
    chunk_size: '',
    chunk_overlap: '',
    chunk_min_size: '',
  });

  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Filtrer les collections appartenant à l'utilisateur
  const userCollections = collections.filter(
    (collection) => user && collection.owner === user.id
  );

  const handleFieldChange = (fieldName: string, value: string) => {
    setFormData(prev => ({ ...prev, [fieldName]: value }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFormData(prev => ({ ...prev, file: e.target.files![0] }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.file) {
      showError('Erreur', 'Le fichier est requis');
      return;
    }

    if (!formData.collection_id) {
      showError('Erreur', 'L\'ID de la collection est requis');
      return;
    }

    // Vérifier l'extension du fichier
    const allowedExtensions = ['.pdf', '.html', '.htm', '.md', '.markdown', '.txt', '.text'];
    const fileName = formData.file.name.toLowerCase();
    const hasValidExtension = allowedExtensions.some(ext => fileName.endsWith(ext));

    if (!hasValidExtension) {
      showError('Erreur', `Extension non acceptée. Formats acceptés : ${allowedExtensions.join(', ')}`);
      return;
    }

    // Vérifier la taille du fichier (max 20 Mo)
    if (formData.file.size > 20 * 1024 * 1024) {
      showError('Erreur', 'Fichier trop volumineux (max 20 Mo)');
      return;
    }

    setLoading(true);
    try {
      const formDataToSend = new FormData();
      
      // Ajouter le fichier
      formDataToSend.append('file', formData.file);
      
      // Ajouter les autres champs
      formDataToSend.append('collection_id', String(formData.collection_id));
      
      if (formData.name) {
        formDataToSend.append('name', formData.name);
      }
      
      if (formData.metadata) {
        formDataToSend.append('metadata', formData.metadata);
      }
      
      if (formData.chunk_size) {
        formDataToSend.append('chunk_size', formData.chunk_size);
      }
      
      if (formData.chunk_overlap) {
        formDataToSend.append('chunk_overlap', formData.chunk_overlap);
      }
      
      if (formData.chunk_min_size) {
        formDataToSend.append('chunk_min_size', formData.chunk_min_size);
      }

      const url = `${config.baseUrl.replace(/\/$/, '')}/albert-upload-file`;
      
      const response = await fetch(url, {
        method: 'POST',
        body: formDataToSend,
        signal: AbortSignal.timeout(config.timeout),
      });

      const resultData = await response.json();

      if (!response.ok) {
        throw new Error(resultData.error || 'Échec de l\'upload du fichier');
      }

      setResult(resultData);
      success('Succès', 'Fichier uploadé avec succès');
      
      // Rafraîchir les collections pour voir le nouveau document
      await fetchCollections();
      
    } catch (err) {
      console.error('Failed to upload file:', err);
      const errorMessage = err instanceof Error ? err.message : 'Échec de l\'upload du fichier';
      showError('Erreur', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setFormData({
      file: null,
      collection_id: '',
      name: '',
      metadata: '',
      chunk_size: '',
      chunk_overlap: '',
      chunk_min_size: '',
    });
    setResult(null);
  };

  const isConfigValid = config.baseUrl && config.baseUrl.trim() !== '';

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="ds-page-title">Upload de fichier</h1>
        <p className="r-card-desc">
          Recevoir un fichier, l'envoyer à Albert pour découpage en chunks et vectorisation.
        </p>
      </div>

      {!isConfigValid ? (
        <Card title="Configuration requise">
          <p className="r-card-desc">
            Veuillez configurer l'URL de base dans la page Configuration pour utiliser l'upload de fichiers.
          </p>
        </Card>
      ) : (
        <>
          {/* Informations */}
          <Card title="Informations">
            <p className="r-card-desc mb-4">
              Upload d'un fichier vers Albert pour découpage automatique en chunks et vectorisation.
            </p>
            <p className="r-card-desc mb-4">
              <strong>Formats acceptés :</strong> .pdf, .html, .htm, .md, .markdown, .txt, .text
            </p>
            <p className="r-card-desc mb-4">
              <strong>Taille maximale :</strong> 20 Mo
            </p>
            <code className="r-code-block">
              {config.baseUrl.replace(/\/$/, '')}/albert-upload-file
            </code>
          </Card>

          {/* Formulaire d'upload */}
          <Card title="Upload un fichier">
            <form onSubmit={handleSubmit} className="ds-row" style={{ flexDirection: 'column', gap: '16px' }}>
              {/* Sélection de collection */}
              {userCollections.length > 0 ? (
                <Select
                  label="Collection *"
                  value={formData.collection_id}
                  onChange={(e) => handleFieldChange('collection_id', e.target.value)}
                  required
                  options={[
                    { value: '', label: 'Sélectionnez une collection' },
                    ...userCollections.map((collection) => ({
                      value: collection.id.toString(),
                      label: `${collection.name} (ID: ${collection.id})`
                    }))
                  ]}
                />
              ) : (
                <p className="r-card-desc">
                  Aucune collection disponible. Créez-en une d'abord.
                </p>
              )}

              {/* Sélection de fichier */}
              <div className="ds-col">
                <label className="r-input-label">Fichier *</label>
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept=".pdf,.html,.htm,.md,.markdown,.txt,.text"
                  required
                  className="r-input"
                  style={{ display: 'block', width: '100%' }}
                />
                {formData.file && (
                  <p className="r-card-desc" style={{ marginTop: '8px', fontSize: '13px' }}>
                    Fichier sélectionné : {formData.file.name} ({Math.round(formData.file.size / 1024)} Ko)
                  </p>
                )}
              </div>

              {/* Nom du document */}
              <Input
                label="Nom du document"
                value={formData.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                placeholder="Nom du document (optionnel, par défaut : nom du fichier)"
              />

              {/* Metadata */}
              <Input
                label="Metadata (JSON)"
                value={formData.metadata}
                onChange={(e) => handleFieldChange('metadata', e.target.value)}
                placeholder='{"source":"mon-site"}'
              />

              {/* Paramètres de chunking */}
              <div className="ds-grid-3" style={{ gap: '12px' }}>
                <Input
                  label="Taille des chunks"
                  type="number"
                  value={formData.chunk_size}
                  onChange={(e) => handleFieldChange('chunk_size', e.target.value)}
                  placeholder="2048 (défaut)"
                />
                <Input
                  label="Chevauchement"
                  type="number"
                  value={formData.chunk_overlap}
                  onChange={(e) => handleFieldChange('chunk_overlap', e.target.value)}
                  placeholder="0 (défaut)"
                />
                <Input
                  label="Taille minimale"
                  type="number"
                  value={formData.chunk_min_size}
                  onChange={(e) => handleFieldChange('chunk_min_size', e.target.value)}
                  placeholder="0 (défaut)"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="primary" isLoading={loading} disabled={!isConfigValid || userCollections.length === 0}>
                  <span className="material-icons-round">upload</span>
                  Upload le fichier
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
        </>
      )}
    </div>
  );
};
