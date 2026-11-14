import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { User, UserInfo } from '../types';
import { useConfig } from './ConfigContext';
import { useWebhook } from '../hooks/useWebhook';

interface UserContextType {
  user: UserInfo | null;
  loading: boolean;
  error: string | null;
  fetchUser: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

interface UserProviderProps {
  children: ReactNode;
}

export const UserProvider: React.FC<UserProviderProps> = ({ children }) => {
  const { config } = useConfig();
  const { callWebhook, loading: webhookLoading } = useWebhook();
  
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = useCallback(async () => {
    // Si l'URL de base n'est pas configurée ou est vide, réinitialiser l'utilisateur
    if (!config.baseUrl || config.baseUrl.trim() === '') {
      setUser(null);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await callWebhook('albert-user-me', {});
      
      if (result.error) {
        throw new Error(result.error);
      }

      const userData = result.data as User;
      
      // Extraire les informations nécessaires
      const userInfo: UserInfo = {
        id: userData.id,
        name: userData.name,
        organization_id: userData.organization_id,
        email: userData.email,
      };
      
      setUser(userInfo);
    } catch (err) {
      console.error('Failed to fetch user:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch user';
      setError(errorMessage);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [config.baseUrl, callWebhook]);

  // Rafraîchir automatiquement l'utilisateur quand l'URL change
  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const value: UserContextType = {
    user,
    loading: loading || webhookLoading,
    error,
    fetchUser,
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextType => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
