import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../services/api";

const MockPaymentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { campaignId, campaignTitle, amount } = location.state || {
    campaignId: null,
    campaignTitle: "Campaign",
    amount: 0,
  };

  const [paymentMethod, setPaymentMethod] = useState("netbanking");
  const [selectedBank, setSelectedBank] = useState("");
  const [otherBank, setOtherBank] = useState("");
  const [upiId, setUpiId] = useState("");
  const [cardDetails, setCardDetails] = useState({
    cardNumber: "",
    expiry: "",
    cvv: "",
  });
  const [walletProvider, setWalletProvider] = useState("");

  const handlePayment = async () => {
    if (paymentMethod === "netbanking" && !selectedBank) {
      alert("Please select a bank.");
      return;
    }
    if (paymentMethod === "upi" && !upiId) {
      alert("Please enter a valid UPI ID.");
      return;
    }
    if (
      paymentMethod === "card" &&
      (!cardDetails.cardNumber || !cardDetails.expiry || !cardDetails.cvv)
    ) {
      alert("Please enter all card details.");
      return;
    }
    if (paymentMethod === "wallet" && !walletProvider) {
      alert("Please enter your wallet provider name.");
      return;
    }
    if (!campaignId || !amount) {
      alert("Missing campaign or amount info.");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await API.post(
        `/campaigns/${campaignId}/donate`,
        { amount },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      navigate("/thankyou");
    } catch (error) {
      console.error("Donation failed:", error);
      alert("Payment failed. Please try again.");
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow-lg rounded mt-6">
      <h1 className="text-2xl font-bold mb-4">Mock Payment</h1>

      <div className="mb-4">
        <h2 className="text-lg font-semibold">Campaign:</h2>
        <p className="text-gray-700">{campaignTitle}</p>
      </div>

      <div className="mb-4">
        <h2 className="text-lg font-semibold">Amount:</h2>
        <p className="text-green-600 font-bold">₹{amount}</p>
      </div>

      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Select Payment Method:</h2>
        <div className="space-y-2">
          <label className="block">
            <input
              type="radio"
              name="payment"
              value="netbanking"
              checked={paymentMethod === "netbanking"}
              onChange={() => setPaymentMethod("netbanking")}
            />
            <span className="ml-2">Net Banking</span>
          </label>

          {paymentMethod === "netbanking" && (
            <div className="ml-6 mt-2 space-y-2">
              <select
                className="border rounded px-3 py-2 w-full"
                value={selectedBank}
                onChange={(e) => setSelectedBank(e.target.value)}
              >
                <option value="">-- Select Bank --</option>
                <option value="SBI">State Bank of India</option>
                <option value="HDFC">HDFC Bank</option>
                <option value="ICICI">ICICI Bank</option>
                <option value="PNB">Punjab National Bank</option>
                <option value="other">Other</option>
              </select>
              {selectedBank === "other" && (
                <input
                  type="text"
                  placeholder="Enter your bank name"
                  className="border rounded px-3 py-2 w-full"
                  value={otherBank}
                  onChange={(e) => setOtherBank(e.target.value)}
                />
              )}
            </div>
          )}

          <label className="block">
            <input
              type="radio"
              name="payment"
              value="upi"
              checked={paymentMethod === "upi"}
              onChange={() => setPaymentMethod("upi")}
            />
            <span className="ml-2">UPI</span>
          </label>

          {paymentMethod === "upi" && (
            <div className="ml-6 mt-2">
              <input
                type="text"
                placeholder="Enter your UPI ID (e.g., name@upi)"
                className="border rounded px-3 py-2 w-full"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
              />
            </div>
          )}

          <label className="block">
            <input
              type="radio"
              name="payment"
              value="card"
              checked={paymentMethod === "card"}
              onChange={() => setPaymentMethod("card")}
            />
            <span className="ml-2">Credit / Debit Card</span>
          </label>

          {paymentMethod === "card" && (
            <div className="ml-6 mt-2 space-y-2">
              <input
                type="text"
                placeholder="Card Number"
                className="border rounded px-3 py-2 w-full"
                value={cardDetails.cardNumber}
                onChange={(e) =>
                  setCardDetails({ ...cardDetails, cardNumber: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Expiry Date (MM/YY)"
                className="border rounded px-3 py-2 w-full"
                value={cardDetails.expiry}
                onChange={(e) =>
                  setCardDetails({ ...cardDetails, expiry: e.target.value })
                }
              />
              <input
                type="password"
                placeholder="CVV"
                className="border rounded px-3 py-2 w-full"
                value={cardDetails.cvv}
                onChange={(e) =>
                  setCardDetails({ ...cardDetails, cvv: e.target.value })
                }
              />
            </div>
          )}

          <label className="block">
            <input
              type="radio"
              name="payment"
              value="wallet"
              checked={paymentMethod === "wallet"}
              onChange={() => setPaymentMethod("wallet")}
            />
            <span className="ml-2">Wallet</span>
          </label>

          {paymentMethod === "wallet" && (
            <div className="ml-6 mt-2">
              <input
                type="text"
                placeholder="Enter Wallet Provider (e.g., Paytm, PhonePe)"
                className="border rounded px-3 py-2 w-full"
                value={walletProvider}
                onChange={(e) => setWalletProvider(e.target.value)}
              />
            </div>
          )}
        </div>
      </div>

      <button
        onClick={handlePayment}
        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
      >
        Proceed to Pay ₹{amount}
      </button>
    </div>
  );
};

export default MockPaymentPage;
