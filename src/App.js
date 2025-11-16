// src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import AlertProvider from "./components/AlertProvider";

// Sections (Landing Page)
import Home from "./Pages/Home";
import Vision from "./Pages/Vision";
import FundingStages from "./Pages/FundingStages";
import PlatformStats from "./Pages/PlatformStats";
import JoinMovement from "./Pages/JoinMovement";
import AdditionalSections from "./Pages/AdditionalSections.js";
import Leadership from "./Pages/Leadership";
import InactivityHandler from "./Pages/HandleInactive.jsx";

// Other Pages
import Projects from "./Pages/Projects";
import ProjectDetails from "./Pages/ProjectDetails";
import Invest from "./Pages/Invest";
import StartProject from "./Pages/StartProject";
import AdminPanel from "./Pages/AdminPanel";
import Dashboard from "./Pages/Dashboard";
import Feedback from "./Pages/Feedback";
import BehaviorReport from "./Pages/BehaviourReport";
import Login from "./Pages/Login";
import ForgotPassword from "./Pages/ForgotPassword";
import AdminLogin from "./Pages/AdminLogin";
import Signup from "./Pages/Signup";
import About from "./Pages/About";
import Terms from "./Pages/Terms";
import Privacy from "./Pages/Privacy";
import Accessibility from "./Pages/Accessibility";

// Stage Page (dynamic)
import StagePage from "./Pages/StagePage";

// ProtectedRoute
import ProtectedRoute from "./Pages/ProtectedRoute";

import FounderDashboard from "./Pages/FounderDashboard"; // Make sure this path is correct

// 🔒 REMOVED: Disable Shortcuts Component
// import DisableShortcuts from "./Pages/DisableShortcuts";

// 🔽 NEW PAGES - Direct imports from Pages folder
import FAQ from "./Pages/Faq";
import Compliance from "./Pages/Compliance";
import Copyright from "./Pages/Copyright";
import ScamAlert from "./Pages/ScamAlert";
import RiskPolicy from "./Pages/RiskPolicy";
import WhyInvest from "./Pages/WhyInvest";
import WhyFounders from "./Pages/WhyFounders";

import Support from "./Pages/Support.js";
import QuickStats from "./Pages/QuickStats.js";
import ErrorPage from "./components/ErrorPage.jsx";
import Withdrawal from "./Pages/Withdrawal.js";


function App() {
  const isLoggedIn = sessionStorage.getItem("isLoggedIn") === "true";

  return (
    <AlertProvider>
      <Router>
        {/* 🚫 REMOVED: Disable right-click + Ctrl shortcuts globally */}
        {/* <DisableShortcuts /> */}

        <div className="font-sans bg-white text-gray-800  ">
        {/* <InactivityHandler/> */}
          <Header />

          <Routes>
            {/* Landing Page (all sections together) */}
            <Route
              path="/"
              element={
                <>
                  <Home />
                  <Vision />
                  <FundingStages />
                  <PlatformStats />
                  <JoinMovement />
                  <AdditionalSections />
                  <Leadership />
                </>
              }
            />

            {/* Other Pages */}
            <Route path="/projects" element={<Projects />} />

            <Route path="/project-details/:id" element={<ProjectDetails />} />
            <Route path="/invest" element={<Invest />} />
            <Route path="/why-invest" element={<WhyInvest />} />
            <Route path="/why-founders" element={<WhyFounders />} />



            {/* ✅ Protected Routes */}
            <Route
              path="/start-project"
              element={
                <ProtectedRoute>
                  <StartProject />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
           <Route path="/withdrawal" element={<Withdrawal/>}/>

            <Route
              path="/dashboard/quick-stats"
              element={
                <ProtectedRoute>
                  <QuickStats />
                </ProtectedRoute>
              }
            />

            {/* 🔽 ADD THIS ROUTE for Founder Dashboard */}
            <Route
              path="/founderDashboard"
              element={
                <ProtectedRoute requiredRole="founder">
                  <FounderDashboard />
                </ProtectedRoute>
              }
            />



           

            <Route path="/admin-panel" element={<AdminPanel />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route path="/behavior-report" element={<BehaviorReport />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/about" element={<About />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/accessibility" element={<Accessibility />} />
            <Route path="/support" element={<Support />} />

            {/* 🔽 NEW ROUTES - Add these routes */}
            <Route path="/faq" element={<FAQ />} />
            <Route path="/compliance" element={<Compliance />} />
            <Route path="/copyright" element={<Copyright />} />
            <Route path="/scam-alert" element={<ScamAlert />} />
            <Route path="/risk-policy" element={<RiskPolicy />} />
            <Route path="*" element={<ErrorPage />} />

            {/* Stage Routes (dynamic) */}
            <Route path="/stage/:stageId" element={<StagePage />} />
          </Routes>

          {!isLoggedIn && <Footer />}

        </div>
      </Router>
    </AlertProvider>
  );
}

export default App;
