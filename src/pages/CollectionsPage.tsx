import React, { useState, useEffect, FormEvent, KeyboardEvent } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { Textarea } from '../components/Textarea';
import { useCollections } from '../contexts/CollectionsContext';
import { useConfig } from '../contexts/ConfigContext';
import { useUser } from '../contexts/UserContext';
import { useWebhook } from '../hooks/useWebhook';
import { useToast } from '../contexts/ToastContext';
import { Collection } from '../types';

export const CollectionsPage: React.FC = () => {
  const { config } = useConfig();
  const { user } = useUser();
  const {
    collections,
    documents,
    selectedCollection,
    loading,
    error,
    fetchCollections,
    createCollection,
    deleteCollection,
    selectCollection,
    fetchDocuments,
  } = useCollections();

  // Form state for creating a new collection
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    visibility: 'private' as 'public' | 'private',
  });

  // State for add document form
  const [showAddDocumentForm, setShowAddDocumentForm] = useState(false);
  const [addDocumentFormData, setAddDocumentFormData] = useState({
    source: '',
    content: '',
  });
  const [addDocumentLoading, setAddDocumentLoading] = useState(false);
  
  // State for file upload
  interface UploadFile {
    file: File;
    documentName: string;
  }
  const [addDocumentFile, setAddDocumentFile] = useState<UploadFile | null>(null);
  
  // Pagination state for documents
  const [documentsPageSize, setDocumentsPageSize] = useState<number>(20);
  const [documentsCurrentPage, setDocumentsCurrentPage] = useState<number>(0);
  
  // Helper pour extraire le nom sans extension
  const getNameWithoutExtension = (filename: string): string => {
    const lastDot = filename.lastIndexOf('.');
    return lastDot > 0 ? filename.substring(0, lastDot) : filename;
  };
  
  // Charger les documents avec pagination
  const loadDocuments = async (collectionId: number, page: number = 0, pageSize: number = documentsPageSize) => {
    if (!collectionId) return;
    
    const offset = page * pageSize;
    setDocumentsCurrentPage(page);
    await fetchDocuments(collectionId, pageSize, offset);
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0 && files[0]) {
      const file: File = files[0];
      setAddDocumentFile({
        file,
        documentName: getNameWithoutExtension(file.name)
      });
    }
  };
  
  const handleFileDrop = (files: FileList) => {
    if (files.length > 0 && files[0]) {
      const file: File = files[0];
      setAddDocumentFile({
        file,
        documentName: getNameWithoutExtension(file.name)
      });
    }
  };

  // State for inline editing
  const { callWebhook } = useWebhook();
  const { success, error: showError } = useToast();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValues, setEditValues] = useState<{ name: string; description: string }>({ name: '', description: '' });
  
  // State for chunks
  const [chunks, setChunks] = useState<any[]>([]);
  const [chunksLoading, setChunksLoading] = useState(false);
  const [selectedDocumentForChunks, setSelectedDocumentForChunks] = useState<number | null>(null);

  // Load collections on mount and when config changes
  useEffect(() => {
    if (config.baseUrl && config.baseUrl.trim() !== '') {
      fetchCollections();
    }
  }, [config.baseUrl, fetchCollections]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCreateCollection = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      // Validation: name is required
      return;
    }

    await createCollection(formData.name, formData.description, formData.visibility);
    
    // Reset form
    setFormData({
      name: '',
      description: '',
      visibility: 'private',
    });
  };

  const handleDeleteCollection = async (collectionId: number) => {
    const confirmed = window.confirm('Êtes-vous sûr de vouloir supprimer cette collection ?');
    if (confirmed) {
      await deleteCollection(collectionId);
    }
  };

  const handleSelectCollection = async (collection: Collection) => {
    selectCollection(collection);
    // Réinitialiser la pagination et charger les documents
    setDocumentsCurrentPage(0);
    await loadDocuments(collection.id, 0, documentsPageSize);
  };

  const refreshAll = async () => {
    await fetchCollections();
    if (selectedCollection) {
      selectCollection(selectedCollection);
      await loadDocuments(selectedCollection.id, documentsCurrentPage, documentsPageSize);
    }
  };

  // Inline editing functions
  const startEditing = (collection: Collection) => {
    if (user && collection.owner === user.id) {
      setEditingId(collection.id);
      setEditValues({
        name: collection.name,
        description: collection.description || '',
      });
    }
  };

  const handleEditChange = (field: 'name' | 'description', value: string) => {
    setEditValues(prev => ({ ...prev, [field]: value }));
  };

  const handleKeyDown = async (e: KeyboardEvent<HTMLDivElement>, collection: Collection) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const confirmed = window.confirm(
        `Voulez-vous vraiment mettre à jour cette collection ?\n\nNouveau nom: ${editValues.name}\nNouvelle description: ${editValues.description}`
      );
      if (confirmed) {
        await updateCollection(collection.id, editValues.name, editValues.description);
      }
    }
    if (e.key === 'Escape') {
      setEditingId(null);
    }
  };

  const updateCollection = async (collectionId: number, newName: string, newDescription: string) => {
    if (!config.baseUrl || config.baseUrl.trim() === '') {
      showError('Erreur', 'URL de base non configurée');
      return;
    }

    try {
      const result = await callWebhook('albert-rag-collections-update', {
        collection_id: collectionId,
        name: newName,
        description: newDescription,
      });

      if (result.error) {
        throw new Error(result.error);
      }

      success('Succès', 'Collection mise à jour avec succès');
      setEditingId(null);
      // Rafraîchir les collections pour voir les modifications
      await fetchCollections();
    } catch (err) {
      console.error('Failed to update collection:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to update collection';
      showError('Erreur', errorMessage);
    }
  };

  const updateCollectionVisibility = async (collection: Collection) => {
    if (!config.baseUrl || config.baseUrl.trim() === '') {
      showError('Erreur', 'URL de base non configurée');
      return;
    }

    if (!user || collection.owner !== user.id) {
      showError('Erreur', 'Vous ne pouvez pas modifier cette collection');
      return;
    }

    const newVisibility = collection.visibility === 'public' ? 'private' : 'public';
    const confirmed = window.confirm(
      `Voulez-vous vraiment changer la visibilité de cette collection de "${collection.visibility}" à "${newVisibility}" ?`
    );

    if (!confirmed) {
      return;
    }

    try {
      const result = await callWebhook('albert-rag-collections-update', {
        collection_id: collection.id,
        visibility: newVisibility,
      });

      if (result.error) {
        throw new Error(result.error);
      }

      success('Succès', `Visibilité mise à jour vers "${newVisibility}" avec succès`);
      // Rafraîchir les collections pour voir les modifications
      await fetchCollections();
    } catch (err) {
      console.error('Failed to update collection visibility:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to update collection visibility';
      showError('Erreur', errorMessage);
    }
  };

  const deleteDocument = async (documentId: number) => {
    if (!config.baseUrl || config.baseUrl.trim() === '') {
      showError('Erreur', 'URL de base non configurée');
      return;
    }

    if (!selectedCollection || !user || selectedCollection.owner !== user.id) {
      showError('Erreur', 'Vous ne pouvez pas supprimer ce document');
      return;
    }

    const confirmed = window.confirm(
      'Êtes-vous sûr de vouloir supprimer ce document ?'
    );

    if (!confirmed) {
      return;
    }

    try {
      const result = await callWebhook('albert-rag-delete', {
        document_id: documentId,
      });

      if (result.error) {
        throw new Error(result.error);
      }

      success('Succès', 'Document supprimé avec succès');
      // Rafraîchir les documents de la collection
      if (selectedCollection) {
        await loadDocuments(selectedCollection.id, documentsCurrentPage, documentsPageSize);
      }
    } catch (err) {
      console.error('Failed to delete document:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete document';
      showError('Erreur', errorMessage);
    }
  };

  const handleAddDocumentFieldChange = (fieldName: string, value: string) => {
    setAddDocumentFormData(prev => ({ ...prev, [fieldName]: value }));
  };

  const handleAddDocument = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!selectedCollection) {
      showError('Erreur', 'Aucune collection sélectionnée');
      return;
    }

    if (!addDocumentFile) {
      showError('Erreur', 'Aucun fichier sélectionné');
      return;
    }

    if (!config.baseUrl || config.baseUrl.trim() === '') {
      showError('Erreur', 'URL de base non configurée');
      return;
    }

    setAddDocumentLoading(true);

    try {
      // Validation du fichier
      const allowedExtensions = ['.pdf', '.html', '.htm', '.md', '.markdown', '.txt', '.text'];
      const fileName = addDocumentFile.file.name.toLowerCase();
      const hasValidExtension = allowedExtensions.some(ext => fileName.endsWith(ext));

      if (!hasValidExtension) {
        throw new Error(`Extension non acceptée : ${addDocumentFile.file.name}. Formats acceptés : ${allowedExtensions.join(', ')}`);
      }

      if (addDocumentFile.file.size > 20 * 1024 * 1024) {
        throw new Error(`Fichier trop volumineux : ${addDocumentFile.file.name} (${Math.round(addDocumentFile.file.size / 1024 / 1024)} Mo, max 20 Mo)`);
      }

      const formDataToSend = new FormData();
      formDataToSend.append('file', addDocumentFile.file);
      formDataToSend.append('collection_id', String(selectedCollection.id));
      
      if (addDocumentFile.documentName) {
        formDataToSend.append('name', addDocumentFile.documentName);
      }
      
      if (addDocumentFormData.source) {
        formDataToSend.append('metadata', addDocumentFormData.source);
      }

      const url = `${config.baseUrl.replace(/\/$/, '')}/albert-upload-file`;
      
      const response = await fetch(url, {
        method: 'POST',
        body: formDataToSend,
        signal: AbortSignal.timeout(config.timeout),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Échec de l\'upload du fichier');
      }

      success('Succès', 'Document uploadé avec succès');
      // Réinitialiser le formulaire et masquer
      setAddDocumentFile(null);
      setAddDocumentFormData({ source: '', content: '' });
      setShowAddDocumentForm(false);
      // Rafraîchir les documents
      await loadDocuments(selectedCollection.id, documentsCurrentPage, documentsPageSize);
    } catch (err) {
      console.error('Failed to upload document:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to upload document';
      showError('Erreur', errorMessage);
    } finally {
      setAddDocumentLoading(false);
    }
  };

  const clearAddDocumentForm = () => {
    setAddDocumentFormData({ source: '', content: '' });
    setAddDocumentFile(null);
    setShowAddDocumentForm(false);
  };

  const viewChunks = async (documentId: number) => {
    if (!config.baseUrl || config.baseUrl.trim() === '') {
      showError('Erreur', 'URL de base non configurée');
      return;
    }

    setChunksLoading(true);
    setSelectedDocumentForChunks(documentId);

    try {
      const result = await callWebhook('albert-rag-chunks', {
        document_id: documentId,
        limit: 10,
        offset: 0,
      });

      console.log('Webhook albert-rag-chunks result:', result);

      if (result.error) {
        throw new Error(result.error);
      }

      // Le webhook peut retourner differentes structures
      // Essayons plusieurs formats possibles
      let chunksData: any[] = [];
      
      if (Array.isArray(result.data)) {
        chunksData = result.data;
      } else if (result.data?.data) {
        chunksData = Array.isArray(result.data.data) ? result.data.data : [];
      } else if (result.data?.chunks) {
        chunksData = Array.isArray(result.data.chunks) ? result.data.chunks : [];
      } else if (result.data?.items) {
        chunksData = Array.isArray(result.data.items) ? result.data.items : [];
      }
      
      console.log('Parsed chunks data:', chunksData);
      setChunks(chunksData);
    } catch (err) {
      console.error('Error fetching chunks:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch chunks';
      showError('Erreur', errorMessage);
      setChunks([]);
    } finally {
      setChunksLoading(false);
    }
  };

  // Check if config is valid
  const isConfigValid = config.baseUrl && config.baseUrl.trim() !== '';

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="ds-page-title">Collections</h1>
        <div className="page-actions">
          <Button 
            variant="secondary" 
            onClick={refreshAll}
            disabled={!isConfigValid}
          >
            <span className="material-icons-round">refresh</span>
            Rafraîchir
          </Button>
        </div>
      </div>

      {!isConfigValid ? (
        <Card title="Configuration requise">
          <p className="r-card-desc">
            Veuillez configurer l'URL de base dans la page Configuration pour accéder aux collections.
          </p>
        </Card>
      ) : (
        <>
          {/* Collections and Documents tables side by side */}
          <div className="ds-grid-2" style={{ gap: '16px' }}>
            {/* Collections Table */}
            <Card title="Collections" subtitle={`${collections.length} collection${collections.length !== 1 ? 's' : ''}`}>
              {error && (
                <div className="r-alert r-alert-error" style={{ marginBottom: '16px' }}>
                  <span className="material-icons-round">error_outline</span>
                  {error}
                </div>
              )}

              {loading && !collections.length ? (
                <div className="r-loading">Chargement...</div>
              ) : (
                <div className="r-table-container collections-table-container">
                  <table className="r-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Type</th>
                        <th>Model</th>
                        <th>Owner</th>
                        <th>Documents</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {collections.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="r-table-empty">
                            Aucune collection trouvée
                          </td>
                        </tr>
                      ) : (
                        collections.map((collection) => (
                          <tr 
                            key={collection.id}
                            onClick={() => handleSelectCollection(collection)}
                            className={`r-table-row ${selectedCollection?.id === collection.id ? 'r-table-row-selected' : ''}`}
                            style={{ cursor: 'pointer' }}
                          >
                            <td>
                              <code>{collection.id}</code>
                            </td>
                            <td className="r-table-cell-name" style={{ cursor: user && collection.owner === user.id ? 'pointer' : 'default', minWidth: '300px', width: '35%' }}>
                              {editingId === collection.id ? (
                                <div style={{ minWidth: '250px', whiteSpace: 'normal' }}>
                                  <input
                                    type="text"
                                    value={editValues.name}
                                    onChange={(e) => handleEditChange('name', e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(e, collection)}
                                    autoFocus
                                    className="r-input"
                                    style={{ width: '100%', fontSize: '14px', fontWeight: '600', marginBottom: '4px', display: 'block' }}
                                  />
                                  <input
                                    type="text"
                                    value={editValues.description}
                                    onChange={(e) => handleEditChange('description', e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(e, collection)}
                                    className="r-input"
                                    style={{ width: '100%', fontSize: '12px', display: 'block' }}
                                    placeholder="Description"
                                  />
                                </div>
                              ) : (
                                <>
                                  <strong 
                                    onClick={(e) => { e.stopPropagation(); if (user && collection.owner === user.id) startEditing(collection); }}
                                    style={{ display: 'block', cursor: user && collection.owner === user.id ? 'pointer' : 'default' }}
                                  >
                                    {collection.name}
                                  </strong>
                                  {collection.description && (
                                    <div 
                                      className="r-table-cell-desc" 
                                      onClick={(e) => { e.stopPropagation(); if (user && collection.owner === user.id) startEditing(collection); }}
                                      style={{ fontSize: '12px', color: 'var(--r-text-muted)', cursor: user && collection.owner === user.id ? 'pointer' : 'default' }}
                                    >
                                      {collection.description}
                                    </div>
                                  )}
                                </>
                              )}
                            </td>
                            <td>
                              <span
                                className={`r-badge r-badge-${collection.visibility === 'public' ? 'info' : 'secondary'}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (user && collection.owner === user.id) {
                                    updateCollectionVisibility(collection);
                                  }
                                }}
                                style={{ cursor: user && collection.owner === user.id ? 'pointer' : 'default' }}
                              >
                                {collection.visibility}
                              </span>
                            </td>
                            <td>
                              {/* Placeholder for model - not in API response */}
                              <span style={{ color: 'var(--r-text-muted)' }}>N/A</span>
                            </td>
                            <td>
                              <code>{collection.owner}</code>
                            </td>
                            <td>
                              {collection.documents}
                            </td>
                            <td>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteCollection(collection.id);
                                }}
                                className="r-btn r-btn-sm r-btn-danger r-btn-icon"
                                title="Supprimer"
                                disabled={user ? collection.owner !== user.id : true}
                                style={user ? (collection.owner !== user.id ? { opacity: 0.4, cursor: 'not-allowed' } : {}) : { opacity: 0.4, cursor: 'not-allowed' }}
                              >
                                <span className="material-icons-round">delete</span>
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            {/* Create Collection Form */}
            <Card title="Create a collection">
              <form onSubmit={handleCreateCollection} className="ds-row" style={{ flexDirection: 'column', gap: '16px' }}>
                <Input
                  label="Collection name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="Nom de la collection"
                  required
                />
                
                <Textarea
                  label="Description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Description de la collection"
                  rows={3}
                />

                <Select
                  label="Visibilité"
                  value={formData.visibility}
                  onChange={(e) => handleInputChange('visibility', e.target.value as 'public' | 'private')}
                  options={[
                    { value: 'private', label: 'Privée' },
                    { value: 'public', label: 'Publique' },
                  ]}
                />

                <Button 
                  type="submit" 
                  variant="primary" 
                  disabled={!formData.name.trim() || loading}
                  isLoading={loading}
                >
                  <span className="material-icons-round">add</span>
                  Create
                </Button>
              </form>
            </Card>
          </div>

          {/* Documents Table */}
          {selectedCollection && (
            <Card 
              title="Documents" 
              subtitle={`${documents.length} document${documents.length !== 1 ? 's' : ''} dans "${selectedCollection.name}"`}
              className="mt-4"
            >
              {/* Bouton Ajouter un document */}
              {user && selectedCollection.owner === user.id && (
                <div className="mb-4">
                  <Button
                    variant="primary"
                    onClick={() => setShowAddDocumentForm(!showAddDocumentForm)}
                  >
                    <span className="material-icons-round">add</span>
                    Ajouter un document
                  </Button>
                </div>
              )}

              {/* Formulaire d'ajout de document par upload de fichier */}
              {showAddDocumentForm && user && selectedCollection.owner === user.id && (
                <Card title="Ajouter un document" className="mb-4">
                  <form onSubmit={handleAddDocument} className="ds-row" style={{ flexDirection: 'column', gap: '16px' }}>
                    <Input
                      label="Collection"
                      value={`${selectedCollection.name} (ID: ${selectedCollection.id})`}
                      readOnly
                      className="r-input"
                    />
                    
                    {/* Zone de drag & drop pour l'upload de fichier */}
                    <div
                      className="file-drop-zone"
                      onDragEnter={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        e.currentTarget.classList.add('dragging');
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        e.currentTarget.classList.remove('dragging');
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        e.currentTarget.classList.remove('dragging');
                        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                          handleFileDrop(e.dataTransfer.files);
                        }
                      }}
                    >
                      <input
                        type="file"
                        id="collection-upload-input"
                        onChange={(e) => handleFileChange(e)}
                        accept=".pdf,.html,.htm,.md,.markdown,.txt,.text"
                        style={{ display: 'none' }}
                      />
                      <label htmlFor="collection-upload-input" className="file-drop-label">
                        <div className="file-drop-icon">
                          <span className="material-icons-round">cloud_upload</span>
                        </div>
                        <div className="file-drop-text">
                          <strong>Glissez-déposez un fichier ici</strong>
                          <p style={{ marginTop: '4px', fontSize: '13px' }}>ou cliquez pour sélectionner</p>
                        </div>
                      </label>
                    </div>
                    
                    {/* Liste des fichiers sélectionnés */}
                    {addDocumentFile && (
                      <Card title="Fichier sélectionné" className="mt-4">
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
                              <tr>
                                <td>
                                  <code>{addDocumentFile.file.name}</code>
                                  <div style={{ fontSize: '11px', color: 'var(--r-text-muted)' }}>
                                    {Math.round(addDocumentFile.file.size / 1024)} Ko
                                  </div>
                                </td>
                                <td>
                                  <Input
                                    value={addDocumentFile?.documentName || ''}
                                    onChange={(e) => setAddDocumentFile(prev => prev ? { ...prev, documentName: e.target.value } : null)}
                                    className="r-input"
                                    style={{ width: '100%' }}
                                    placeholder="Nom du document"
                                  />
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    onClick={() => setAddDocumentFile(null)}
                                    className="r-btn r-btn-sm r-btn-danger r-btn-icon"
                                    title="Supprimer"
                                  >
                                    <span className="material-icons-round">delete</span>
                                  </button>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </Card>
                    )}
                    
                    {/* Champ metadata optionnel */}
                    <Input
                      label="Metadata (JSON, optionnel)"
                      value={addDocumentFormData.source}
                      onChange={(e) => handleAddDocumentFieldChange('source', e.target.value)}
                      placeholder='{"source":"mon-site"}'
                      className="r-input"
                    />
                    
                    <div className="flex gap-3 pt-4">
                      <Button type="submit" variant="primary" isLoading={addDocumentLoading} disabled={!addDocumentFile}>
                        <span className="material-icons-round">upload</span>
                        Uploader le document
                      </Button>
                      <Button type="button" variant="secondary" onClick={clearAddDocumentForm}>
                        <span className="material-icons-round">delete</span>
                        Annuler
                      </Button>
                    </div>
                  </form>
                </Card>
              )}

              <div className="r-table-container">
                <table className="r-table">
                  <thead>
                    <tr>
                      <th>Collection</th>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Created at</th>
                      <th>Chunks</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documents.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="r-table-empty">
                          Aucune collection sélectionnée ou aucun document trouvé
                        </td>
                      </tr>
                    ) : (
                      documents.map((doc) => (
                        <tr key={doc.id}>
                          <td>
                            <code>{selectedCollection.name}</code>
                          </td>
                          <td>
                            <code>{doc.id}</code>
                          </td>
                          <td className="r-table-cell-name">
                            <strong>{doc.name || 'Untitled'}</strong>
                          </td>
                          <td>
                            {doc.created ? new Date(doc.created * 1000).toLocaleDateString('fr-FR') : 'N/A'}
                          </td>
                          <td>
                            {doc.chunks ?? 'N/A'}
                          </td>
                          <td>
                            <div className="flex gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  viewChunks(doc.id);
                                }}
                                className="r-btn r-btn-sm r-btn-secondary r-btn-icon"
                                title="Voir les chunks"
                                disabled={!selectedCollection || !user}
                                style={!selectedCollection || !user ? { opacity: 0.4, cursor: 'not-allowed' } : {}}
                              >
                                <span className="material-icons-round">mode_edit</span>
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteDocument(doc.id);
                                }}
                                className="r-btn r-btn-sm r-btn-danger r-btn-icon"
                                title="Supprimer"
                                disabled={!selectedCollection || !user || selectedCollection.owner !== user.id}
                                style={!selectedCollection || !user || selectedCollection.owner !== user.id ? { opacity: 0.4, cursor: 'not-allowed' } : {}}
                              >
                                <span className="material-icons-round">delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              
              {/* Pagination des documents */}
              {documents.length > 0 && selectedCollection && (
                <div className="r-pagination" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '16px', padding: '12px 0', borderTop: '1px solid var(--r-border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '13px' }}>Afficher :</span>
                    <Select
                      value={documentsPageSize.toString()}
                      onChange={(e) => {
                        const newPageSize = parseInt(e.target.value);
                        setDocumentsPageSize(newPageSize);
                        loadDocuments(selectedCollection.id, 0, newPageSize);
                        setDocumentsCurrentPage(0);
                      }}
                      options={[
                        { value: '10', label: '10' },
                        { value: '20', label: '20' },
                        { value: '50', label: '50' },
                      ]}
                      style={{ width: '80px' }}
                    />
                    <span style={{ fontSize: '13px' }}>
                      {documents.length} documents affichés
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        if (documentsCurrentPage > 0) {
                          loadDocuments(selectedCollection.id, 0, documentsPageSize);
                          setDocumentsCurrentPage(0);
                        }
                      }}
                      disabled={documentsCurrentPage === 0}
                      title="Première page"
                    >
                      <span className="material-icons-round" style={{ fontSize: '18px' }}>first_page</span>
                    </Button>
                    
                    <Button
                      variant="secondary"
                      onClick={() => {
                        if (documentsCurrentPage > 0) {
                          loadDocuments(selectedCollection.id, documentsCurrentPage - 1, documentsPageSize);
                        }
                      }}
                      disabled={documentsCurrentPage === 0}
                      title="Page précédente"
                    >
                      <span className="material-icons-round" style={{ fontSize: '18px' }}>chevron_left</span>
                    </Button>
                    
                    <span style={{ fontSize: '13px' }}>
                      Page {documentsCurrentPage + 1} / {Math.ceil(selectedCollection.documents / documentsPageSize)}
                    </span>
                    
                    <Button
                      variant="secondary"
                      onClick={() => {
                        loadDocuments(selectedCollection.id, documentsCurrentPage + 1, documentsPageSize);
                      }}
                      disabled={documents.length < documentsPageSize}
                      title="Page suivante"
                    >
                      <span className="material-icons-round" style={{ fontSize: '18px' }}>chevron_right</span>
                    </Button>
                    
                    <Button
                      variant="secondary"
                      onClick={() => {
                        const totalPages = Math.ceil(selectedCollection.documents / documentsPageSize) - 1;
                        if (totalPages > documentsCurrentPage) {
                          loadDocuments(selectedCollection.id, totalPages, documentsPageSize);
                        }
                      }}
                      disabled={documents.length < documentsPageSize || documentsCurrentPage >= Math.ceil(selectedCollection.documents / documentsPageSize) - 1}
                      title="Dernière page"
                    >
                      <span className="material-icons-round" style={{ fontSize: '18px' }}>last_page</span>
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          )}
            
            {/* Affichage des chunks pour le document sélectionné */}
            {selectedDocumentForChunks && (
              <Card title={`Chunks du document #${selectedDocumentForChunks}`} className="mt-4">
                {chunksLoading ? (
                  <div className="r-loading">Chargement des chunks...</div>
                ) : chunks.length > 0 ? (
                  <div className="r-table-container chunks-table-container">
                    <table className="r-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Contenu</th>
                          <th>Score</th>
                          <th>Metadata</th>
                        </tr>
                      </thead>
                      <tbody>
                        {chunks.map((chunk, index) => (
                          <tr key={chunk.id || index}>
                            <td><code>{index + 1}</code></td>
                            <td className="r-table-cell-name">
                              <div style={{ maxWidth: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {chunk.content || chunk.text || 'N/A'}
                              </div>
                            </td>
                            <td>{chunk.score !== undefined ? chunk.score.toFixed(4) : 'N/A'}</td>
                            <td>
                              {chunk.metadata ? (
                                <code style={{ fontSize: '11px' }}>
                                  {JSON.stringify(chunk.metadata)}
                                </code>
                              ) : 'N/A'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="r-card-desc">Aucun chunk trouvé pour ce document.</p>
                )}
              </Card>
            )}
        </>
      )}
    </div>
  );
};
