import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

function OurVision() {
  const [activeVision, setActiveVision] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const visionData = {
    main: {
      title: "Empowering Founders & Investors",
      description: "EternalShares creates a transparent ecosystem where founders and investors partner through percentage-based profit sharing. We eliminate traditional banking interest models with a 100% Halal approach that ensures ethical growth for all stakeholders.",
      image: "https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80"
    },
    points: [
      {
        icon: "🤝",
        title: "Transparent Partnerships",
        description: "Percentage-based profit sharing instead of fixed interest rates",
        color: "from-yellow-600 to-gray-900"
      },
      {
        icon: "📈",
        title: "Growth Multiplier",
        description: "AED 100 investments can transform into substantial monthly income",
        color: "from-gray-900 to-yellow-600"
      },
      {
        icon: "🕌",
        title: "100% Halal",
        description: "Fully Sharia-compliant with zero interest-based transactions",
        color: "from-yellow-600 to-gray-900"
      },
      {
        icon: "🛡️",
        title: "Zero Failure",
        description: "Guaranteed success through close monitoring and support",
        color: "from-gray-900 to-yellow-600"
      },
      {
        icon: "🚀",
        title: "Full Support",
        description: "Office space, incubation, research, and mentorship",
        color: "from-yellow-600 to-gray-900"
      },
      {
        icon: "💎",
        title: "Vetted Quality",
        description: "Only viable companies solving real market problems",
        color: "from-gray-900 to-yellow-600"
      }
    ]
  };

  const stats = [
    { number: "100%", label: "Halal", sublabel: "Profit Sharing" },
    { number: "$0", label: "Zero", sublabel: "Upfront Fees" },
    { number: "0%", label: "No", sublabel: "Failure Rate" },
    { number: "24/7", label: "Round", sublabel: "Clock Support" }
  ];

  // Auto-play for vision points
  useEffect(() => {
    if (isAutoPlaying) {
      const interval = setInterval(() => {
        setActiveVision((prev) => (prev + 1) % visionData.points.length);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isAutoPlaying, visionData.points.length]);

  const nextVision = () => {
    setActiveVision((prev) => (prev + 1) % visionData.points.length);
    setIsAutoPlaying(false);
  };

  const prevVision = () => {
    setActiveVision((prev) => (prev - 1 + visionData.points.length) % visionData.points.length);
    setIsAutoPlaying(false);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: "easeOut"
      }
    }
  };

  const floatAnimation = {
    animate: {
      y: [0, -20, 0],
      transition: {
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 bg-gradient-to-br from-gray-50 via-white to-yellow-50 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-yellow-200 rounded-full blur-3xl opacity-20"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gray-200 rounded-full blur-3xl opacity-20"></div>
      </div>

      <div className="max-w-7xl mx-auto relative">
        {/* Header Section */}
        <motion.div
          className="text-center mb-16 sm:mb-20"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          viewport={{ once: true }}
        >
          <motion.div
            className="inline-block mb-4"
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            transition={{ duration: 0.6, type: "spring" }}
            viewport={{ once: true }}
          >
            <div className="w-20 h-1 bg-gradient-to-r from-yellow-600 to-gray-900 rounded-full mx-auto"></div>
          </motion.div>
          
          <motion.h2 
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <span className="bg-gradient-to-r from-gray-900 via-gray-800 to-yellow-600 bg-clip-text text-transparent">
              Our Vision
            </span>
          </motion.h2>
          
          <motion.p 
            className="text-lg sm:text-xl md:text-2xl text-gray-700 max-w-4xl mx-auto leading-relaxed font-light"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            viewport={{ once: true }}
          >
            Revolutionizing startup funding through <span className="font-semibold text-yellow-600">transparent partnerships</span> and <span className="font-semibold text-gray-900">ethical profit-sharing</span>
          </motion.p>
        </motion.div>

        {/* Main Content Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center mb-16 sm:mb-20">
          {/* Left Content - Image with Floating Elements */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 1 }}
            viewport={{ once: true }}
          >
            {/* Main Image */}
            <motion.div
              className="relative rounded-3xl overflow-hidden shadow-2xl"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              <img 
                src={visionData.main.image}
                alt="Visionary teamwork and collaboration"
                className="w-full h-64 sm:h-80 lg:h-96 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900/50 to-transparent"></div>
              
              {/* Floating Badges */}
              <motion.div
                className="absolute top-4 left-4 bg-yellow-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg"
                variants={floatAnimation}
                animate="animate"
              >
                🤝 100% Halal
              </motion.div>
              
              <motion.div
                className="absolute bottom-4 right-4 bg-gray-900 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg"
                variants={floatAnimation}
                animate="animate"
                style={{ animationDelay: '2s' }}
              >
                📈 Profit Sharing
              </motion.div>
            </motion.div>

            {/* Stats Grid */}
            <motion.div
              className="grid grid-cols-2 gap-4 mt-6"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  className="bg-white/80 backdrop-blur-lg rounded-2xl p-4 text-center shadow-lg border border-gray-200/50"
                  whileHover={{ scale: 1.05, y: -5 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">
                    {stat.number}
                  </div>
                  <div className="text-sm font-semibold text-yellow-600">
                    {stat.label}
                  </div>
                  <div className="text-xs text-gray-600">
                    {stat.sublabel}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Content - Vision Points Carousel */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 1 }}
            viewport={{ once: true }}
          >
            {/* Main Vision Card */}
            <motion.div
              className="bg-white/90 backdrop-blur-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-gray-200/50 mb-8"
              whileHover={{ shadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)" }}
            >
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                {visionData.main.title}
              </h3>
              <p className="text-gray-700 text-base sm:text-lg leading-relaxed">
                {visionData.main.description}
              </p>
            </motion.div>

            {/* Vision Points Carousel */}
            <div className="bg-gradient-to-br from-gray-900 to-yellow-600 rounded-3xl p-6 sm:p-8 shadow-2xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeVision}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                  className="text-center text-white"
                >
                  <motion.div
                    className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${visionData.points[activeVision].color} flex items-center justify-center text-2xl mb-4 mx-auto shadow-lg`}
                    whileHover={{ rotate: 360, scale: 1.1 }}
                    transition={{ duration: 0.6 }}
                  >
                    {visionData.points[activeVision].icon}
                  </motion.div>
                  
                  <h4 className="text-xl sm:text-2xl font-bold mb-3">
                    {visionData.points[activeVision].title}
                  </h4>
                  
                  <p className="text-yellow-100 text-base sm:text-lg">
                    {visionData.points[activeVision].description}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Navigation Controls */}
              <div className="flex justify-center items-center gap-4 mt-6">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={prevVision}
                  className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors text-white"
                >
                  ←
                </motion.button>
                
                <div className="flex gap-2">
                  {visionData.points.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setActiveVision(index);
                        setIsAutoPlaying(false);
                      }}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        activeVision === index 
                          ? 'bg-white scale-125' 
                          : 'bg-white/40 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={nextVision}
                  className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors text-white"
                >
                  →
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* All Vision Points Grid */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {visionData.points.map((point, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-gray-200/50 hover:shadow-2xl transition-all duration-500 group cursor-pointer"
              whileHover={{ scale: 1.05, y: -10 }}
              onClick={() => {
                setActiveVision(index);
                setIsAutoPlaying(false);
              }}
            >
              <motion.div 
                className={`w-14 h-14 rounded-xl bg-gradient-to-r ${point.color} flex items-center justify-center text-xl text-white mb-4 group-hover:rotate-12 transition-transform duration-300 shadow-lg`}
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                {point.icon}
              </motion.div>
              <h4 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 group-hover:text-yellow-600 transition-colors duration-300">
                {point.title}
              </h4>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                {point.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          className="mt-16 sm:mt-20 text-center"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4 }}
          viewport={{ once: true }}
        >
          <motion.div
            className="bg-gradient-to-r from-gray-900 to-yellow-600 rounded-3xl p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
          >
            {/* Animated Background Elements */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-yellow-400/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 right-0 w-48 h-48 bg-gray-400/10 rounded-full translate-x-1/2 translate-y-1/2"></div>
            
            <motion.h3 
              className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 relative z-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              Ready to Transform Your Future?
            </motion.h3>
            <motion.p 
              className="text-lg sm:text-xl text-yellow-100 mb-6 max-w-2xl mx-auto relative z-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
            >
              Join thousands of founders and investors building the future with ethical, transparent partnerships
            </motion.p>
            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center relative z-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              viewport={{ once: true }}
            >
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: "0 10px 30px rgba(255, 255, 255, 0.3)" }}
                whileTap={{ scale: 0.95 }}
                className="bg-white text-gray-900 px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300"
              >
                🚀 Start Your Journey
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255, 255, 255, 0.1)" }}
                whileTap={{ scale: 0.95 }}
                className="border-2 border-white text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white hover:text-gray-900 transition-all duration-300"
              >
                📖 Learn More
              </motion.button>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export default OurVision;