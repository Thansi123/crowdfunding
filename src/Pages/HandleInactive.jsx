// src/components/InactivityHandler.jsx
import React, { useEffect, useRef, useState } from "react";
import AuthApiService from "../api/AuthApiService";

function InactivityHandler() {
  const [showAlert, setShowAlert] = useState(false);
  const [countdown, setCountdown] = useState(60); 
  const idleTimer = useRef(null);
  const alertTimer = useRef(null);
  const countdownInterval = useRef(null);

  const handleLogout = () => {
    AuthApiService.logout();
    window.location.href = "/login";
  };

  // ✅ Reset timers when user interacts
  const resetIdleTimer = () => {
    setShowAlert(false);
    setCountdown(60);
    clearTimeout(idleTimer.current);
    clearTimeout(alertTimer.current);
    clearInterval(countdownInterval.current);

    // Show alert after 2 minutes of inactivity
    idleTimer.current = setTimeout(() => {
      setShowAlert(true);
      startCountdown();

      // Auto logout after 1 minute of no response
      alertTimer.current = setTimeout(() => {
        handleLogout();
      }, 60 * 1000);
    }, 5* 60 * 1000);
  };

  // ⏱ Countdown for alert
  const startCountdown = () => {
    countdownInterval.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownInterval.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // 👂 Track user activity
  useEffect(() => {
    const events = ["mousemove", "keydown", "scroll", "click", "touchstart"];
    events.forEach((event) => window.addEventListener(event, resetIdleTimer));
    resetIdleTimer();

    return () => {
      events.forEach((event) =>
        window.removeEventListener(event, resetIdleTimer)
      );
      clearTimeout(idleTimer.current);
      clearTimeout(alertTimer.current);
      clearInterval(countdownInterval.current);
    };
  }, []);

  return (
    <>
      {showAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-sm text-center space-y-4">
            <h2 className="text-xl font-semibold text-gray-800">
              Are you still there?
            </h2>
            <p className="text-gray-600">
              You’ve been inactive for a while. You’ll be logged out in{" "}
              <span className="font-bold text-red-500">{countdown}</span> seconds.
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={resetIdleTimer}
                className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg"
              >
                Yes, I’m here
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-lg"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default InactivityHandler;
