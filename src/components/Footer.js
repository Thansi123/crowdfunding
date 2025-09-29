import React from "react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 border-t border-gray-700">
      {/* ================= Desktop Footer ================= */}
      <div className="hidden md:block">
        <div className="max-w-7xl mx-auto px-8 py-12">
          {/* Main Footer Content - 4 Columns for better balance */}
          <div className="grid grid-cols-12 gap-8 mb-8">
            {/* Brand Column - Wider for better text flow */}
            <div className="col-span-5">
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-2xl font-bold text-white">EternalShares</h2>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed mb-6 max-w-md">
                Secure your financial future – where every share tells a story of trust and innovation.
              </p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                Licensed and regulated by UAE authorities
              </div>
            </div>

            {/* Company Links - Better spacing */}
            <div className="col-span-3">
              <h3 className="text-white font-semibold mb-6 text-lg tracking-tight border-b border-gray-700 pb-2">
                Company
              </h3>
              <ul className="space-y-4">
                <li>
                  <Link 
                    to="/about" 
                    className="text-gray-400 hover:text-yellow-500 transition-colors duration-300 text-sm block py-1 hover:translate-x-1 transform transition-transform"
                  >
                    About
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/privacy" 
                    className="text-gray-400 hover:text-yellow-500 transition-colors duration-300 text-sm block py-1 hover:translate-x-1 transform transition-transform"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/terms" 
                    className="text-gray-400 hover:text-yellow-500 transition-colors duration-300 text-sm block py-1 hover:translate-x-1 transform transition-transform"
                  >
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/accessibility" 
                    className="text-gray-400 hover:text-yellow-500 transition-colors duration-300 text-sm block py-1 hover:translate-x-1 transform transition-transform"
                  >
                    Accessibility
                  </Link>
                </li>
              </ul>
            </div>

            {/* Information Links - Better spacing */}
            <div className="col-span-4">
              <h3 className="text-white font-semibold mb-6 text-lg tracking-tight border-b border-gray-700 pb-2">
                Information
              </h3>
              <ul className="space-y-4">
                <li>
                  <Link 
                    to="/faq" 
                    className="text-gray-400 hover:text-yellow-500 transition-colors duration-300 text-sm block py-1 hover:translate-x-1 transform transition-transform"
                  >
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/copyright" 
                    className="text-gray-400 hover:text-yellow-500 transition-colors duration-300 text-sm block py-1 hover:translate-x-1 transform transition-transform"
                  >
                    Copyright
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/scam-alert" 
                    className="text-gray-400 hover:text-yellow-500 transition-colors duration-300 text-sm block py-1 hover:translate-x-1 transform transition-transform"
                  >
                    Scam Alert
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar - Improved alignment */}
          <div className="border-t border-gray-800 pt-8">
            <div className="flex flex-col lg:flex-row justify-between items-center space-y-4 lg:space-y-0">
              <div className="text-sm text-gray-500 order-2 lg:order-1">
                © {new Date().getFullYear()} EternalShares. All rights reserved.
              </div>
              
              {/* Trust Badges - Better visual hierarchy */}
              <div className="flex items-center gap-6 order-1 lg:order-2">
                <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-800 px-3 py-2 rounded-lg">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span>SSL Secured</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-800 px-3 py-2 rounded-lg">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>UAE Regulated</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= Mobile Footer ================= */}
      <div className="block md:hidden py-8">
        <div className="w-full px-6">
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
                  <Link to="/copyright" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                    Copyright
                  </Link>
                </li>
                <li>
                  <Link to="/scam-alert" className="hover:text-yellow-500 hover:font-semibold hover:underline transition duration-300">
                    Scam Alert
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