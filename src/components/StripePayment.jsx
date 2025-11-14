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
import AedIcon from "../components/AedIcon";

const stripePromise = loadStripe(
  process.env.REACT_APP_TEST || process.env.REACT_APP_PUBLIC_KEY
);
const stripePromise = loadStripe(
  process.env.REACT_APP_TEST || process.env.REACT_APP_PUBLIC_KEY
);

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
  const baseAmount = Number(amount) || 0;
  const platformCharge = Number((baseAmount * 0.05).toFixed(2));
  const totalAmount = Number((baseAmount + platformCharge).toFixed(2));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    if (!stripe || !elements) {
      return;
    }

    try {
      const cardElement = elements.getElement(CardElement);

      // 1) Create PaymentIntent on backend
      console.log("🧾 Creating PaymentIntent...", { amount: totalAmount, currency: "aed" });
      const piResp = await AuthApiService.createPaymentIntent(totalAmount, "aed", `Investment for project ${projectId}`);

      const clientSecret =
        piResp?.client_secret || piResp?.clientSecret || piResp?.data?.client_secret;

      // Debug: verify client secret shape without exposing full value
      console.log("🧾 create-payment-intent response:", piResp);
      console.log(
        "🔑 clientSecret present:", !!clientSecret,
        "has _secret_:", String(clientSecret).includes("_secret_"),
        "prefix:", String(clientSecret).slice(0, 12)
      );

      if (!clientSecret) {
        throw new Error("Failed to create payment. Missing client secret.");
      }

      if (!String(clientSecret).includes("_secret_")) {
        throw new Error("Invalid client secret returned from server.");
      }

      // 2) Confirm card payment (handles 3DS/OTP automatically)
      console.log("🔐 Confirming card payment via Stripe...");
      const { error: confirmError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
        },
      });

      if (confirmError) {
        setError(confirmError.message);
        setLoading(false);
        return;
      }

      if (!paymentIntent || paymentIntent.status !== "succeeded") {
        throw new Error("Payment not completed. Please try again.");
      }

      console.log("✅ Stripe payment succeeded:", paymentIntent.id);

      // 3) Record investment in backend (initial vs additional)
      let response;
      const isAdditional = investmentType === "additional";
      response = await AuthApiService.confirmPaymentUnified(
        {
          projectId: projectId,
          amount: baseAmount,
          sharePercentage: 0.2,
        },
        isAdditional
      );

      console.log("✅ Investment recorded successfully:", response);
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
          <div className="text-sm flex items-center justify-between">
            <span>Amount:</span>
            <span className="font-medium flex items-center"><AedIcon /> {baseAmount.toFixed(2)}</span>
          </div>
          <div className="text-sm flex items-center justify-between">
            <span>Payment Gateway Charge (5%):</span>
            <span className="font-medium text-red-600 flex items-center"><AedIcon /> {platformCharge.toFixed(2)}</span>
          </div>
          <div className="text-sm flex items-center justify-between">
            <span className="font-semibold">Total:</span>
            <span className="font-semibold flex items-center"><AedIcon /> {totalAmount.toFixed(2)}</span>
          </div>
          {/* <p className="text-sm font-medium">
            Type:{" "}
            {investmentType === "additional"
              ? "Add to Existing Investment"
              : "Initial Investment"}
          </p> */}
          <div className="mt-3 text-xs flex items-start gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-yellow-600 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.72-1.36 3.485 0l6.518 11.598c.718 1.277-.195 2.873-1.742 2.873H3.48c-1.547 0-2.46-1.596-1.742-2.873L8.257 3.1zM11 14a1 1 0 10-2 0 1 1 0 002 0zm-1-2a1 1 0 01-1-1V8a1 1 0 112 0v3a1 1 0 01-1 1z" clipRule="evenodd"/></svg>
            <span>
              {investmentType === "additional"
                ? "Adding to your existing investment"
                : "The system will automatically detect the correct method"}
            </span>
          </div>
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
          <div className="bg-red-50 text-red-700 p-3 rounded-lg border border-red-200 flex items-start gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mt-0.5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.72-1.36 3.485 0l6.518 11.598c.718 1.277-.195 2.873-1.742 2.873H3.48c-1.547 0-2.46-1.596-1.742-2.873L8.257 3.1zM11 14a1 1 0 10-2 0 1 1 0 002 0zm-1-2a1 1 0 01-1-1V8a1 1 0 112 0v3a1 1 0 01-1 1z" clipRule="evenodd"/></svg>
            <div>
              <strong>Payment Error:</strong> {error}
              {error.includes("already have an investment") && (
                <div className="mt-2 text-sm">
                  Please navigate to your existing investment and use the "Add Funds" option.
                </div>
              )}
            </div>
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
            <>
              Add <AedIcon className="w-4 h-4 mx-1" /> {totalAmount.toFixed(2)} to Investment
            </>
          ) : (
            <>
              Pay <AedIcon className="w-4 h-4 mx-1" /> {totalAmount.toFixed(2)}
            </>
          )}
        </button>

        {/* <div className="bg-blue-50 p-3 rounded-lg border border-blue-200 text-xs text-blue-700">
          <p className="font-semibold mb-1">Test Card: 4242 4242 4242 4242</p>
          <p>Exp: 12/34 | CVC: 123 | ZIP: Any 5 digits (will be hidden)</p>
        </div> */}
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