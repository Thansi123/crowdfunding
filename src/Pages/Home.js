import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Rocket, 
  TrendingUp, 
  Users, 
  Shield, 
  ArrowRight,
  Target,
  Zap,
  Sparkles,
  Gem,
  Trophy,
  Coins,
  Lightbulb,
  BarChart3,
  Building,
  Globe,
  Award,
  Clock,
  CheckCircle,
  Heart,
  Scale,
  Star
} from "lucide-react";
import AedIcon from "../components/AedIcon";

function Home() {
  const navigate = useNavigate();
  const [isHoveredFounder, setIsHoveredFounder] = useState(false);
  const [isHoveredInvestor, setIsHoveredInvestor] = useState(false);
  const [isClickedFounder, setIsClickedFounder] = useState(false);
  const [isClickedInvestor, setIsClickedInvestor] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const handleClick = () => {
    try {
      const storedUser = sessionStorage.getItem("user");
      const user = storedUser ? JSON.parse(storedUser) : null;

      if (!user) {
        navigate("/login");
      } else if (user.role === "investor") {
        navigate("/projects");
      } else if (user.role === "founder") {
        navigate("/founderDashboard");
      } else {
        navigate("/login");
      }
    } catch (err) {
      console.error("Error reading user from localStorage:", err);
      navigate("/login");
    }
  };

  const handleInvest = () => {
    try {
      const storedUser = sessionStorage.getItem("user");
      const user = storedUser ? JSON.parse(storedUser) : null;

      if (!user) {
        navigate("/login");
      } else if (user.role === "investor") {
        navigate("/projects");
      } else if (user.role === "founder") {
        navigate("/login");
      } else {
        navigate("/login");
      }
    } catch (err) {
      console.error("Error reading user from localStorage:", err);
      navigate("/login");
    }
  };

  const handleCardClick = (cardType) => {
    if (cardType === 'founder') {
      setIsClickedFounder(true);
      setTimeout(() => setIsClickedFounder(false), 600);
    } else {
      setIsClickedInvestor(true);
      setTimeout(() => setIsClickedInvestor(false), 600);
    }
  };

  // Background hovering elements
  const backgroundHovers = Array.from({ length: 4 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 200 + 100,
    duration: 15 + Math.random() * 20,
    delay: Math.random() * 5
  }));

  // Subtle golden sparkles
  const goldenSparkles = Array.from({ length: 6 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 3 + Math.random() * 2,
    size: Math.random() * 3 + 1
  }));

  const founderFeatures = [
    { icon: Scale, text: "Halal Equity Partnerships", desc: "Sharia-compliance profit sharing with zero personal risk" },
    { icon: Building, text: "Islamic Legal Framework", desc: "Complete Sharia-compliance legal and compliance support" },
    { icon: Users, text: "Verified  Investors", desc: "Join an exclusive network of pre-screened Halal investors" },
    { icon: Globe, text: "Global Halal Reach", desc: "Expand your startup to international Muslim markets" },
    { icon: Rocket, text: "Islamic Mentorship", desc: "Guidance from Sharia-compliance industry leaders" },
    { icon: Star, text: "Halal Recognition", desc: "Get featured in our certified Halal portfolio" }
  ];

  const investorFeatures = [
    { icon: AedIcon, text: "Start from 100 AED", desc: "Halal investment entry point for everyone" },
    { icon: Zap, text: "Instant Halal Withdrawals", desc: "Quick and Sharia-compliance fund access" },
    { icon: BarChart3, text: "Real-time Halal Analytics", desc: "Live tracking of your Islamic portfolio" },
    { icon: Shield, text: "Sharia-Vetted Projects", desc: "Thoroughly verified Halal investment opportunities" },
    { icon: Heart, text: "Ethical Profit Sharing", desc: "Halal revenue sharing based on actual business performance" },
    { icon: Globe, text: "Diversified Halal Portfolio", desc: "Spread investments across Sharia-compliance sectors" }
  ];

  return (
    <div className="relative min-h-screen bg-white overflow-hidden">
      {/* Background Hovering Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Large Floating Golden Orbs */}
        {backgroundHovers.map((orb) => (
          <motion.div
            key={orb.id}
            className="absolute rounded-full bg-gradient-to-br from-yellow-50/30 to-yellow-100/20"
            style={{
              left: `${orb.x}%`,
              top: `${orb.y}%`,
              width: orb.size,
              height: orb.size,
              filter: 'blur(40px)'
            }}
            animate={{
              x: [0, Math.random() * 100 - 50, 0],
              y: [0, Math.random() * 100 - 50, 0],
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.2, 0.1],
            }}
            transition={{
              duration: orb.duration,
              repeat: Infinity,
              delay: orb.delay,
              ease: "easeInOut"
            }}
          />
        ))}

        {/* Subtle Moving Gradient Background */}
        <motion.div
          className="absolute inset-0 opacity-10"
          animate={{
            background: [
              "radial-gradient(circle at 20% 20%, rgba(245, 158, 11, 0.03) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(245, 158, 11, 0.02) 0%, transparent 50%)",
              "radial-gradient(circle at 40% 40%, rgba(245, 158, 11, 0.02) 0%, transparent 50%), radial-gradient(circle at 60% 60%, rgba(245, 158, 11, 0.03) 0%, transparent 50%)",
              "radial-gradient(circle at 20% 20%, rgba(245, 158, 11, 0.03) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(245, 158, 11, 0.02) 0%, transparent 50%)",
            ]
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: "reverse"
          }}
        />

        {/* Golden gradient accents */}
        <motion.div
          className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-yellow-50/40 to-transparent rounded-full"
          animate={{
            opacity: [0.3, 0.5, 0.3],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
          }}
        />
        <motion.div
          className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-yellow-50/30 to-transparent rounded-full"
          animate={{
            opacity: [0.2, 0.4, 0.2],
            scale: [1.1, 1, 1.1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
          }}
        />
        
        {/* Subtle Golden Sparkles */}
        {goldenSparkles.map((sparkle) => (
          <motion.div
            key={sparkle.id}
            className="absolute bg-gradient-to-br from-yellow-300/40 to-yellow-400/30 rounded-full"
            style={{
              left: `${sparkle.x}%`,
              top: `${sparkle.y}%`,
              width: `${sparkle.size}px`,
              height: `${sparkle.size}px`,
            }}
            animate={{
              y: [0, -10, 0],
              opacity: [0.2, 0.4, 0.2],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: sparkle.duration,
              repeat: Infinity,
              delay: sparkle.delay,
            }}
          />
        ))}

        {/* Very Subtle Moving Lines */}
        <motion.div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `
              linear-gradient(90deg, transparent 50%, rgba(245, 158, 11, 0.1) 50%),
              linear-gradient(transparent 50%, rgba(245, 158, 11, 0.1) 50%)
            `,
            backgroundSize: '100px 100px',
          }}
          animate={{
            backgroundPosition: ['0px 0px', '100px 100px'],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
        />
      </div>

      {/* Interactive Background on Hover */}
      <motion.div
        className="absolute inset-0 z-0"
        animate={{
          background: [
            "radial-gradient(circle at 30% 30%, rgba(245, 158, 11, 0.02) 0%, transparent 50%)",
            "radial-gradient(circle at 70% 70%, rgba(245, 158, 11, 0.01) 0%, transparent 50%)",
            "radial-gradient(circle at 30% 30%, rgba(245, 158, 11, 0.02) 0%, transparent 50%)",
          ]
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
        }}
      />

      {/* Very Light Golden Mouse Follow */}
      <div
        className="pointer-events-none fixed inset-0 z-30 transition-opacity duration-500"
        style={{
          background: `radial-gradient(300px at ${mousePosition.x}px ${mousePosition.y}px, rgba(245, 158, 11, 0.03), transparent 70%)`,
        }}
      />

      {/* Add safe area for mobile */}
      <div className="safe-area-top"></div>

      <section className="relative flex flex-col items-center justify-center px-6 pt-40 sm:pt-24 md:pt-28 lg:pt-32 pb-12 min-h-screen">
        
        {/* Header Section */}
        <motion.div
          className="relative z-20 max-w-4xl mx-auto text-center w-full"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Golden Badge with Proper Mobile Spacing - Moved further down */}
          <motion.div
            className="inline-flex items-center gap-2 bg-gradient-to-r from-gray-900 to-yellow-600 text-white px-4 sm:px-6 py-3 rounded-full mb-12 sm:mb-16 lg:mb-20 mt-8 sm:mt-0 shadow-lg border border-yellow-500/40 relative overflow-hidden"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            whileHover={{
              scale: 1.02,
              boxShadow: "0 8px 25px rgba(245, 158, 11, 0.15)"
            }}
          >
            {/* Subtle golden shine effect on hover */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-200/20 to-transparent"
              initial={{ x: "-100%" }}
              whileHover={{ x: "100%" }}
              transition={{ duration: 0.8 }}
            />
            <Gem className="w-4 h-4 sm:w-5 sm:h-5 relative z-10" />
            <span className="font-bold text-xs sm:text-sm tracking-wider relative z-10 whitespace-nowrap">
              100% HALAL CROWDFUNDING PLATFORM
            </span>
            <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 relative z-10" />
          </motion.div>

          {/* Main Heading */}
          <motion.div
            className="mb-6 px-4"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
              <span className="bg-gradient-to-r from-gray-900 via-gray-800 to-yellow-600 bg-clip-text text-transparent">
                Connect Capital with
              </span>
              <span className="text-gray-900 mx-2"> </span>
              <span className="bg-gradient-to-r from-yellow-600 to-gray-900 bg-clip-text text-transparent">
                Innovation
              </span>
            </h1>
          </motion.div>

          <motion.p
            className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto mb-8 leading-relaxed px-4"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
          >
            Where <span className="text-yellow-600 font-semibold">Visionary Founders</span> meet{" "}
            <span className="text-gray-900 font-semibold">Strategic Investors</span>. 
            Building tomorrow's unicorns, today.
          </motion.p>

          {/* Golden Divider */}
          <div className="w-32 h-1 bg-gradient-to-r from-yellow-600 to-gray-900 rounded-full mx-auto mb-12" />

        </motion.div>

        {/* Cards with Improved Readability */}
        <motion.div
          className="grid grid-cols-1 xl:grid-cols-2 gap-8 max-w-7xl w-full relative z-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
        >
          
          {/* For Founders Card */}
          <motion.div
            className="relative group cursor-pointer"
            onHoverStart={() => setIsHoveredFounder(true)}
            onHoverEnd={() => setIsHoveredFounder(false)}
            whileHover={{ y: -4 }}
            onClick={() => handleCardClick('founder')}
            whileTap={{ scale: 0.98 }}
          >
            {/* Click Ripple Effect */}
            <motion.div
              className="absolute inset-0 rounded-3xl bg-gradient-to-r from-yellow-400/20 to-yellow-600/20 opacity-0 pointer-events-none"
              animate={{
                opacity: isClickedFounder ? [0, 0.3, 0] : 0,
                scale: isClickedFounder ? [0.8, 1.1, 1.2] : 1,
              }}
              transition={{
                duration: 0.6,
                ease: "easeOut"
              }}
            />

            {/* Golden Sparkle Overlay on Hover */}
            <motion.div
              className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
              animate={{
                background: isHoveredFounder ? [
                  "radial-gradient(circle at 20% 80%, rgba(245, 158, 11, 0.02), transparent 50%)",
                  "radial-gradient(circle at 80% 20%, rgba(245, 158, 11, 0.03), transparent 50%)",
                  "radial-gradient(circle at 20% 80%, rgba(245, 158, 11, 0.02), transparent 50%)"
                ] : "transparent",
              }}
              transition={{ duration: 3, repeat: isHoveredFounder ? Infinity : 0 }}
            />
            
            {/* Click Pulse Border */}
            <motion.div
              className="absolute inset-0 rounded-3xl border-4 border-yellow-400/30 opacity-0 pointer-events-none"
              animate={{
                opacity: isClickedFounder ? [0, 0.8, 0] : 0,
                scale: isClickedFounder ? [1, 1.02, 1.05] : 1,
              }}
              transition={{
                duration: 0.5,
                ease: "easeOut"
              }}
            />
            
            {/* Main Card */}
            <div className="relative bg-white rounded-3xl p-8 border border-gray-200 group-hover:border-yellow-200 transition-all duration-300 h-full overflow-hidden shadow-lg hover:shadow-xl">
              
              <div className="relative z-10 h-full flex flex-col">
                {/* Card Header */}
                <motion.div 
                  className="flex items-center gap-6 mb-8"
                  whileHover={{ scale: 1.01 }}
                >
                  <motion.div 
                    className="p-4 bg-gradient-to-br from-gray-900 to-yellow-600 rounded-2xl shadow-lg relative overflow-hidden"
                    whileHover={{
                      scale: 1.05,
                      boxShadow: "0 8px 25px rgba(245, 158, 11, 0.2)"
                    }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {/* Subtle golden shine */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-200/30 to-transparent"
                      initial={{ x: "-100%" }}
                      whileHover={{ x: "100%" }}
                      transition={{ duration: 0.6 }}
                    />
                    <Lightbulb className="w-10 h-10 text-white relative z-10" />
                  </motion.div>
                  <div className="text-left flex-1">
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-yellow-600 bg-clip-text text-transparent mb-2">
                      For Founders
                    </h2>
                    <p className="text-gray-600 font-semibold text-xl">Launch Your Vision</p>
                    <div className="flex items-center gap-3 mt-3">
                     
                    </div>
                  </div>
                </motion.div>

                {/* Golden Divider */}
                <div className="w-full h-0.5 bg-gradient-to-r from-yellow-100 to-gray-100 mb-6" />

                {/* Features with Improved Readability */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 flex-1">
                  {founderFeatures.map((feature, index) => (
                    <motion.div
                      key={feature.text}
                      className="bg-gray-50 rounded-xl p-4 border border-gray-100 hover:border-yellow-200 transition-all duration-300 group/feature relative"
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1 + index * 0.1 }}
                    >
                      {/* Subtle golden background on hover */}
                      <motion.div
                        className="absolute inset-0 bg-yellow-50 rounded-xl opacity-0 group-hover/feature:opacity-100 transition-opacity duration-300"
                      />
                      <div className="flex items-start gap-4 relative z-10">
                        <motion.div 
                          className="p-3 bg-yellow-100 rounded-lg"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <feature.icon className="w-6 h-6 text-yellow-600" />
                        </motion.div>
                        <div className="text-left flex-1">
                          <h4 className="text-gray-800 font-semibold text-lg mb-2 leading-tight">{feature.text}</h4>
                          <p className="text-gray-600 text-base leading-relaxed">{feature.desc}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col lg:flex-row gap-4 mt-auto">
                  <Link
                    to="/why-founders"
                    className="flex-1 bg-gray-50 hover:bg-yellow-50 text-gray-700 px-6 py-4 rounded-xl font-semibold transition-all duration-300 border border-gray-200 hover:border-yellow-200 flex items-center justify-center gap-3 group/btn text-lg relative overflow-hidden"
                  >
                    {/* Golden shine on hover */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-100/40 to-transparent"
                      initial={{ x: "-100%" }}
                      whileHover={{ x: "100%" }}
                      transition={{ duration: 0.6 }}
                    />
                    <span className="relative z-10">Why Founders</span>
                    <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform relative z-10" />
                  </Link>
                  <motion.button
                    onClick={handleClick}
                    className="flex-1 bg-gradient-to-r from-gray-900 to-yellow-600 hover:from-gray-800 hover:to-yellow-500 text-white px-6 py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-3 text-lg relative overflow-hidden"
                    whileHover={{ scale: 1.03, y: -1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {/* Golden sparkle effect */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-200/20 to-transparent"
                      initial={{ x: "-100%" }}
                      whileHover={{ x: "100%" }}
                      transition={{ duration: 0.8 }}
                    />
                    <Zap className="w-5 h-5 relative z-10" />
                    <span className="relative z-10">Launch Project</span>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* For Investors Card */}
          <motion.div
            className="relative group cursor-pointer"
            onHoverStart={() => setIsHoveredInvestor(true)}
            onHoverEnd={() => setIsHoveredInvestor(false)}
            whileHover={{ y: -4 }}
            onClick={() => handleCardClick('investor')}
            whileTap={{ scale: 0.98 }}
          >
            {/* Click Ripple Effect */}
            <motion.div
              className="absolute inset-0 rounded-3xl bg-gradient-to-r from-yellow-400/20 to-yellow-600/20 opacity-0 pointer-events-none"
              animate={{
                opacity: isClickedInvestor ? [0, 0.3, 0] : 0,
                scale: isClickedInvestor ? [0.8, 1.1, 1.2] : 1,
              }}
              transition={{
                duration: 0.6,
                ease: "easeOut"
              }}
            />

            {/* Golden Sparkle Overlay on Hover */}
            <motion.div
              className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
              animate={{
                background: isHoveredInvestor ? [
                  "radial-gradient(circle at 20% 80%, rgba(245, 158, 11, 0.02), transparent 50%)",
                  "radial-gradient(circle at 80% 20%, rgba(245, 158, 11, 0.03), transparent 50%)",
                  "radial-gradient(circle at 20% 80%, rgba(245, 158, 11, 0.02), transparent 50%)"
                ] : "transparent",
              }}
              transition={{ duration: 3, repeat: isHoveredInvestor ? Infinity : 0 }}
            />

            {/* Click Pulse Border */}
            <motion.div
              className="absolute inset-0 rounded-3xl border-4 border-yellow-400/30 opacity-0 pointer-events-none"
              animate={{
                opacity: isClickedInvestor ? [0, 0.8, 0] : 0,
                scale: isClickedInvestor ? [1, 1.02, 1.05] : 1,
              }}
              transition={{
                duration: 0.5,
                ease: "easeOut"
              }}
            />
            
            {/* Main Card */}
            <div className="relative bg-white rounded-3xl p-8 border border-gray-200 group-hover:border-gray-300 transition-all duration-300 h-full overflow-hidden shadow-lg hover:shadow-xl">
              
              <div className="relative z-10 h-full flex flex-col">
                {/* Card Header */}
                <motion.div 
                  className="flex items-center gap-6 mb-8"
                  whileHover={{ scale: 1.01 }}
                >
                  <motion.div 
                    className="p-4 bg-gradient-to-br from-yellow-600 to-gray-900 rounded-2xl shadow-lg relative overflow-hidden"
                    whileHover={{
                      scale: 1.05,
                      boxShadow: "0 8px 25px rgba(245, 158, 11, 0.15)"
                    }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-200/20 to-transparent"
                      initial={{ x: "-100%" }}
                      whileHover={{ x: "100%" }}
                      transition={{ duration: 0.6 }}
                    />
                    <Coins className="w-10 h-10 text-white relative z-10" />
                  </motion.div>
                  <div className="text-left flex-1">
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-yellow-600 to-gray-900 bg-clip-text text-transparent mb-2">
                      For Investors
                    </h2>
                    <p className="text-gray-600 font-semibold text-xl">Halal Wealth Creation</p>
                    <div className="flex items-center gap-3 mt-3">
                      
                    </div>
                  </div>
                </motion.div>

                {/* Divider */}
                <div className="w-full h-0.5 bg-gradient-to-r from-gray-100 to-yellow-100 mb-6" />

                {/* Features Grid with Better Readability */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 flex-1">
                  {investorFeatures.map((feature, index) => (
                    <motion.div
                      key={feature.text}
                      className="bg-gray-50 rounded-xl p-4 border border-gray-100 hover:border-yellow-200 transition-all duration-300 group/feature relative"
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.2 + index * 0.1 }}
                    >
                      <motion.div
                        className="absolute inset-0 bg-yellow-50 rounded-xl opacity-0 group-hover/feature:opacity-100 transition-opacity duration-300"
                      />
                      <div className="flex items-start gap-4 relative z-10">
                        <motion.div 
                          className="p-3 bg-gray-100 rounded-lg group-hover/feature:bg-yellow-100 transition-colors duration-300"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <feature.icon className="w-6 h-6 text-gray-600 group-hover/feature:text-yellow-600 transition-colors duration-300" />
                        </motion.div>
                        <div className="text-left flex-1">
                          <h4 className="text-gray-800 font-semibold text-lg mb-2 leading-tight">
                            {feature.text.includes("100 AED") ? (
                              <>
                                Start from <span className="inline-flex items-center"><AedIcon /> 100</span>
                              </>
                            ) : (
                              feature.text
                            )}
                          </h4>
                          <p className="text-gray-600 text-base leading-relaxed">{feature.desc}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col lg:flex-row gap-4 mt-auto">
                  <Link
                    to="/why-invest"
                    className="flex-1 bg-gray-50 hover:bg-yellow-50 text-gray-700 px-6 py-4 rounded-xl font-semibold transition-all duration-300 border border-gray-200 hover:border-yellow-200 flex items-center justify-center gap-3 group/btn text-lg relative overflow-hidden"
                  >
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-100/40 to-transparent"
                      initial={{ x: "-100%" }}
                      whileHover={{ x: "100%" }}
                      transition={{ duration: 0.6 }}
                    />
                    <span className="relative z-10">Why Investors</span>
                    <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform relative z-10" />
                  </Link>
                  <motion.button
                    onClick={handleInvest}
                    className="flex-1 bg-gradient-to-r from-yellow-600 to-gray-900 hover:from-yellow-500 hover:to-gray-800 text-white px-6 py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-3 text-lg relative overflow-hidden"
                    whileHover={{ scale: 1.03, y: -1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-200/20 to-transparent"
                      initial={{ x: "-100%" }}
                      whileHover={{ x: "100%" }}
                      transition={{ duration: 0.8 }}
                    />
                    <TrendingUp className="w-5 h-5 relative z-10" />
                    <span className="relative z-10">Invest Halal</span>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Halal Trust Badge */}
        <motion.div
          className="relative z-20 mt-12 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5 }}
        >
          <motion.div
            className="inline-flex items-center gap-4 bg-white px-8 py-4 rounded-full border border-yellow-200 shadow-lg"
            whileHover={{ 
              boxShadow: "0 8px 25px rgba(245, 158, 11, 0.1)",
              borderColor: "rgba(245, 158, 11, 0.3)"
            }}
          >
            <motion.div
              animate={{ rotate: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 5 }}
            >
              <Scale className="w-6 h-6 text-yellow-500" />
            </motion.div>
            <span className="text-gray-700 text-lg font-semibold">
              100% Sharia-Compliance • The Trusted Platform for Halal Investors & Founders
            </span>
            <motion.div
              animate={{ rotate: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 5, delay: 1 }}
            >
              <Scale className="w-6 h-6 text-yellow-500" />
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* Add CSS for safe areas */}
      <style jsx>{`
        .safe-area-top {
          height: env(safe-area-inset-top, 0px);
          background: transparent;
        }
        @media (max-width: 640px) {
          .safe-area-top {
            height: 2rem;
          }
        }
      `}</style>
    </div>
  );
}

export default Home;