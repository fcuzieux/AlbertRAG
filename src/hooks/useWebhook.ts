import { useState, useCallback } from 'react';
import { useConfig } from '../contexts/ConfigContext';

export interface WebhookResult {
  data?: any;
  error?: string;
  status: number;
  isTimeout?: boolean;
}
export interface WebhookOptions {
  retryOnTimeout?: boolean;
}

export const useWebhook = () => {
  const { config } = useConfig();
  const [loading, setLoading] = useState(false);

  const callWebhook = useCallback(async (
    endpoint: string,
    payload: any = {},
    method: 'POST' | 'GET' = 'POST'
  ): Promise<WebhookResult> => {
    setLoading(true);
    try {
      const url = `${config.baseUrl.replace(/\/$/, '')}/${endpoint.replace(/^\//, '')}`;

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
      const isTimeout = error instanceof Error && (
        error.name === 'TimeoutError' ||
        error.name === 'AbortError' ||
        error.message?.toLowerCase().includes('timeout') ||
        error.message?.toLowerCase().includes('aborted')
      );
      return {
        error: error instanceof Error ? error.message : 'Unknown error',
        status: 0,
        isTimeout
      };
    }
  }, [config.baseUrl, config.timeout]);

  return { callWebhook, loading };
};
