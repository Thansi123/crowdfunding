import React from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  CardElement,
  useStripe,
  useElements,
  Elements,
} from "@stripe/react-stripe-js";
import AuthApiService from "../api/AuthApiService";
import { useState } from "react";

const stripePromise = loadStripe(process.env.REACT_APP_TEST);

function PaymentForm({
  projectId,
  amount,
  onSuccess,
  userEmail,
  investmentType = "initial",
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    if (!stripe || !elements) {
      return;
    }

    try {
      const cardElement = elements.getElement(CardElement);

      const { error: stripeError, paymentMethod } =
        await stripe.createPaymentMethod({
          type: "card",
          card: cardElement,
        });

      if (stripeError) {
        setError(stripeError.message);
        setLoading(false);
        return;
      }

      console.log("✅ Payment method created:", paymentMethod.id);

      // 🔥 IMPROVED: Check investment type and handle accordingly
      let response;

      if (investmentType === "additional") {
        // Directly use PUT for additional investments
        console.log("🔄 Using PUT (additional investment)...");
        response = await AuthApiService.confirmPayment(
          {
            projectId: projectId,
            amount: amount,
            sharePercentage: 0.2,
          },
          true
        );
      } else {
        // For initial investments, try POST first, then fallback to PUT
        try {
          console.log("🔄 Trying POST (initial investment) first...");
          response = await AuthApiService.confirmPaymentUnified(
            {
              projectId: projectId,
              amount: amount,
              sharePercentage: 0.2,
            },
            false
          ); // POST for initial investment
        } catch (postError) {
          console.log("🔄 POST failed, checking if we should try PUT...");

          if (
            postError.message.includes("already exists") ||
            postError.message.includes("Use PUT")
          ) {
            console.log("🔄 Switching to PUT (additional investment)...");
            response = await AuthApiService.confirmPaymentUnified(
              {
                projectId: projectId,
                amount: amount,
                sharePercentage: 0.2,
              },
              true
            ); // PUT for additional investment
          } else {
            throw postError;
          }
        }
      }

      console.log("✅ Investment confirmed successfully:", response);
      onSuccess(response);
    } catch (err) {
      console.error("❌ Payment error:", err);

      // Better error messages for the user
      let userFriendlyError =
        err.message || "Payment failed. Please try again.";

      if (err.message.includes("already have an investment")) {
        userFriendlyError =
          'You already have an investment in this project. Please use "Add to Existing Investment" instead.';
      } else if (err.message.includes("Initial investment already exists")) {
        userFriendlyError =
          'Initial investment already exists. Please use the "Add to Existing Investment" option.';
      }

      setError(userFriendlyError);
    }

    setLoading(false);
  };

  return (
    <div className="payment-container">
      <h3 className="text-lg font-semibold mb-4">Secure Payment</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div
          className={`p-4 rounded-lg border ${
            investmentType === "additional"
              ? "bg-blue-50 border-blue-200 text-blue-800"
              : "bg-yellow-50 border-yellow-200 text-yellow-800"
          }`}
        >
          <h4 className="font-semibold mb-2">Investment Details</h4>
          <p className="text-sm">Project: {projectId}</p>
          <p className="text-sm">Amount: ${amount}</p>
          <p className="text-sm">Email: {userEmail}</p>
          <p className="text-sm font-medium">
            Type:{" "}
            {investmentType === "additional"
              ? "Add to Existing Investment"
              : "Initial Investment"}
          </p>
          <p className="text-xs mt-2">
            {investmentType === "additional"
              ? "💡 Adding to your existing investment"
              : "💡 The system will automatically detect the correct method"}
          </p>
        </div>

        <div className="payment-section">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Card Details
          </label>
          <div className="border border-gray-300 rounded-lg bg-white p-3">
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: "16px",
                    color: "#424770",
                    "::placeholder": {
                      color: "#aab7c4",
                    },
                  },
                },
                hidePostalCode: true,
              }}
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-3 rounded-lg border border-red-200">
            <strong>Payment Error:</strong> {error}
            {error.includes("already have an investment") && (
              <div className="mt-2 text-sm">
                Please navigate to your existing investment and use the "Add
                Funds" option.
              </div>
            )}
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
          ) : investmentType === "additional" ? (
            `Add $${amount} to Investment`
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

export default function StripePaymentWrapper({
  projectId,
  amount,
  onSuccess,
  userEmail,
  investmentType = "initial",
}) {
  return (
    <Elements stripe={stripePromise}>
      <PaymentForm
        projectId={projectId}
        amount={amount}
        onSuccess={onSuccess}
        userEmail={userEmail}
        investmentType={investmentType}
      />
    </Elements>
  );
}
