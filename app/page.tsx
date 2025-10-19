// @ts-nocheck
"use client";
import { useState } from "react";
import {
  CreditCard,
  Smartphone,
  Loader2,
  CheckCircle,
  XCircle,
  LinkIcon,
} from "lucide-react";
import Link from "next/link";

export default function CheckoutPage() {
  const [paymentMethod, setPaymentMethod] = useState("mno");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [formData, setFormData] = useState({
    amount: "",
    accountNumber: "",
    provider: "Mpesa",
    bankProvider: "CRDB",
    otp: "",
    externalId: "",
  });

  const mnoProviders = ["Mpesa", "Airtel", "Tigo", "Halopesa", "Azampesa"];
  const bankProviders = ["CRDB", "NMB"];

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const endpoint =
        paymentMethod === "mno" ? "/api/checkout/mno" : "/api/checkout/bank";
      const payload =
        paymentMethod === "mno"
          ? {
              amount: formData.amount,
              accountNumber: formData.accountNumber,
              provider: formData.provider,
              externalId: formData.externalId || `TXN-${Date.now()}`,
            }
          : {
              amount: formData.amount,
              merchantAccountNumber: formData.accountNumber,
              provider: formData.bankProvider,
              otp: formData.otp,
              referenceId: formData.externalId || `TXN-${Date.now()}`,
            };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success) {
        setStatus({
          type: "success",
          message: data.message,
          transactionId: data.transactionId,
        });
      } else {
        setStatus({ type: "error", message: data.message || "Payment failed" });
      }
    } catch (error) {
      setStatus({
        type: "error",
        message: "An error occurred. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
            <h1 className="text-2xl font-bold">Secure Checkout</h1>
            <p className="text-blue-100 mt-1">
              Complete your payment with Azampay
            </p>
          </div>

          <div className="p-6 border-b">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Payment Method
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod("mno")}
                className={`flex items-center justify-center gap-2 p-4 rounded-lg border-2 transition-all ${
                  paymentMethod === "mno"
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <Smartphone className="w-5 h-5" />
                <span className="font-medium">Mobile Money</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("bank")}
                className={`flex items-center justify-center gap-2 p-4 rounded-lg border-2 transition-all ${
                  paymentMethod === "bank"
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <CreditCard className="w-5 h-5" />
                <span className="font-medium">Bank</span>
              </button>
              <Link
                href="/checkout"
                className={`flex items-center justify-center gap-2 p-4 rounded-lg border-2 transition-all ${
                  paymentMethod === "link"
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <LinkIcon className="w-5 h-5" />
                <span className="font-medium">CHECKOUT</span>
              </Link>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount (TZS)
              </label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="10000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {paymentMethod === "mno" ? "Mobile Number" : "Account Number"}
              </label>
              <input
                type="text"
                name="accountNumber"
                value={formData.accountNumber}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={
                  paymentMethod === "mno" ? "0712345678" : "1234567890"
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {paymentMethod === "mno" ? "Mobile Provider" : "Bank Provider"}
              </label>
              <select
                name={paymentMethod === "mno" ? "provider" : "bankProvider"}
                value={
                  paymentMethod === "mno"
                    ? formData.provider
                    : formData.bankProvider
                }
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {(paymentMethod === "mno" ? mnoProviders : bankProviders).map(
                  (provider) => (
                    <option key={provider} value={provider}>
                      {provider}
                    </option>
                  )
                )}
              </select>
            </div>

            {paymentMethod === "bank" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  OTP Code
                </label>
                <input
                  type="text"
                  name="otp"
                  value={formData.otp}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter OTP"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reference ID (Optional)
              </label>
              <input
                type="text"
                name="externalId"
                value={formData.externalId}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Auto-generated if empty"
              />
            </div>

            {status && (
              <div
                className={`flex items-start gap-3 p-4 rounded-lg ${
                  status.type === "success"
                    ? "bg-green-50 border border-green-200"
                    : "bg-red-50 border border-red-200"
                }`}
              >
                {status.type === "success" ? (
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 mt-0.5" />
                )}
                <div className="flex-1">
                  <p
                    className={`text-sm font-medium ${
                      status.type === "success"
                        ? "text-green-800"
                        : "text-red-800"
                    }`}
                  >
                    {status.message}
                  </p>
                  {status.transactionId && (
                    <p className="text-xs text-green-700 mt-1">
                      Transaction ID: {status.transactionId}
                    </p>
                  )}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>Pay Now</>
              )}
            </button>
          </div>

          <div className="px-6 py-4 bg-gray-50 border-t">
            <p className="text-xs text-gray-600 text-center">
              🔒 Secured by Azampay • Your payment information is encrypted
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
