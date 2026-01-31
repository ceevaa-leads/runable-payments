import axios from 'axios';
import { API_CONFIG } from '../config/api';
import type {
  Plan,
  UserCredits,
  CreateCheckoutResponse,
  PaymentTransaction,
} from '../types/payments.types';

// Payments API base URL from config
const PAYMENTS_API_URL = API_CONFIG.paymentsBaseUrl;

const getAuthHeaders = () => {
  const token = localStorage.getItem('authToken');
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

export const paymentsService = {
  /**
   * Get all available subscription plans
   * Plans are fetched from the server - never trust client-side plan data for pricing
   */
  async getPlans(): Promise<Plan[]> {
    try {
      const response = await axios.get<Plan[]>(`${PAYMENTS_API_URL}/plans`, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching plans:', error);
      throw error;
    }
  },

  /**
   * Get a single plan by its hashed ID
   * @param planHash - The hashed plan ID (secure identifier)
   */
  async getPlan(planHash: string): Promise<Plan> {
    try {
      const response = await axios.get<Plan>(`${PAYMENTS_API_URL}/plans/${planHash}`, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching plan:', error);
      throw error;
    }
  },

  /**
   * Get current user's credit balance and plan info
   */
  async getUserCredits(): Promise<UserCredits> {
    try {
      const response = await axios.get<UserCredits>(`${PAYMENTS_API_URL}/credits`, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching user credits:', error);
      throw error;
    }
  },

  /**
   * Create a Stripe checkout session
   * SECURITY: Only send plan_hash - server fetches real price from database
   * This prevents price manipulation attacks
   * @param planHash - The hashed plan ID to purchase
   */
  async createCheckoutSession(planHash: string): Promise<CreateCheckoutResponse> {
    try {
      const response = await axios.post<CreateCheckoutResponse>(
        `${PAYMENTS_API_URL}/checkout/create`,
        { plan_hash: planHash }, // Only send the hash - server validates and fetches price
        { headers: getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error creating checkout session:', error);
      throw error;
    }
  },

  /**
   * Get user's payment history
   */
  async getPaymentHistory(): Promise<PaymentTransaction[]> {
    try {
      const response = await axios.get<PaymentTransaction[]>(
        `${PAYMENTS_API_URL}/transactions`,
        { headers: getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching payment history:', error);
      throw error;
    }
  },

  /**
   * Verify a completed payment (called after redirect from Stripe)
   * @param sessionId - The Stripe checkout session ID
   */
  async verifyPayment(sessionId: string): Promise<{ success: boolean; credits_added: number }> {
    try {
      const response = await axios.post<{ success: boolean; credits_added: number }>(
        `${PAYMENTS_API_URL}/checkout/verify`,
        { session_id: sessionId },
        { headers: getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error('Error verifying payment:', error);
      throw error;
    }
  },
};

export default paymentsService;
