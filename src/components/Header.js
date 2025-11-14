import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [users, setUsers] = useState({
    name: "",
    email: "",
    role: "",
  });

  useEffect(() => {
    const syncAuth = () => {
      try {
        const isLogged = sessionStorage.getItem("isLoggedIn");
        const storedUser = sessionStorage.getItem("user");

        setLoggedIn(isLogged === "true");
        
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          setUsers({
            name: userData.full_name || userData.name || "",
            email: userData.email || "",
            role: userData.user_type || userData.role || "",
          });
        } else {
          setUsers({ name: "", email: "", role: "" });
        }
      } catch (err) {
        console.error("Error reading auth data:", err);
        setLoggedIn(false);
        setUsers({ name: "", email: "", role: "" });
      }
    };

    // Initial sync
    syncAuth();

    // Listen for storage events (works across tabs)
    window.addEventListener("storage", syncAuth);

    // ✅ CRITICAL FIX: Listen for custom auth event (works in same tab)
    window.addEventListener("authChange", syncAuth);

    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("authChange", syncAuth);
    };
  }, []);

  return (
    <header className="fixed top-0 left-0 w-full bg-white shadow-md z-50">
      <div className="w-full px-6 flex items-center justify-between">
        {/* Logo / Brand */}
        <Link
          to="/"
          className="flex items-center gap-2 font-bold text-gray-900"
        >
          <img
            alt="logo"
            src={logo}
            className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-20 lg:h-[74px] object-contain"
          />
          <span className="text-lg sm:text-xl md:text-2xl lg:text-3xl">
            EternalShares
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex gap-6 font-medium text-gray-700 pr-8">
          {!loggedIn && (
            <>
              <Link to="/" className="hover:text-yellow-600 transition">
                Home
              </Link>
              <Link to="/projects" className="hover:text-yellow-600 transition">
                Projects
              </Link>
            </>
          )}

          {loggedIn ? (
            users?.role === "founder" ? (
              <Link
                to="/founderDashboard"
                className="hover:text-yellow-600 transition"
              >
                Founder Dashboard
              </Link>
            ) : users?.role === "investor" ? (
              <Link
                to="/dashboard"
                className="hover:text-yellow-600 transition"
              >
                Investor Dashboard
              </Link>
            ) : (
              <Link
                to="/dashboard"
                className="hover:text-yellow-600 transition"
              >
                Dashboard
              </Link>
            )
          ) : (
            <Link to="/login" className="hover:text-yellow-600 transition">
              Login
            </Link>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-gray-700"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle menu"
        >
          ☰
        </button>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden bg-white shadow-md px-6 py-3 flex flex-col gap-4">
          {!loggedIn && (
            <>
              <Link
                to="/"
                onClick={() => setIsOpen(false)}
                className="hover:text-yellow-600"
              >
                Home
              </Link>
              <Link
                to="/projects"
                onClick={() => setIsOpen(false)}
                className="hover:text-yellow-600"
              >
                Projects
              </Link>
            </>
          )}
          {loggedIn ? (
            users?.role === "founder" ? (
              <Link
                to="/founderDashboard"
                onClick={() => setIsOpen(false)}
                className="hover:text-yellow-600"
              >
                Founder Dashboard
              </Link>
            ) : (
              <Link
                to="/dashboard"
                onClick={() => setIsOpen(false)}
                className="hover:text-yellow-600"
              >
                Dashboard
              </Link>
            )
          ) : (
            <Link
              to="/login"
              onClick={() => setIsOpen(false)}
              className="hover:text-yellow-600"
            >
              Login
            </Link>
          )}
        </div>
      )}
    </header>
  );
}

export default Header;