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
