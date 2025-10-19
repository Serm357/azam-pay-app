// @ts-nocheck
"use client";
import { useState } from "react";
import {
  ShoppingCart,
  Loader2,
  ExternalLink,
  Plus,
  Trash2,
  Package,
} from "lucide-react";

export default function PostCheckoutPage() {
  const [loading, setLoading] = useState(false);
  const [cartItems, setCartItems] = useState([
    { name: "", quantity: 1, price: "" },
  ]);
  const [formData, setFormData] = useState({
    vendorName: "",
    amount: "",
    language: "en",
    currency: "TZS",
    externalId: "",
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCartItemChange = (index, field, value) => {
    const newCartItems = [...cartItems];
    newCartItems[index][field] = value;
    setCartItems(newCartItems);

    // Auto-calculate total
    const total = newCartItems.reduce((sum, item) => {
      const price = parseFloat(item.price) || 0;
      const qty = parseInt(item.quantity) || 0;
      return sum + price * qty;
    }, 0);
    setFormData({ ...formData, amount: total.toString() });
  };

  const addCartItem = () => {
    setCartItems([...cartItems, { name: "", quantity: 1, price: "" }]);
  };

  const removeCartItem = (index) => {
    if (cartItems.length > 1) {
      const newCartItems = cartItems.filter((_, i) => i !== index);
      setCartItems(newCartItems);

      // Recalculate total
      const total = newCartItems.reduce((sum, item) => {
        const price = parseFloat(item.price) || 0;
        const qty = parseInt(item.quantity) || 0;
        return sum + price * qty;
      }, 0);
      setFormData({ ...formData, amount: total.toString() });
    }
  };

  const handleCheckout = async () => {
    setLoading(true);

    try {
      // Prepare cart data
      const cart = {
        items: cartItems.map((item) => ({
          name: item.name,
          quantity: parseInt(item.quantity) || 1,
          price: parseFloat(item.price) || 0,
        })),
      };

      const payload = {
        vendorName: formData.vendorName,
        amount: formData.amount,
        language: formData.language,
        currency: formData.currency,
        externalId: formData.externalId || `ORD-${Date.now()}`,
        cart,
      };

      const response = await fetch("/api/checkout/post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success && data.data) {
        // Redirect to Azampay checkout page
        window.location.href = data.data;
      } else {
        alert("Failed to initiate checkout. Please try again.");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = cartItems.reduce((sum, item) => {
    const price = parseFloat(item.price) || 0;
    const qty = parseInt(item.quantity) || 0;
    return sum + price * qty;
  }, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 p-6 text-white">
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-8 h-8" />
              <div>
                <h1 className="text-2xl font-bold">Checkout</h1>
                <p className="text-purple-100 mt-1">
                  Complete your order with Azampay
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 p-6">
            {/* Left Column - Cart Items */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Cart Items
                </h2>
                <button
                  type="button"
                  onClick={addCartItem}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Item
                </button>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {cartItems.map((item, index) => (
                  <div
                    key={index}
                    className="bg-gray-50 rounded-lg p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <span className="text-sm font-medium text-gray-700">
                        Item {index + 1}
                      </span>
                      {cartItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeCartItem(index)}
                          className="text-red-500 hover:text-red-700 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) =>
                        handleCartItemChange(index, "name", e.target.value)
                      }
                      placeholder="Item name"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">
                          Quantity
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) =>
                            handleCartItemChange(
                              index,
                              "quantity",
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">
                          Price (TZS)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={item.price}
                          onChange={(e) =>
                            handleCartItemChange(index, "price", e.target.value)
                          }
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>

                    {item.price && item.quantity && (
                      <div className="text-right text-sm font-medium text-gray-700">
                        Subtotal:{" "}
                        {(
                          parseFloat(item.price) * parseInt(item.quantity)
                        ).toLocaleString()}{" "}
                        TZS
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column - Order Details */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Order Details
              </h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vendor/Store Name
                </label>
                <input
                  type="text"
                  name="vendorName"
                  value={formData.vendorName}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Your Store Name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Order ID (Optional)
                </label>
                <input
                  type="text"
                  name="externalId"
                  value={formData.externalId}
                  onChange={handleInputChange}
                  maxLength={30}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Auto-generated if empty"
                />
                <p className="text-xs text-gray-500 mt-1">Max 30 characters</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Language
                  </label>
                  <select
                    name="language"
                    value={formData.language}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="en">English</option>
                    <option value="sw">Swahili</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Currency
                  </label>
                  <select
                    name="currency"
                    value={formData.currency}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="TZS">TZS</option>
                    <option value="USD">USD</option>
                  </select>
                </div>
              </div>

              {/* Order Summary */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 space-y-3 border border-blue-100">
                <h3 className="font-semibold text-gray-900">Order Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Items ({cartItems.length})</span>
                    <span>{totalAmount.toLocaleString()} TZS</span>
                  </div>
                  <div className="h-px bg-gray-300"></div>
                  <div className="flex justify-between text-lg font-bold text-gray-900">
                    <span>Total</span>
                    <span>{totalAmount.toLocaleString()} TZS</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={loading || !formData.vendorName || totalAmount === 0}
                className="w-full bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 text-white py-4 px-6 rounded-lg font-medium hover:from-purple-700 hover:via-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Proceed to Payment
                    <ExternalLink className="w-5 h-5" />
                  </>
                )}
              </button>

              <p className="text-xs text-gray-600 text-center">
                You'll be redirected to Azampay's secure checkout page
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-gray-50 border-t">
            <p className="text-xs text-gray-600 text-center">
              🔒 Secured by Azampay • All transactions are encrypted and secure
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
