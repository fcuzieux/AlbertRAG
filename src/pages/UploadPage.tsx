import { useState, FormEvent, ChangeEvent, DragEvent } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { useToast } from '../contexts/ToastContext';
import { useConfig } from '../contexts/ConfigContext';
import { useCollections } from '../contexts/CollectionsContext';
import { useUser } from '../contexts/UserContext';

// Type pour un fichier avec son nom personnalisé
interface UploadFile {
  file: File;
  documentName: string;
}

export const UploadPage: React.FC = () => {
  const { config } = useConfig();
  const { collections, fetchCollections } = useCollections();
  const { user } = useUser();
  const { success, error: showError } = useToast();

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
    metadata: '',
    chunk_size: '',
    chunk_overlap: '',
    chunk_min_size: '',
  });

  const [files, setFiles] = useState<UploadFile[]>([]);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Helper pour extraire le nom sans extension
  const getNameWithoutExtension = (filename: string): string => {
    const lastDot = filename.lastIndexOf('.');
    return lastDot > 0 ? filename.substring(0, lastDot) : filename;
  };

  const handleFieldChange = (fieldName: string, value: string) => {
    setFormData(prev => ({ ...prev, [fieldName]: value }));
  };

  // Gestion de la sélection de fichiers
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).map(file => ({
        file,
        documentName: getNameWithoutExtension(file.name)
      }));
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  // Gestion du drag & drop
  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const newFiles = Array.from(e.dataTransfer.files).map(file => ({
        file,
        documentName: getNameWithoutExtension(file.name)
      }));
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  // Mise à jour du nom du document pour un fichier
  const handleDocumentNameChange = (index: number, newName: string) => {
    setFiles(prev => {
      const newFiles = [...prev];
      newFiles[index].documentName = newName;
      return newFiles;
    });
  };

  // Suppression d'un fichier de la liste
  const removeFile = (index: number) => {
    setFiles(prev => {
      const newFiles = [...prev];
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  // Upload d'un seul fichier
  const uploadSingleFile = async (uploadFile: UploadFile) => {
    if (!config.baseUrl || config.baseUrl.trim() === '') {
      throw new Error('URL de base non configurée');
    }

    // Vérifier l'extension du fichier
    const allowedExtensions = ['.pdf', '.html', '.htm', '.md', '.markdown', '.txt', '.text'];
    const fileName = uploadFile.file.name.toLowerCase();
    const hasValidExtension = allowedExtensions.some(ext => fileName.endsWith(ext));

    if (!hasValidExtension) {
      throw new Error(`Extension non acceptée : ${uploadFile.file.name}. Formats acceptés : ${allowedExtensions.join(', ')}`);
    }

    // Vérifier la taille du fichier (max 20 Mo)
    if (uploadFile.file.size > 20 * 1024 * 1024) {
      throw new Error(`Fichier trop volumineux : ${uploadFile.file.name} (${Math.round(uploadFile.file.size / 1024 / 1024)} Mo, max 20 Mo)`);
    }

    if (!formData.collection_id) {
      throw new Error('Aucune collection sélectionnée');
    }

    const formDataToSend = new FormData();
    formDataToSend.append('file', uploadFile.file);
    formDataToSend.append('collection_id', String(formData.collection_id));
    
    if (uploadFile.documentName) {
      formDataToSend.append('name', uploadFile.documentName);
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

    // Assurer que l'URL contient /webhook/ pour les webhooks n8n
    let baseUrl = config.baseUrl.replace(/\/$/, '');
    if (!baseUrl.match(/\/webhook(\/|$)/)) {
      baseUrl = `${baseUrl}/webhook`;
    }
    const url = `${baseUrl}/albert-upload-file`;
    
    const response = await fetch(url, {
      method: 'POST',
      body: formDataToSend,
      signal: AbortSignal.timeout(config.timeout),
    });

    return await response.json();
  };

  // Upload de tous les fichiers
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (files.length === 0) {
      showError('Erreur', 'Aucun fichier sélectionné');
      return;
    }

    if (!formData.collection_id) {
      showError('Erreur', 'La collection est requise');
      return;
    }

    setLoading(true);
    const results: any[] = [];
    let hasError = false;

    try {
      for (const uploadFile of files) {
        try {
          const result = await uploadSingleFile(uploadFile);
          
          if (!result.success) {
            throw new Error(result.error || 'Échec de l\'upload');
          }
          
          results.push(result);
          success('Succès', `Fichier "${uploadFile.file.name}" uploadé avec succès`);
        } catch (err) {
          console.error('Failed to upload file:', err);
          const errorMessage = err instanceof Error ? err.message : 'Échec de l\'upload';
          showError('Erreur', `"${uploadFile.file.name}": ${errorMessage}`);
          hasError = true;
        }
      }

      if (!hasError && results.length > 0) {
        setResult(results);
        // Réinitialiser les fichiers
        setFiles([]);
        // Rafraîchir les collections
        await fetchCollections();
      }
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setFiles([]);
    setFormData({
      collection_id: '',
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
          Recevoir un ou plusieurs fichiers, les envoyer à Albert pour découpage en chunks et vectorisation.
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
              Upload de fichiers vers Albert pour découpage automatique en chunks et vectorisation.
            </p>
            <p className="r-card-desc mb-4">
              <strong>Formats acceptés :</strong> .pdf, .html, .htm, .md, .markdown, .txt, .text
            </p>
            <p className="r-card-desc mb-4">
              <strong>Taille maximale par fichier :</strong> 20 Mo
            </p>
            <code className="r-code-block">
              {(() => {
                let baseUrl = config.baseUrl.replace(/\/$/, '');
                if (!baseUrl.match(/\/webhook(\/|$)/)) {
                  baseUrl = `${baseUrl}/webhook`;
                }
                return `${baseUrl}/albert-upload-file`;
              })()}
            </code>
          </Card>

          {/* Formulaire d'upload */}
          <Card title="Upload des fichiers">
            <form onSubmit={handleSubmit} className="ds-row" style={{ flexDirection: 'column', gap: '16px' }}>
              {/* Sélection de collection */}
              {sortedUserCollections.length > 0 ? (
                <Select
                  label="Collection *"
                  value={formData.collection_id}
                  onChange={(e) => handleFieldChange('collection_id', e.target.value)}
                  required
                  options={[
                    { value: '', label: 'Sélectionnez une collection' },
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
              ) : (
                <p className="r-card-desc">
                  Aucune collection disponible. Créez-en une d'abord.
                </p>
              )}

              {/* Zone de drag & drop / sélection de fichiers */}
              <div
                className="file-drop-zone"
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  id="file-input"
                  onChange={handleFileChange}
                  accept=".pdf,.html,.htm,.md,.markdown,.txt,.text"
                  multiple
                  style={{ display: 'none' }}
                />
                <label htmlFor="file-input" className="file-drop-label">
                  <div className="file-drop-icon">
                    <span className="material-icons-round">cloud_upload</span>
                  </div>
                  <div className="file-drop-text">
                    {isDragging ? (
                      <>
                        <strong>Déposez les fichiers ici</strong>
                        <p style={{ marginTop: '4px', fontSize: '13px' }}>Glissez-déposez ou cliquez pour sélectionner</p>
                      </>
                    ) : (
                      <>
                        <strong>Glissez-déposez des fichiers ici</strong>
                        <p style={{ marginTop: '4px', fontSize: '13px' }}>ou cliquez pour sélectionner</p>
                      </>
                    )}
                  </div>
                </label>
              </div>

              {/* Liste des fichiers sélectionnés */}
              {files.length > 0 && (
                <Card title={`Fichiers sélectionnés (${files.length})`} className="mt-4">
                  <div className="file-list-container">
                    <table className="r-table file-list-table">
                      <thead>
                        <tr>
                          <th>Nom du fichier</th>
                          <th>Nom du document</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {files.map((uploadFile, index) => (
                          <tr key={index}>
                            <td>
                              <code>{uploadFile.file.name}</code>
                              <div style={{ fontSize: '11px', color: 'var(--r-text-muted)' }}>
                                {Math.round(uploadFile.file.size / 1024)} Ko
                              </div>
                            </td>
                            <td>
                              <Input
                                value={uploadFile.documentName}
                                onChange={(e) => handleDocumentNameChange(index, e.target.value)}
                                className="r-input"
                                style={{ width: '100%' }}
                                placeholder="Nom du document"
                              />
                            </td>
                            <td>
                              <button
                                type="button"
                                onClick={() => removeFile(index)}
                                className="r-btn r-btn-sm r-btn-danger r-btn-icon"
                                title="Supprimer"
                              >
                                <span className="material-icons-round">delete</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}

              {/* Paramètres optionnels */}
              <Input
                label="Metadata (JSON)"
                value={formData.metadata}
                onChange={(e) => handleFieldChange('metadata', e.target.value)}
                placeholder='{"source":"mon-site"}'
              />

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
                <Button type="submit" variant="primary" isLoading={loading} disabled={!isConfigValid || sortedUserCollections.length === 0 || files.length === 0}>
                  <span className="material-icons-round">upload</span>
                  Upload les fichiers ({files.length})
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
