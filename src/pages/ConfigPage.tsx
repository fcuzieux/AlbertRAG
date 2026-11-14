import { useState, useEffect, useCallback } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { Switch } from '../components/Switch';
import { useConfig } from '../contexts/ConfigContext';
import { useModels } from '../contexts/ModelsContext';
import { useToast } from '../contexts/ToastContext';
import { modelsToOptions } from '../utils/modelUtils';

export const ConfigPage: React.FC = () => {
  const { config, setConfig, resetConfig, toggleTheme } = useConfig();
  const { models, loading: modelsLoading, error: modelsError, refreshModels } = useModels();
  const { success, error } = useToast();
  
  // Options des modèles avec les modèles disponibles
  const modelOptions = modelsToOptions(models);
  
  // Ajouter l'option "Aucun" au début
  const fullModelOptions = [
    { value: '', label: 'Aucun' },
    ...modelOptions
  ];
  
  // État pour suivre si on est en train de recharger
  const [refreshing, setRefreshing] = useState(false);
  
  const [formData, setFormData] = useState({
    baseUrl: config.baseUrl,
    timeout: config.timeout,
    defaultModel: config.defaultModel || '',
  });

  // Mettre à jour formData quand config change (ex: après un reset)
  useEffect(() => {
    setFormData({
      baseUrl: config.baseUrl,
      timeout: config.timeout,
      defaultModel: config.defaultModel || '',
    });
  }, [config.baseUrl, config.timeout, config.defaultModel]);

  // Synchroniser config.baseUrl quand formData.baseUrl change
  // avec un léger délai pour éviter les appels trop fréquents
  useEffect(() => {
    // Ne pas synchroniser si l'URL est vide
    if (!formData.baseUrl || formData.baseUrl.trim() === '') {
      // Si l'URL est vide, s'assurer que config.baseUrl est aussi vide
      if (config.baseUrl && config.baseUrl.trim() !== '') {
        setConfig({ baseUrl: '' });
      }
      return;
    }

    // Mettre à jour config.baseUrl immédiatement pour que ModelsContext
    // puisse charger les modèles
    const timer = setTimeout(() => {
      setConfig({ baseUrl: formData.baseUrl.replace(/\/$/, '') });
    }, 500); // Délai de 500ms pour éviter les appels trop fréquents

    return () => clearTimeout(timer);
  }, [formData.baseUrl, config.baseUrl, setConfig]);

  const handleFieldChange = useCallback((fieldName: string, value: string) => {
    setFormData(prev => ({ ...prev, [fieldName]: value }));
  }, []);

  const handleRefreshModels = async () => {
    setRefreshing(true);
    try {
      await refreshModels();
      if (models.length > 0) {
        success('Succès', `${models.length} modèles chargés`);
      } else {
        error('Aucun modèle', 'Aucun modèle de type text-generation trouvé');
      }
    } catch (err) {
      // L'erreur est déjà gérée dans le contexte
      error('Erreur', modelsError || 'Impossible de charger les modèles');
    } finally {
      setRefreshing(false);
    }
  };

  const handleSave = () => {
    setConfig({
      baseUrl: formData.baseUrl.replace(/\/$/, ''),
      timeout: Number(formData.timeout),
      defaultModel: formData.defaultModel,
    });
    success('Succès', 'Configuration sauvegardée');
  };

  const handleReset = () => {
    resetConfig();
    success('Succès', 'Configuration réinitialisée');
  };

  const clearLocalStorage = () => {
    localStorage.removeItem('albert-rag-config');
    resetConfig();
    success('Succès', 'Configuration locale effacée');
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="ds-page-title">Configuration</h1>
      </div>

      {/* Paramètres généraux et apparence */}
      <div className="ds-grid-2">
        <Card title="Paramètres généraux">
          <div className="ds-row" style={{ flexDirection: 'column', gap: '16px' }}>
            <Input
              label="URL de base des webhooks"
              value={formData.baseUrl}
              onChange={(e) => handleFieldChange('baseUrl', e.target.value)}
              placeholder="http://localhost:5678"
            />
            
            {modelsLoading && formData.baseUrl && formData.baseUrl.trim() !== '' && (
              <div className="r-alert r-alert-info">
                <span className="material-icons-round r-alert-icon">info</span>
                <div className="r-alert-content">
                  <span className="r-alert-title">Chargement des modèles</span>
                  <p className="r-toast-msg">Récupération de la liste des modèles disponibles...</p>
                </div>
              </div>
            )}
            
            {modelsError && formData.baseUrl && formData.baseUrl.trim() !== '' && (
              <div className="r-alert r-alert-danger">
                <span className="material-icons-round r-alert-icon">error</span>
                <div className="r-alert-content">
                  <span className="r-alert-title">Erreur</span>
                  <p className="r-toast-msg">{modelsError}</p>
                </div>
              </div>
            )}
            
            <Input
              label="Timeout (ms)"
              type="number"
              value={formData.timeout}
              onChange={(e) => handleFieldChange('timeout', e.target.value)}
              placeholder="30000"
            />
            
            <div className="flex gap-3" style={{ alignItems: 'flex-end' }}>
              <div className="flex-1">
                <Select
                  label="Modèle par défaut"
                  options={fullModelOptions}
                  value={formData.defaultModel}
                  onChange={(e) => handleFieldChange('defaultModel', e.target.value)}
                  disabled={modelsLoading}
                  hint={!formData.baseUrl || formData.baseUrl.trim() === '' ? 
                    'Configurez l\'URL de base pour charger les modèles disponibles' :
                    models.length > 0 ?
                      `${models.length} modèles de type text-generation chargés` :
                      'Aucun modèle de type text-generation trouvé'
                  }
                />
              </div>
              <Button 
                type="button" 
                variant="ghost" 
                onClick={handleRefreshModels}
                disabled={modelsLoading || refreshing || !formData.baseUrl || formData.baseUrl.trim() === ''}
                isLoading={refreshing}
                className="flex-shrink-0"
              >
                <span className="material-icons-round">refresh</span>
              </Button>
            </div>
            
            <div className="flex gap-3 pt-4">
              <Button type="button" variant="primary" onClick={handleSave}>
                <span className="material-icons-round">save</span>
                Sauvegarder
              </Button>
              <Button type="button" variant="secondary" onClick={handleReset}>
                <span className="material-icons-round">refresh</span>
                Réinitialiser
              </Button>
            </div>
          </div>
        </Card>

        <Card title="Apparence">
          <div className="ds-row" style={{ flexDirection: 'column', gap: '16px' }}>
            <div className="r-list-item">
              <span className="r-list-item-title">Thème sombre</span>
              <Switch checked={config.theme === 'dark'} onChange={toggleTheme} />
            </div>
            
            <div className="r-card" style={{ background: 'var(--r-surface-alt)' }}>
              <p className="r-card-desc" style={{ fontSize: '14px' }}>Aperçu du thème:</p>
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-[--r-primary]"></div>
                  <span className="text-xs">Principal</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-[--r-bg]"></div>
                  <span className="text-xs">Arrière-plan</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded" style={{ background: 'var(--r-text)' }}></div>
                  <span className="text-xs">Texte</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Paramètres avancés */}
      <Card title="Paramètres avancés">
        <div className="ds-row" style={{ flexDirection: 'column', gap: '16px' }}>
          <div className="r-alert r-alert-warning">
            <span className="material-icons-round r-alert-icon">warning</span>
            <div className="r-alert-content">
              <span className="r-alert-title">Attention</span>
              <p className="r-toast-msg">Toutes les configurations sont sauvegardées localement dans votre navigateur.</p>
            </div>
          </div>
          
          <Button type="button" variant="danger-outline" onClick={clearLocalStorage}>
            <span className="material-icons-round">delete_sweep</span>
            Effacer la configuration locale
          </Button>
        </div>
      </Card>

      {/* Configuration des workflows n8n */}
      <Card title="Configuration des workflows n8n">
        <div className="ds-row" style={{ flexDirection: 'column', gap: '16px' }}>
          <p className="r-card-desc">
            Pour que cette application fonctionne correctement:
          </p>
          
          <div className="r-list">
            <div className="r-list-item">
              <span className="material-icons-round r-list-item-icon">toggle_on</span>
              <div className="r-list-item-body">
                <span className="r-list-item-title">Activez le workflow</span>
                <span className="r-list-item-subtitle">Toggle en haut à droite dans n8n</span>
              </div>
            </div>
            <div className="r-list-item">
              <span className="material-icons-round r-list-item-icon">settings</span>
              <div className="r-list-item-body">
                <span className="r-list-item-title">Configurez le credential</span>
                <span className="r-list-item-subtitle"><code>openAiApi</code> avec votre clé Albert</span>
              </div>
            </div>
            <div className="r-list-item">
              <span className="material-icons-round r-list-item-icon">language</span>
              <div className="r-list-item-body">
                <span className="r-list-item-title">Base URL</span>
                <span className="r-list-item-subtitle"><code>https://albert.api.etalab.gouv.fr/v1</code></span>
              </div>
            </div>
            <div className="r-list-item">
              <span className="material-icons-round r-list-item-icon">security</span>
              <div className="r-list-item-body">
                <span className="r-list-item-title">Configurez les autorisations</span>
                <span className="r-list-item-subtitle"><code>*</code></span>
              </div>
            </div>
          </div>
          
          <details className="r-accordion">
            <summary className="r-accordion-trigger">
              <span>Voir l'exemple de credential</span>
              <span className="material-icons-round r-accordion-chevron">expand_more</span>
            </summary>
            <div className="r-accordion-body">
              <pre className="r-code-block">
{`Credential openAiApi:
{
  "baseUrl": "https://albert.api.etalab.gouv.fr/v1",
  "apiKey": "votre_cle_Albert"
}`}
              </pre>
            </div>
          </details>
        </div>
      </Card>
    </div>
  );
};
