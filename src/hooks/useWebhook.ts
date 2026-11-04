import { useState, useCallback } from 'react';
import { useConfig } from '../contexts/ConfigContext';

export const useWebhook = () => {
  const { config } = useConfig();
  const [loading, setLoading] = useState(false);

  const callWebhook = useCallback(async (
    endpoint: string,
    payload: any = {},
    method: 'POST' | 'GET' = 'POST'
  ) => {
    setLoading(true);
    try {
      // En développement, si l'URL contient ammace.freeboxos.fr, utiliser le proxy
      // pour éviter les problèmes CORS
      let url = `${config.baseUrl.replace(/\/$/, '')}/${endpoint.replace(/^\//, '')}`;
      
      // Vérifier si on est en développement et si l'URL contient ammace.freeboxos.fr
      if (import.meta.env.DEV && config.baseUrl.includes('ammace.freeboxos.fr')) {
        // Remplacer l'URL complète par le path du proxy
        url = `/freebox-proxy/${endpoint.replace(/^\//, '')}`;
        console.log(`[useWebhook] Using proxy: ${url}`);
      }

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: method !== 'GET' ? JSON.stringify(payload) : undefined,
        signal: AbortSignal.timeout(config.timeout),
      });
      const data = await response.json();
      setLoading(false);
      if (!response.ok) {
        return { error: data.error || 'Request failed', status: response.status };
      }
      return { data, status: response.status };
    } catch (error) {
      setLoading(false);
      return { error: error instanceof Error ? error.message : 'Unknown error', status: 0 };
    }
  }, [config.baseUrl, config.timeout]);

  return { callWebhook, loading };
};
