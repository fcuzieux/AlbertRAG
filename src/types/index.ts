export interface AppConfig {
  theme: 'light' | 'dark';
  baseUrl: string;
  timeout: number;
  defaultModel?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}

export interface Model {
  id: string;
  name: string;
  provider?: string;
  context_length?: number;
  description?: string;
}

export interface ModelsResponse {
  models: Model[];
  total?: number;
}

export interface Collection {
  id: number;
  name: string;
  description: string | null;
  visibility: 'public' | 'private';
  owner: number;
  created: number;
  updated: number;
  documents: number;
  size: number;
}

export interface CollectionsListResponse {
  object: string;
  data: Collection[];
}

export interface Document {
  id: number;
  name: string;
  collection_id: number;
  created: number;
  updated?: number;
  chunks?: number;
}

export interface DocumentsListResponse {
  object: string;
  data: Document[];
  total?: number;
}

export interface UserLimit {
  router_id: number;
  type: 'rpm' | 'rpd' | 'tpm' | 'tpd';
  value: number | null;
}

export interface User {
  object: string;
  id: number;
  email: string;
  name: string;
  organization_id: number;
  permissions: any[];
  limits: UserLimit[];
  expires: null | number;
}

export interface UserInfo {
  id: number;
  name: string;
  organization_id: number;
  email?: string;
}
