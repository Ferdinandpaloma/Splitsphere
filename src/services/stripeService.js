import { loadStripe } from '@stripe/stripe-js';

// Initialize Stripe with publishable key
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_your_key');

/**
 * Initialize Stripe payment
 */
export async function initializePayment(settlementData) {
  try {
    const stripe = await stripePromise;
    
    // In a real app, you would call your backend API to create a payment intent
    // For now, this is a placeholder structure
    const response = await fetch('/api/create-payment-intent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(settlementData.amount * 100), // Convert to cents
        currency: 'usd',
        metadata: {
          fromUserId: settlementData.from,
          toUserId: settlementData.to,
          groupId: settlementData.groupId,
          expenseId: settlementData.expenseId
        }
      })
    });

    const { clientSecret } = await response.json();

    return {
      stripe,
      clientSecret,
      error: null
    };
  } catch (error) {
    return {
      stripe: null,
      clientSecret: null,
      error: error.message
    };
  }
}

/**
 * Process payment with Stripe
 */
export async function processPayment(stripe, clientSecret, paymentMethod) {
  try {
    const result = await stripe.confirmCardPayment(clientSecret, {
      payment_method: paymentMethod
    });

    if (result.error) {
      return { success: false, error: result.error.message };
    }

    return { success: true, paymentIntent: result.paymentIntent, error: null };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export { stripePromise };
