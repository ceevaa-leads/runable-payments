import React from 'react';
import { Coins, Zap, Crown, Rocket, Sparkles, ChevronRight } from 'lucide-react';
import { useCredits } from '../../contexts/CreditsContext';
import './CreditsBadge.css';

interface CreditsBadgeProps {
  variant?: 'header' | 'dropdown';
  showPlanName?: boolean;
  onClick?: () => void;
}

export const CreditsBadge: React.FC<CreditsBadgeProps> = ({ 
  variant = 'header',
  showPlanName = true,
  onClick
}) => {
  const { credits, currentPlan, isLoading, setShowUpgradeModal } = useCredits();

  const handleClick = () => {
    if (onClick) {
      onClick();
    }
    setShowUpgradeModal(true);
  };

  // Get plan tier info
  const getPlanInfo = () => {
    const planCode = currentPlan?.plan_code || 'free';
    switch (planCode) {
      case 'starter':
        return { 
          name: 'Starter', 
          icon: Zap, 
          colorClass: 'tier-starter',
          maxCredits: 200
        };
      case 'growth':
        return { 
          name: 'Growth', 
          icon: Rocket, 
          colorClass: 'tier-growth',
          maxCredits: 500
        };
      case 'managed_growth':
        return { 
          name: 'Managed', 
          icon: Crown, 
          colorClass: 'tier-managed',
          maxCredits: 750
        };
      default:
        return { 
          name: 'Free', 
          icon: Sparkles, 
          colorClass: 'tier-free',
          maxCredits: 20
        };
    }
  };

  const planInfo = getPlanInfo();
  const PlanIcon = planInfo.icon;
  
  // Determine status based on credits
  const getStatusClass = () => {
    if (credits <= 0) return 'status-critical';
    if (credits <= 5) return 'status-warning';
    return 'status-good';
  };

  if (isLoading) {
    return (
      <div className={`credits-badge ${variant} loading`}>
        <div className="credits-badge-skeleton" />
      </div>
    );
  }

  if (variant === 'dropdown') {
    return (
      <button className="credits-badge-dropdown" onClick={handleClick}>
        <div className="credits-dropdown-main">
          <div className={`plan-tier-badge ${planInfo.colorClass}`}>
            <PlanIcon size={14} />
            <span>{planInfo.name}</span>
          </div>
          <div className={`credits-count ${getStatusClass()}`}>
            <Coins size={14} />
            <span>{credits.toLocaleString()} credits</span>
          </div>
        </div>
        <div className="credits-dropdown-action">
          <span>{credits <= 0 ? 'Add Credits' : 'Manage Plan'}</span>
          <ChevronRight size={14} />
        </div>
      </button>
    );
  }

  // Header variant
  return (
    <button 
      className={`credits-badge header ${planInfo.colorClass} ${getStatusClass()}`}
      onClick={handleClick}
      title="Click to manage your plan"
    >
      <div className="credits-badge-tier">
        <PlanIcon size={14} />
        {showPlanName && <span className="tier-name">{planInfo.name}</span>}
      </div>
      <div className="credits-badge-divider" />
      <div className="credits-badge-count">
        <Coins size={14} />
        <span>{credits.toLocaleString()}</span>
      </div>
    </button>
  );
};

export default CreditsBadge;
