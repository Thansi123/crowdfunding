import React from "react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-8 border-t border-gray-700">
      <div className="w-full px-6">
        {/* ================= Desktop Footer ================= */}
        <div className="hidden md:block">
          <div className="max-w-6xl mx-auto">
            {/* Top: Logo + tagline */}
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">EternalShares</h2>
              <p className="text-gray-400 max-w-md mx-auto">
                Secure your financial future – where every share tells a story of trust and innovation.
              </p>
            </div>

            {/* Middle: 2-column Grid Links */}
            <div className="grid grid-cols-2 gap-12 mb-8 max-w-2xl mx-auto">
              {/* Company */}
              <div className="text-center">
                <h3 className="text-white font-semibold mb-4 text-lg">COMPANY</h3>
                <ul className="space-y-3">
                  <li>
                    <Link to="/about" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                      About
                    </Link>
                  </li>
                  <li>
                    <Link to="/privacy" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link to="/terms" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                      Terms of Service
                    </Link>
                  </li>
                  <li>
                    <Link to="/accessibility" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                      Accessibility
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Information */}
              <div className="text-center">
                <h3 className="text-white font-semibold mb-4 text-lg">INFORMATION</h3>
                <ul className="space-y-3">
                  <li>
                    <Link to="/faq" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                      FAQ
                    </Link>
                  </li>
                  <li>
                    <Link to="/compliance" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                      Compliance
                    </Link>
                  </li>
                  <li>
                    <Link to="/copyright" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                      Copyright
                    </Link>
                  </li>
                  <li>
                    <Link to="/scam-alert" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                      Scam Alert
                    </Link>
                  </li>
                  <li>
                    <Link to="/risk-policy" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                      Risk Policy
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* Bottom: Copyright */}
            <div className="text-center border-t border-gray-700 pt-6 text-sm text-gray-400">
              <p>© {new Date().getFullYear()} EternalShares. All Rights Reserved.</p>
              <p className="mt-1 text-xs">Licensed and regulated by UAE authorities</p>
            </div>
          </div>
        </div>

        {/* ================= Mobile Footer ================= */}
        <div className="block md:hidden">
          {/* Top: Logo + tagline */}
          <div className="text-center mb-8">
            <h2 className="text-xl font-bold text-white">EternalShares</h2>
            <p className="mt-2 text-sm text-gray-400">
              Secure your financial future – where every share tells a story of trust and innovation.
            </p>
          </div>

          {/* Middle: 2x2 Grid Links */}
          <div className="grid grid-cols-2 gap-6 text-sm mb-8 max-w-md mx-auto">
            {/* Company */}
            <div className="text-center">
              <h3 className="text-white font-semibold mb-3">COMPANY</h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/about" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                    About
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link to="/accessibility" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                    Accessibility
                  </Link>
                </li>
              </ul>
            </div>

            {/* Information */}
            <div className="text-center">
              <h3 className="text-white font-semibold mb-3">INFORMATION</h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/faq" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link to="/compliance" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                    Compliance
                  </Link>
                </li>
                <li>
                  <Link to="/copyright" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                    Copyright
                  </Link>
                </li>
                <li>
                  <Link to="/scam-alert" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                    Scam Alert
                  </Link>
                </li>
                <li>
                  <Link to="/risk-policy" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                    Risk Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom: Copyright */}
          <div className="text-center border-t border-gray-700 pt-4 text-xs text-gray-400 max-w-md mx-auto">
            © {new Date().getFullYear()} EternalShares. All Rights Reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;