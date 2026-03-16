import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";

const ActivateAccount: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState("Click below to activate your account.");
  const [loading, setLoading] = useState(false);
  const [activated, setActivated] = useState(false);
  const navigate = useNavigate();

  const handleActivation = async () => {
    const token = searchParams.get("token");
    if (!token) {
      setMessage("❌ Invalid or missing activation token.");
      return;
    }

    setLoading(true);
    try {
      await axios.get(`http://127.0.0.1:8080/api/v1/auth/activate?token=${token}`);
      setActivated(true);
      setMessage("🎉 Account activated successfully! Redirecting...");
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      console.error(err);
      setMessage("❌ Activation failed. The link may be invalid or expired.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = searchParams.get("token");
    if (!token) {
      setMessage("❌ Invalid activation link.");
    }
  }, [searchParams]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-100 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center border border-gray-100">
        <h1 className="text-3xl font-extrabold text-gray-800 mb-4">
          Account Activation
        </h1>

        <p
          className={`mb-6 text-sm sm:text-base ${
            message.includes("🎉") ? "text-green-600" : "text-gray-600"
          }`}
        >
          {message}
        </p>

        {!activated && (
          <button
            onClick={handleActivation}
            disabled={loading}
            className={`w-full py-3 rounded-lg font-semibold text-white text-sm sm:text-base transition duration-300 ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg"
            }`}
          >
            {loading ? "Activating..." : "Activate Account"}
          </button>
        )}

        {activated && (
          <div className="mt-4 text-sm text-gray-500">
            Redirecting you to login page...
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivateAccount;
