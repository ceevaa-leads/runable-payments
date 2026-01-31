import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, CreditCard, ArrowRight } from 'lucide-react';
import { paymentsService } from '../../services/payments.service';
import { useCredits } from '../../contexts/CreditsContext';
import { Button } from '../../components/ui/Button';
import './PaymentPages.css';

export const PaymentSuccessPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { refreshCredits } = useCredits();
  const [isVerifying, setIsVerifying] = useState(true);
  const [creditsAdded, setCreditsAdded] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const verifyPayment = async () => {
      const sessionId = searchParams.get('session_id');
      
      if (!sessionId) {
        setError('No session ID found. Please contact support if you believe this is an error.');
        setIsVerifying(false);
        return;
      }

      try {
        const result = await paymentsService.verifyPayment(sessionId);
        if (result.success) {
          setCreditsAdded(result.credits_added);
          // Refresh the credits context to update the balance
          await refreshCredits();
        } else {
          setError('Payment verification failed. Please contact support.');
        }
      } catch (err) {
        console.error('Error verifying payment:', err);
        setError('Unable to verify payment. Your credits will be added shortly.');
        // Still try to refresh credits in case payment was processed
        await refreshCredits();
      } finally {
        setIsVerifying(false);
      }
    };

    verifyPayment();
  }, [searchParams, refreshCredits]);

  const handleContinue = () => {
    navigate('/search');
  };

  return (
    <div className="payment-page">
      <div className="payment-card">
        {isVerifying ? (
          <div className="payment-loading">
            <div className="loading-spinner large"></div>
            <h2>Verifying your payment...</h2>
            <p>Please wait while we confirm your purchase.</p>
          </div>
        ) : error ? (
          <div className="payment-result error">
            <div className="result-icon warning">
              <CreditCard size={48} />
            </div>
            <h2>Payment Processing</h2>
            <p>{error}</p>
            <Button onClick={handleContinue} className="continue-btn">
              Continue to Dashboard
              <ArrowRight size={18} />
            </Button>
          </div>
        ) : (
          <div className="payment-result success">
            <div className="result-icon success">
              <CheckCircle size={48} />
            </div>
            <h2>Payment Successful!</h2>
            <p>Thank you for your purchase.</p>
            
            {creditsAdded && (
              <div className="credits-added-badge">
                <span className="credits-number">+{creditsAdded.toLocaleString()}</span>
                <span className="credits-label">credits added to your account</span>
              </div>
            )}

            <Button onClick={handleContinue} className="continue-btn">
              Start Using Your Credits
              <ArrowRight size={18} />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentSuccessPage;
