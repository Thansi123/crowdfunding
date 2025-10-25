import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  CardElement, // ← Use CardElement instead of PaymentElement
  useStripe,
  useElements,
  Elements,
} from '@stripe/react-stripe-js';
import AuthApiService from '../api/AuthApiService';

// Replace this with your actual Stripe key from stripe.com
const stripePromise = loadStripe('pk_test_51SLeQ6AldW6bSWgVV8VSnljs7UimyU0xXLUy3ePsnafY90zuq0CEPBNzCQEdfaszrIBz7MA5QUir0cGEF69ZOUvP00xEXoBxuD');

function PaymentForm({ projectId, amount, onSuccess, userEmail, isAdditionalInvestment }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    if (!stripe || !elements) {
      return;
    }

    try {
      // Step 1: Get card details from CardElement
      const cardElement = elements.getElement(CardElement);
      
      const { error: stripeError, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
      });

      if (stripeError) {
        setError(stripeError.message);
        setLoading(false);
        return;
      }

      console.log('✅ Payment method created:', paymentMethod.id);

      // Step 2: Call your investment API using AuthApiService
      const response = await AuthApiService.confirmPayment({
        projectId: projectId,
        amount: amount,
        sharePercentage: 0.2
      }, Boolean(isAdditionalInvestment));

      console.log('✅ Investment confirmed:', response);
      
      // Success!
      onSuccess(response);

    } catch (err) {
      console.error('❌ Payment error:', err);
      setError(err.message || 'Payment failed. Please try again.');
    }

    setLoading(false);
  };

  return (
    <div className="payment-container">
      <h3 className="text-lg font-semibold mb-4">Secure Payment</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        
        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <h4 className="font-semibold text-yellow-800 mb-2">Investment Details</h4>
          <p className="text-sm text-yellow-700">Project: {projectId}</p>
          <p className="text-sm text-yellow-700">Amount: ${amount}</p>
          <p className="text-sm text-yellow-700">Email: {userEmail}</p>
        </div>

        <div className="payment-section">
          <label className="block text-sm font-medium text-gray-700 mb-2">Card Details</label>
          <div className="border border-gray-300 rounded-lg bg-white p-3">
            <CardElement 
              options={{
                style: {
                  base: {
                    fontSize: '16px',
                    color: '#424770',
                    '::placeholder': {
                      color: '#aab7c4',
                    },
                  },
                },
                hidePostalCode: true, // This hides ZIP code
              }}
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-3 rounded-lg border border-red-200">
            {error}
          </div>
        )}

        <button 
          type="submit" 
          disabled={!stripe || loading}
          className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Processing Payment...
            </>
          ) : (
            `Pay $${amount}`
          )}
        </button>

        <div className="bg-blue-50 p-3 rounded-lg border border-blue-200 text-xs text-blue-700">
          <p className="font-semibold mb-1">Test Card: 4242 4242 4242 4242</p>
          <p>Exp: 12/34 | CVC: 123 | ZIP: Any 5 digits (will be hidden)</p>
        </div>
      </form>
    </div>
  );
}

export default function StripePaymentWrapper({ projectId, amount, onSuccess, userEmail, isAdditionalInvestment }) {
  return (
    <Elements stripe={stripePromise}>
      <PaymentForm 
        projectId={projectId}
        amount={amount}
        onSuccess={onSuccess}
        userEmail={userEmail}
        isAdditionalInvestment={isAdditionalInvestment}
      />
    </Elements>
  );
}