import { Model } from '../types';

/**
 * Convertit une liste de modèles en options pour les composants Select
 * @param models - Liste des modèles
 * @returns Liste d'options avec value et label
 */
export const modelsToOptions = (models: Model[]) => {
  return models.map(model => ({
    value: model.id,
    label: model.name,
  }));
};

/**
 * Trouve un modèle par son ID
 * @param models - Liste des modèles
 * @param modelId - ID du modèle à trouver
 * @returns Le modèle trouvé ou undefined
 */
export const findModelById = (models: Model[], modelId: string): Model | undefined => {
  return models.find(m => m.id === modelId);
};

/**
 * Récupère le nom d'un modèle par son ID
 * @param models - Liste des modèles
 * @param modelId - ID du modèle
 * @returns Le nom du modèle ou l'ID si non trouvé
 */
export const getModelName = (models: Model[], modelId: string): string => {
  const model = findModelById(models, modelId);
  return model ? model.name : modelId;
};
