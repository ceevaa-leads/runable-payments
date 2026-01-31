import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import type { Plan } from '../../types/payments.types';
import { PLAN_FEATURES } from '../../types/payments.types';
import { Button } from '../ui/Button';
import './PricingCard.css';

interface PricingCardProps {
  plan: Plan;
  isCurrentPlan?: boolean;
  onSelectPlan: (planHash: string) => void;
  isLoading?: boolean;
}

export const PricingCard: React.FC<PricingCardProps> = ({
  plan,
  isCurrentPlan = false,
  onSelectPlan,
  isLoading = false,
}) => {
  const features = PLAN_FEATURES[plan.plan_code] || [];
  const isFree = plan.price_cents === 0;

  const handleClick = () => {
    if (!isCurrentPlan && !isFree) {
      // Only send the hashed plan ID - server validates and fetches real price
      onSelectPlan(plan.plan_hash);
    }
  };

  return (
    <div className={`pricing-card ${plan.is_popular ? 'popular' : ''} ${isCurrentPlan ? 'current' : ''}`}>
      {plan.is_popular && (
        <div className="popular-badge">
          <Sparkles size={14} />
          <span>Most Popular</span>
        </div>
      )}
      
      {isCurrentPlan && (
        <div className="current-badge">Current Plan</div>
      )}

      <div className="pricing-card-header">
        <h3 className="plan-name">{plan.plan_name}</h3>
        <div className="plan-price">
          <span className="price-amount">{plan.price_display}</span>
          {!isFree && <span className="price-period">one-time</span>}
        </div>
        <div className="plan-credits">
          <span className="credits-amount">{plan.credits.toLocaleString()}</span>
          <span className="credits-label">credits</span>
        </div>
      </div>

      <div className="pricing-card-features">
        <ul>
          {features.map((feature, index) => (
            <li key={index}>
              <Check size={16} className="feature-check" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pricing-card-footer">
        <Button
          variant={plan.is_popular ? 'primary' : 'secondary'}
          onClick={handleClick}
          disabled={isCurrentPlan || isFree || isLoading}
          className="select-plan-btn"
        >
          {isLoading ? (
            'Processing...'
          ) : isCurrentPlan ? (
            'Current Plan'
          ) : isFree ? (
            'Free Plan'
          ) : (
            `Get ${plan.plan_name}`
          )}
        </Button>
      </div>
    </div>
  );
};

export default PricingCard;
