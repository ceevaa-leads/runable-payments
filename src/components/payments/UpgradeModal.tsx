import React, { useState, useEffect } from 'react';
import { X, CreditCard, AlertCircle, Sparkles, Clock, CheckCircle2 } from 'lucide-react';
import { PricingCard } from './PricingCard';
import { paymentsService } from '../../services/payments.service';
import type { Plan } from '../../types/payments.types';
import './UpgradeModal.css';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCredits: number;
  currentPlan: Plan | null;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  isOpen,
  onClose,
  currentCredits,
  currentPlan,
}) => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingPlanHash, setProcessingPlanHash] = useState<string | null>(null);

  // Check if user is on free tier (no plan or plan_code is 'free')
  const isOnFreeTier = !currentPlan || currentPlan.plan_code === 'free';
  
  // Check if current plan has expired (credits are 0 but has a paid plan)
  const isPlanExpired = currentPlan && currentPlan.plan_code !== 'free' && currentCredits <= 0;

  useEffect(() => {
    if (isOpen) {
      fetchPlans();
    }
  }, [isOpen]);

  const fetchPlans = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const fetchedPlans = await paymentsService.getPlans();
      // Sort by sort_order, filter active plans, and exclude free tier (price_cents > 0)
      const paidPlans = fetchedPlans
        .filter(p => p.is_active && p.price_cents > 0)
        .sort((a, b) => a.sort_order - b.sort_order);
      setPlans(paidPlans);
    } catch (err) {
      console.error('Error fetching plans:', err);
      setError('Failed to load plans. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPlan = async (planHash: string) => {
    try {
      setProcessingPlanHash(planHash);
      setError(null);
      
      // Create checkout session - only send plan_hash, server validates and fetches price
      const { checkout_url } = await paymentsService.createCheckoutSession(planHash);
      
      // Redirect to Stripe Checkout
      window.location.href = checkout_url;
    } catch (err) {
      console.error('Error creating checkout session:', err);
      setError('Failed to start checkout. Please try again.');
      setProcessingPlanHash(null);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="upgrade-modal-overlay" onClick={handleBackdropClick}>
      <div className="upgrade-modal">
        <button className="modal-close-btn" onClick={onClose} aria-label="Close">
          <X size={24} />
        </button>

        <div className="upgrade-modal-header">
          <div className="header-icon">
            <CreditCard size={32} />
          </div>
          
          {/* Show current plan status */}
          {currentPlan && currentPlan.plan_code !== 'free' && !isPlanExpired && (
            <div className="current-plan-banner">
              <CheckCircle2 size={18} />
              <span>
                Current Plan: <strong>{currentPlan.plan_name}</strong>
              </span>
              <span className="plan-credits">
                {currentCredits} credits remaining
              </span>
            </div>
          )}

          {/* Show expired plan status */}
          {isPlanExpired && (
            <div className="current-plan-banner expired">
              <Clock size={18} />
              <span>
                Your <strong>{currentPlan?.plan_name}</strong> plan credits have been used up
              </span>
            </div>
          )}

          {/* Show free tier status */}
          {isOnFreeTier && (
            <div className="current-plan-banner free-tier">
              <Sparkles size={18} />
              <span>
                You're on the <strong>Free Tier</strong>
                {currentCredits > 0 && ` with ${currentCredits} credits remaining`}
              </span>
            </div>
          )}

          <h2>
            {isPlanExpired 
              ? "Time to Recharge!" 
              : currentCredits <= 0 
                ? "You're out of credits!" 
                : "Upgrade Your Plan"
            }
          </h2>
          <p>
            {isPlanExpired
              ? "Your plan credits have been used. Choose a plan to continue unlocking leads."
              : currentCredits <= 0
                ? "Choose a plan below to continue using CeeVaa and unlock more features."
                : "Get more credits and unlock premium features with our paid plans."
            }
          </p>
        </div>

        {error && (
          <div className="upgrade-error">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <div className="upgrade-modal-body">
          {isLoading ? (
            <div className="plans-loading">
              <div className="loading-spinner"></div>
              <p>Loading plans...</p>
            </div>
          ) : plans.length === 0 ? (
            <div className="no-plans">
              <p>No plans available at the moment. Please try again later.</p>
            </div>
          ) : (
            <div className="plans-grid">
              {plans.map((plan) => (
                <PricingCard
                  key={plan.plan_hash}
                  plan={plan}
                  isCurrentPlan={currentPlan?.plan_hash === plan.plan_hash}
                  onSelectPlan={handleSelectPlan}
                  isLoading={processingPlanHash === plan.plan_hash}
                />
              ))}
            </div>
          )}
        </div>

        <div className="upgrade-modal-footer">
          <p className="secure-payment-note">
            <CreditCard size={14} />
            Secure payment powered by Stripe
          </p>
        </div>
      </div>
    </div>
  );
};

export default UpgradeModal;
