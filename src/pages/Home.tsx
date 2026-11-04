import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardGrid } from '../components/Card';
import { Button } from '../components/Button';

export const Home: React.FC = () => {
  const workflows = [
    { id: 'api', name: 'API RAG', description: '8 endpoints pour gérer les modèles, collections et documents', path: '/api' },
    { id: 'ingestion', name: 'Ingestion RAG', description: 'Recevoir et vectoriser des documents', path: '/ingestion' },
    { id: 'chat', name: 'Chat RAG', description: "Répondre à des questions avec RAG", path: '/chat' },
  ];

  return (
    <div className="page">
      {/* En-tête */}
      <div className="page-header text-center py-8">
        <h1 className="ds-page-title">Albert RAG Webhook Client</h1>
        <p className="ds-page-subtitle">
          Une application pour interagir avec vos workflows n8n Albert RAG
        </p>
      </div>

      {/* Cartes de caractéristiques */}
      <div className="ds-section">
        <div className="ds-grid-3">
          <Card title="Simple">
            <p className="r-card-desc">Interface intuitive pour appeler vos webhooks</p>
          </Card>
          <Card title="Complet">
            <p className="r-card-desc">Gestion complète de tous vos workflows Albert RAG</p>
          </Card>
          <Card title="Personnalisable">
            <p className="r-card-desc">Configuration de l'URL et du thème</p>
          </Card>
        </div>
      </div>

      {/* Workflows disponibles */}
      <div className="ds-section">
        <h2 className="ds-section-title">Workflows disponibles</h2>
        <CardGrid>
          {workflows.map(workflow => (
            <Card 
              key={workflow.id} 
              title={workflow.name} 
              subtitle={workflow.description} 
              hoverable 
              interactive
            >
              <Link to={workflow.path} className="block mt-4">
                <Button variant="primary" fullWidth>
                  <span className="material-icons-round">open_in_new</span>
                  Accéder
                </Button>
              </Link>
            </Card>
          ))}
        </CardGrid>
      </div>

      {/* Étapes d'utilisation */}
      <div className="ds-section">
        <div className="ds-grid-2">
          <Card title="1. Configuration">
            <p className="r-card-desc mb-4">
              Configurez l'adresse de base de vos webhooks n8n
            </p>
            <Link to="/config">
              <Button variant="outline">
                <span className="material-icons-round">settings</span>
                Configurer
              </Button>
            </Link>
          </Card>
          <Card title="2. Utilisation">
            <p className="r-card-desc">
              Sélectionnez un workflow, remplissez les champs et appelez le webhook
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};
