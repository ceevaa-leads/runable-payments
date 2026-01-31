import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { paymentsService } from '../services/payments.service';
import type { UserCredits, Plan } from '../types/payments.types';

interface CreditsContextType {
  credits: number;
  currentPlan: Plan | null;
  isLoading: boolean;
  error: string | null;
  hasZeroCredits: boolean;
  refreshCredits: () => Promise<void>;
  showUpgradeModal: boolean;
  setShowUpgradeModal: (show: boolean) => void;
}

const CreditsContext = createContext<CreditsContextType | undefined>(undefined);

export const CreditsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [credits, setCredits] = useState<number>(0);
  const [currentPlan, setCurrentPlan] = useState<Plan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const fetchCredits = useCallback(async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const data: UserCredits = await paymentsService.getUserCredits();
      setCredits(data.credits);
      setCurrentPlan(data.current_plan);
      
      // Auto-show upgrade modal if credits are zero
      if (data.credits <= 0) {
        setShowUpgradeModal(true);
      }
    } catch (err) {
      console.error('Error fetching credits:', err);
      setError('Failed to fetch credit balance');
      // Don't block the app if credits fetch fails - set default
      setCredits(0);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  // Fetch credits on mount and when auth changes
  useEffect(() => {
    fetchCredits();
  }, [fetchCredits, user?.id]);

  const refreshCredits = useCallback(async () => {
    await fetchCredits();
  }, [fetchCredits]);

  const hasZeroCredits = credits <= 0;

  return (
    <CreditsContext.Provider
      value={{
        credits,
        currentPlan,
        isLoading,
        error,
        hasZeroCredits,
        refreshCredits,
        showUpgradeModal,
        setShowUpgradeModal,
      }}
    >
      {children}
    </CreditsContext.Provider>
  );
};

export const useCredits = (): CreditsContextType => {
  const context = useContext(CreditsContext);
  if (context === undefined) {
    throw new Error('useCredits must be used within a CreditsProvider');
  }
  return context;
};
