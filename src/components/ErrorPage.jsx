import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

// 404 Not Found page component
// - Tailwind for styling
// - Framer Motion for subtle entrance animation
// - Exports a default React component ready to drop into a router

export default function ErrorPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="max-w-4xl w-full bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100"
        role="main"
        aria-labelledby="notfound-heading"
      >
        <div className="grid md:grid-cols-2 gap-8 p-8 md:p-12 items-center">
          {/* Left / Illustration + code */}
          <div className="flex flex-col items-start gap-6">
            <h1
              id="notfound-heading"
              className="text-6xl sm:text-7xl font-extrabold text-gray-900 tracking-tight"
            >
              404
            </h1>

            <p className="text-xl sm:text-2xl font-semibold text-gray-700">
              Oops — page not found
            </p>

            <p className="text-gray-600">
              The page you're looking for doesn't exist or has been moved.
            </p>

            <div className="flex flex-wrap gap-3 mt-2">
              <Link
                to="/"
                className="inline-flex items-center justify-center px-5 py-3 rounded-lg bg-yellow-600 text-white font-medium shadow hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              >
                Go to Home
              </Link>
              <button
                onClick={() => window.location.reload()}
                className="inline-flex items-center justify-center px-4 py-3 rounded-lg border border-gray-200 bg-red-500 text-white font-medium hover:bg-red-400 focus:outline-none focus:ring-2 focus:ring-white-200"
              >
                Retry
              </button>
            </div>
          </div>

          {/* Right / Graphic */}
          <div className="flex items-center justify-center">
            <svg
              viewBox="0 0 800 600"
              className="w-full max-w-md h-auto"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden
            >
              <defs>
                <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#111827" stopOpacity="0.95" />
                </linearGradient>
              </defs>

              <motion.g
                initial={{ rotate: -6, scale: 0.98 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              >
                <rect
                  x="50"
                  y="60"
                  rx="24"
                  ry="24"
                  width="420"
                  height="300"
                  fill="url(#g)"
                  opacity="0.12"
                />
                <circle
                  cx="520"
                  cy="180"
                  r="80"
                  fill="#fde68a"
                  opacity="0.25"
                />

                <g transform="translate(120,120)">
                  <rect
                    x="40"
                    y="40"
                    width="260"
                    height="160"
                    rx="16"
                    fill="#ffffff"
                    stroke="#e5e7eb"
                  />
                  <text
                    x="60"
                    y="95"
                    fontSize="22"
                    fontWeight="700"
                    fill="#111827"
                  >
                    Not Found
                  </text>
                  <text x="60" y="130" fontSize="14" fill="#6b7280">
                    We couldn't find that page
                  </text>
                </g>
              </motion.g>
            </svg>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
