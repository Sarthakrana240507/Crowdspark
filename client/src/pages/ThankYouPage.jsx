import React from "react";
import { Link } from "react-router-dom";

const ThankYouPage = () => {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-green-100">
      <h1 className="text-4xl font-bold text-green-800 mb-4">Thank You!</h1>
      <p className="text-lg text-green-700 mb-6">
        Your donation has been successfully processed.
      </p>
      <Link to="/" className="text-blue-600 underline">
        Go back to Home
      </Link>
    </div>
  );
};

export default ThankYouPage;
