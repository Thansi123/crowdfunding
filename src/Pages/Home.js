import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Rocket, 
  TrendingUp, 
  Users, 
  Shield, 
  Star, 
  ArrowRight,
  Target,
  DollarSign,
  Zap,
  Crown,
  Sparkles,
  Gem,
  Trophy,
  Coins,
  Lightbulb,
  BarChart3,
  Building,
  Globe,
  Award,
  Clock
} from "lucide-react";

function Home() {
  const navigate = useNavigate();
  const [isHoveredFounder, setIsHoveredFounder] = useState(false);
  const [isHoveredInvestor, setIsHoveredInvestor] = useState(false);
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

  const floatingElements = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    delay: Math.random() * 5,
    duration: 4 + Math.random() * 6,
    size: Math.random() * 4 + 1
  }));

  const stats = [
   
   
  ];

  const founderFeatures = [
    { icon: BarChart3, text: "Strategic Equity Partnerships", desc: "Smart equity sharing with zero personal risk" },
    { icon: Globe, text: "Global Reach", desc: "Expand your startup to international markets" },
    { icon: Building, text: "Legal Framework", desc: "Complete legal and compliance support" },
    { icon: Rocket, text: "Growth Mentorship", desc: "Guidance from industry leaders and experts" },
    { icon: Shield, text: "Verified Investor Network", desc: "Access to 10,000+ pre-vetted investors" },
    { icon: Award, text: "Premium Recognition", desc: "Get featured in our elite portfolio" }
  ];

  const investorFeatures = [
    { icon: DollarSign, text: "Start from 100 AED", desc: "Low entry point for everyone" },
    { icon: Shield, text: "Vetted Projects", desc: "Thoroughly verified investment opportunities" },
    { icon: Zap, text: "Instant Withdrawals", desc: "Quick and hassle-free fund access" },
    { icon: TrendingUp, text: "Up to 90% Returns", desc: "Industry-leading profit sharing" },
    { icon: BarChart3, text: "Real-time Analytics", desc: "Live tracking of your portfolio" },
    { icon: Globe, text: "Diversified Portfolio", desc: "Spread investments across sectors" }
  ];

  return (
    <div className="relative min-h-screen bg-white overflow-hidden">
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-amber-50/30 to-yellow-50/30" />
      
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        {/* Floating Gold Particles */}
        {floatingElements.map((element) => (
          <motion.div
            key={element.id}
            className="absolute bg-gradient-to-r from-amber-400 to-yellow-400 rounded-full"
            style={{
              left: `${element.x}%`,
              top: `${element.y}%`,
              width: `${element.size}px`,
              height: `${element.size}px`,
            }}
            animate={{
              y: [0, -40, 0],
              opacity: [0, 0.3, 0],
              scale: [1, 1.8, 1],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: element.duration,
              repeat: Infinity,
              delay: element.delay,
            }}
          />
        ))}

        {/* Animated Gold Orbs */}
        <motion.div
          className="absolute top-1/4 left-1/4 w-80 h-80 bg-gradient-to-r from-amber-200/20 to-yellow-200/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.4, 1],
            opacity: [0.05, 0.1, 0.05],
          }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-gradient-to-r from-yellow-200/15 to-amber-200/10 rounded-full blur-3xl"
          animate={{
            scale: [1.3, 1, 1.3],
            opacity: [0.08, 0.05, 0.08],
          }}
          transition={{ duration: 10, repeat: Infinity }}
        />
      </div>

      {/* Mouse Follow Effect */}
      <div
        className="pointer-events-none fixed inset-0 z-30 transition-opacity duration-300"
        style={{
          background: `radial-gradient(800px at ${mousePosition.x}px ${mousePosition.y}px, rgba(245, 158, 11, 0.08), transparent 80%)`,
        }}
      />

      <section className="relative flex flex-col items-center justify-center text-center px-6 sm:pt-20 pt-16 md:pt-24 lg:pt-28 pb-16 min-h-screen">
        {/* Header Section */}
        <motion.div
          className="relative z-20 max-w-4xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Luxury Badge */}
          <motion.div
            className="inline-flex items-center gap-3 bg-gradient-to-r from-amber-600 to-yellow-600 text-white px-6 py-3 rounded-full mb-8 shadow-2xl shadow-amber-500/40 border border-amber-300"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
          >
            <Gem className="w-5 h-5" />
            <span className="font-bold text-xs tracking-wider">ELITE CROWDFUNDING PLATFORM</span>
            <Sparkles className="w-4 h-4" />
          </motion.div>

          {/* Main Heading - Fixed size and alignment */}
          <motion.div
            className="mb-6"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-snug">
              <span className="bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-700 bg-clip-text text-transparent">
                Crowdfunding
              </span>
              <span className="text-gray-900 mx-2"> </span>
              <span className="bg-gradient-to-r from-amber-700 to-yellow-700 bg-clip-text text-transparent">
                EternalShares
              </span>
            </h1>
          </motion.div>

          <motion.p
            className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mb-12 leading-relaxed font-light"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
          >
            Where <span className="text-amber-600 font-semibold">Visionary Founders</span> meet{" "}
            <span className="text-amber-600 font-semibold">Strategic Investors</span>. 
            Building tomorrow's unicorns, today.
          </motion.p>

          {/* Stats Grid */}
          <motion.div
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-16 max-w-4xl mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
          >
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                className="text-center group"
                whileHover={{ y: -4, scale: 1.02 }}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + index * 0.1 }}
              >
                <div className="bg-white backdrop-blur-xl rounded-2xl p-4 border border-amber-200 group-hover:border-amber-300 transition-all duration-500 shadow-xl shadow-amber-500/10">
                  <stat.icon className={`w-8 h-8 mx-auto mb-3 ${stat.color}`} />
                  <div className="text-xl font-bold text-amber-600 mb-1">{stat.number}</div>
                  <div className="text-gray-600 font-medium text-xs">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Luxury Cards Section */}
        <motion.div
          className="grid grid-cols-1 xl:grid-cols-2 gap-6 max-w-6xl w-full relative z-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
        >
          {/* For Founders Card */}
          <motion.div
            className="relative group"
            onHoverStart={() => setIsHoveredFounder(true)}
            onHoverEnd={() => setIsHoveredFounder(false)}
            whileHover={{ y: -5 }}
          >
            {/* Animated Background Glow */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-amber-200/40 to-yellow-200/30 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-700 opacity-70"
              animate={{
                background: [
                  "linear-gradient(45deg, rgba(245,158,11,0.2), rgba(234,179,8,0.1))",
                  "linear-gradient(135deg, rgba(245,158,11,0.3), rgba(234,179,8,0.2))",
                  "linear-gradient(225deg, rgba(245,158,11,0.2), rgba(234,179,8,0.1))",
                ]
              }}
              transition={{ duration: 4, repeat: Infinity, repeatType: "reverse" }}
            />
            
            {/* Main Card */}
            <div className="relative bg-white backdrop-blur-2xl rounded-3xl p-6 border border-amber-200 group-hover:border-amber-300 transition-all duration-500 h-full overflow-hidden shadow-2xl shadow-amber-500/20">
              
              <div className="relative z-10 h-full flex flex-col">
                {/* Card Header */}
                <motion.div 
                  className="flex items-center gap-4 mb-6"
                  whileHover={{ scale: 1.01 }}
                >
                  <div className="p-3 bg-gradient-to-br from-amber-600 to-yellow-600 rounded-xl shadow-xl shadow-amber-500/30">
                    <Lightbulb className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-left flex-1">
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-amber-600 to-yellow-600 bg-clip-text text-transparent">
                      For Founders
                    </h2>
                    <p className="text-gray-600 font-semibold text-base mt-1">Launch Your Vision</p>
                    <div className="flex items-center gap-3 mt-2">
                      <Target className="w-4 h-4 text-amber-500" />
                      <span className="text-gray-500 text-xs">10,000+ Successful Launches</span>
                    </div>
                  </div>
                </motion.div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6 flex-1">
                  {founderFeatures.map((feature, index) => (
                    <motion.div
                      key={feature.text}
                      className="bg-amber-50 backdrop-blur-lg rounded-xl p-3 border border-amber-200 hover:border-amber-300 transition-all duration-300 group/feature"
                      whileHover={{ scale: 1.02, y: -2 }}
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1 + index * 0.1 }}
                    >
                      <div className="flex items-start gap-2">
                        <div className="p-1.5 bg-amber-100 rounded-lg">
                          <feature.icon className="w-4 h-4 text-amber-600" />
                        </div>
                        <div className="text-left">
                          <h4 className="text-gray-800 font-semibold text-xs mb-1">{feature.text}</h4>
                          <p className="text-gray-600 text-xs leading-tight">{feature.desc}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col lg:flex-row gap-3 mt-auto">
                  <Link
                    to="/why-founders"
                    className="flex-1 bg-amber-50 hover:bg-amber-100 text-amber-700 px-4 py-3 rounded-lg font-bold transition-all duration-300 border border-amber-200 hover:border-amber-300 flex items-center justify-center gap-2 group/btn backdrop-blur-lg text-sm"
                  >
                   Why Founders
                    <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Link>
                  <motion.button
                    onClick={handleClick}
                    className="flex-1 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-white px-4 py-3 rounded-lg font-bold shadow-xl shadow-amber-500/30 hover:shadow-amber-500/50 transition-all duration-300 flex items-center justify-center gap-2 text-sm"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <Zap className="w-4 h-4" />
                    Launch Project
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* For Investors Card */}
          <motion.div
            className="relative group"
            onHoverStart={() => setIsHoveredInvestor(true)}
            onHoverEnd={() => setIsHoveredInvestor(false)}
            whileHover={{ y: -5 }}
          >
            {/* Animated Background Glow */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-yellow-200/40 to-amber-200/30 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-700 opacity-70"
              animate={{
                background: [
                  "linear-gradient(45deg, rgba(234,179,8,0.2), rgba(245,158,11,0.1))",
                  "linear-gradient(135deg, rgba(234,179,8,0.3), rgba(245,158,11,0.2))",
                  "linear-gradient(225deg, rgba(234,179,8,0.2), rgba(245,158,11,0.1))",
                ]
              }}
              transition={{ duration: 4, repeat: Infinity, repeatType: "reverse" }}
            />
            
            {/* Main Card */}
            <div className="relative bg-white backdrop-blur-2xl rounded-3xl p-6 border border-yellow-200 group-hover:border-yellow-300 transition-all duration-500 h-full overflow-hidden shadow-2xl shadow-yellow-500/20">
              
              <div className="relative z-10 h-full flex flex-col">
                {/* Card Header */}
                <motion.div 
                  className="flex items-center gap-4 mb-6"
                  whileHover={{ scale: 1.01 }}
                >
                  <div className="p-3 bg-gradient-to-br from-yellow-600 to-amber-600 rounded-xl shadow-xl shadow-yellow-500/30">
                    <Coins className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-left flex-1">
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-yellow-600 to-amber-600 bg-clip-text text-transparent">
                      For Investors
                    </h2>
                    <p className="text-gray-600 font-semibold text-base mt-1">Wealth Creation</p>
                    <div className="flex items-center gap-3 mt-2">
                      <DollarSign className="w-4 h-4 text-yellow-500" />
                      <span className="text-gray-500 text-xs">50% Average Annual Returns</span>
                    </div>
                  </div>
                </motion.div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6 flex-1">
                  {investorFeatures.map((feature, index) => (
                    <motion.div
                      key={feature.text}
                      className="bg-yellow-50 backdrop-blur-lg rounded-xl p-3 border border-yellow-200 hover:border-yellow-300 transition-all duration-300 group/feature"
                      whileHover={{ scale: 1.02, y: -2 }}
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.2 + index * 0.1 }}
                    >
                      <div className="flex items-start gap-2">
                        <div className="p-1.5 bg-yellow-100 rounded-lg">
                          <feature.icon className="w-4 h-4 text-yellow-600" />
                        </div>
                        <div className="text-left">
                          <h4 className="text-gray-800 font-semibold text-xs mb-1">{feature.text}</h4>
                          <p className="text-gray-600 text-xs leading-tight">{feature.desc}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col lg:flex-row gap-3 mt-auto">
                  <Link
                    to="/why-invest"
                    className="flex-1 bg-yellow-50 hover:bg-yellow-100 text-yellow-700 px-4 py-3 rounded-lg font-bold transition-all duration-300 border border-yellow-200 hover:border-yellow-300 flex items-center justify-center gap-2 group/btn backdrop-blur-lg text-sm"
                  >
                    Why Investors
                    <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Link>
                  <motion.button
                    onClick={handleInvest}
                    className="flex-1 bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-500 hover:to-amber-500 text-white px-4 py-3 rounded-lg font-bold shadow-xl shadow-yellow-500/30 hover:shadow-yellow-500/50 transition-all duration-300 flex items-center justify-center gap-2 text-sm"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <TrendingUp className="w-4 h-4" />
                    Invest Now
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
}

export default Home;