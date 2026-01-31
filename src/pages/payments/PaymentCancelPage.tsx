import React from 'react';
import { useNavigate } from 'react-router-dom';
import { XCircle, ArrowLeft, CreditCard } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useCredits } from '../../contexts/CreditsContext';
import './PaymentPages.css';

export const PaymentCancelPage: React.FC = () => {
  const navigate = useNavigate();
  const { setShowUpgradeModal } = useCredits();

  const handleGoBack = () => {
    navigate('/search');
  };

  const handleTryAgain = () => {
    setShowUpgradeModal(true);
    navigate('/search');
  };

  return (
    <div className="payment-page">
      <div className="payment-card">
        <div className="payment-result cancelled">
          <div className="result-icon cancelled">
            <XCircle size={48} />
          </div>
          <h2>Payment Cancelled</h2>
          <p>Your payment was cancelled. No charges have been made to your account.</p>
          
          <div className="cancelled-actions">
            <Button variant="secondary" onClick={handleGoBack} className="back-btn">
              <ArrowLeft size={18} />
              Go Back
            </Button>
            <Button onClick={handleTryAgain} className="retry-btn">
              <CreditCard size={18} />
              Try Again
            </Button>
          </div>

          <p className="help-text">
            Need help? Contact us at{' '}
            <a href="mailto:support@ceevaa.ai">support@ceevaa.ai</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentCancelPage;
