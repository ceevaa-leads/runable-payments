// Payment Types - Plan IDs are hashed for security

export interface Plan {
  id: number;
  plan_hash: string; // Hashed ID exposed to frontend - never expose raw id
  plan_name: string;
  plan_code: 'free' | 'starter' | 'growth' | 'managed_growth';
  credits: number;
  price_cents: number;
  price_display: string;
  features: string[];
  is_popular?: boolean;
  is_active: boolean;
  sort_order: number;
}

export interface UserCredits {
  credits: number;
  current_plan: Plan | null;
  account_id: number;
}

export interface CreateCheckoutRequest {
  plan_hash: string; // Only send hashed plan ID - server validates and fetches real price
}

export interface CreateCheckoutResponse {
  checkout_url: string;
  session_id: string;
}

export interface PaymentTransaction {
  id: number;
  account_id: number;
  plan: Plan;
  stripe_session_id: string;
  amount_cents: number;
  amount_display: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  credits_added: number;
  created_at: string;
}

export interface PaymentHistoryResponse {
  transactions: PaymentTransaction[];
  total_spent_cents: number;
  total_credits_purchased: number;
}

// Plan features for display
export const PLAN_FEATURES: Record<string, string[]> = {
  free: [
    '20 credits included',
    'Basic lead search',
    'Email support',
  ],
  starter: [
    '200 credits included',
    'Advanced lead search',
    'Google Maps discovery',
    'Email campaigns',
    'Priority support',
  ],
  growth: [
    '500 credits included',
    'Everything in Starter',
    'Bulk operations',
    'Advanced analytics',
    'API access',
  ],
  managed_growth: [
    '750 credits included',
    'Everything in Growth',
    'Dedicated account manager',
    'Custom integrations',
    'White-glove onboarding',
    'SLA guarantee',
  ],
};
