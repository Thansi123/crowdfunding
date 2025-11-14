import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom"; // ✅ kept from remote branch
import AedIcon from "../components/AedIcon";

function AdditionalSections() {
  const [activeCard, setActiveCard] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const sections = [
    {
      title: "Profit Sharing Model",
      icon: "📊",
      color: "from-yellow-600 to-gray-900",
      gradient: "bg-gradient-to-br from-yellow-50 to-gray-50",
      border: "border-l-4 border-yellow-500",
      content:
        "Investors receive profits on a percentage basis, not fixed interest. If the company grows to millions, even a small investment like AED 100 can yield substantial monthly income over time.",
      features: [
        "No bank-like interest rates – pure profit sharing",
        "When founders succeed, investors grow alongside",
        "Viable projects only, solving real market problems",
        "Small investments can yield substantial returns",
      ],
      stats: [
        { value: "0%", label: "Interest Rates" },
        { value: "100%", label: "Profit Sharing" },
        { value: "AED 100", label: "Min Investment" },
      ],
    },
    {
      title: "No Upfront Fees",
      icon: "💸", 
      color: "from-gray-900 to-yellow-600",
      gradient: "bg-gradient-to-br from-gray-50 to-yellow-50",
      border: "border-l-4 border-gray-900",
      content:
        "No upfront fees for founders or investors. EternalShares cuts hurdles for founders seeking investors, ensuring a fair and transparent process for everyone involved.",
      features: [
        "Be genuine and honest in all dealings",
        "Avoid single-investor risks; platform diversifies support",
        "Transparent process with no hidden costs",
        "Fair and equal opportunity for all",
      ],
      stats: [
        { value: "AED 0", label: "Upfront Fees" },
        { value: "100%", label: "Transparent" },
        { value: "0", label: "Hidden Costs" },
      ],
    },
    {
      title: "Full Support for Founders",
      icon: "🚀",
      color: "from-yellow-600 to-gray-900", 
      gradient: "bg-gradient-to-br from-yellow-50 to-gray-50",
      border: "border-l-4 border-yellow-500",
      content:
        "EternalShares provides comprehensive support: office space, incubation centers, research, and close monitoring to ensure 100% profit-making for founders.",
      features: [
        "Office space and incubation centers",
        "Research and development support", 
        "Close monitoring and mentorship",
        "Zero failure guarantee for listed projects",
      ],
      stats: [
        { value: "100%", label: "Support" },
        { value: "24/7", label: "Mentorship" },
        { value: "0", label: "Failure Rate" },
      ],
    },
    {
      title: "Our Guarantees",
      icon: "🛡️",
      color: "from-gray-900 to-yellow-600",
      gradient: "bg-gradient-to-br from-gray-50 to-yellow-50",
      border: "border-l-4 border-gray-900",
      content:
        "We guarantee zero failure for founders we list – they will never make a mistake or become losers. Investors benefit from secure, growing opportunities with our close monitoring and support system.",
      features: [
        "Close monitoring ensures success",
        "Transparent, ethical platform for all",
        "Rigorous project vetting process",
        "100% success-focused approach"
      ],
      stats: [
        { value: "100%", label: "Success Focus" },
        { value: "0%", label: "Failure Rate" },
        { value: "24/7", label: "Monitoring" },
      ],
    },
  ];

  // Auto-play functionality
  useEffect(() => {
    if (isAutoPlaying) {
      const interval = setInterval(() => {
        setActiveCard((prev) => (prev + 1) % sections.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [isAutoPlaying, sections.length]);

  const nextCard = () => {
    setActiveCard((prev) => (prev + 1) % sections.length);
    setIsAutoPlaying(false);
  };

  const prevCard = () => {
    setActiveCard((prev) => (prev - 1 + sections.length) % sections.length);
    setIsAutoPlaying(false);
  };

  return (
    <section className="py-12 sm:py-24 px-4 sm:px-6 bg-gradient-to-br from-gray-50 via-white to-yellow-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          className="text-center mb-8 sm:mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-3xl sm:text-4xl md:text-6xl font-bold text-gray-900 mb-4 sm:mb-6 bg-gradient-to-r from-gray-900 to-yellow-600 bg-clip-text text-transparent">
            Our Commitment
          </h2>
          <p className="text-base sm:text-xl text-gray-700 max-w-3xl mx-auto mb-6 sm:mb-8 leading-relaxed px-2">
            Building a transparent, ethical, and successful platform where
            founders and investors grow together
          </p>
        </motion.div>

        {/* Main Content Card - Auto Playing */}
        <motion.div
          className="bg-white/90 backdrop-blur-lg rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 lg:p-12 shadow-xl sm:shadow-2xl border border-gray-200 mx-2 sm:mx-0 mb-8"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCard}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              {/* Icon with rotation */}
              <motion.div
                className={`w-20 h-20 rounded-2xl bg-gradient-to-r ${sections[activeCard].color} flex items-center justify-center text-3xl text-white mx-auto mb-6 shadow-lg`}
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                {sections[activeCard].icon}
              </motion.div>
              
              <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
                {sections[activeCard].title}
              </h3>
              
              <p className="text-gray-700 text-base sm:text-lg lg:text-xl leading-relaxed max-w-3xl mx-auto mb-8">
                {sections[activeCard].content}
              </p>

              {/* Features Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto mb-8">
                {sections[activeCard].features.map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="flex items-start gap-3 bg-gray-50 rounded-xl p-4 text-left"
                  >
                    <motion.div 
                      className="w-6 h-6 rounded-full bg-yellow-500 flex items-center justify-center text-white text-sm mt-0.5 flex-shrink-0"
                      whileHover={{ scale: 1.2 }}
                    >
                      ✓
                    </motion.div>
                    <span className="text-gray-700 text-sm sm:text-base">
                      {feature}
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* Stats Row */}
              <motion.div 
                className="flex justify-center gap-6 sm:gap-12 mt-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                {sections[activeCard].stats.map((stat, index) => (
                  <motion.div 
                    key={index}
                    className="text-center"
                    whileHover={{ scale: 1.1 }}
                  >
                    <div className="text-2xl sm:text-3xl font-bold text-gray-900">
                      {typeof stat.value === 'string' && stat.value.trim().startsWith('AED') ? (
                        <span className="inline-flex items-center"><AedIcon /> {stat.value.replace(/^AED\s*/, '')}</span>
                      ) : (
                        stat.value
                      )}
                    </div>
                    <div className="text-sm sm:text-base text-gray-600 mt-1">
                      {stat.label}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex justify-center items-center gap-4 sm:gap-6 mt-8">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={prevCard}
              className="p-3 sm:p-4 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors text-gray-700 shadow-md text-lg sm:text-xl"
            >
              ←
            </motion.button>
            
            {/* Progress Indicators */}
            <div className="flex gap-2">
              {sections.map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setActiveCard(index);
                    setIsAutoPlaying(false);
                  }}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${activeCard === index
                      ? 'bg-yellow-600 scale-125'
                      : 'bg-gray-300 hover:bg-gray-400'
                    }`}
                />
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={nextCard}
              className="p-3 sm:p-4 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors text-gray-700 shadow-md text-lg sm:text-xl"
            >
              →
            </motion.button>
          </div>
        </motion.div>

        {/* All Cards Grid (Static below) */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          {sections.map((section, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.02, y: -5 }}
              className={`${section.gradient} ${section.border} rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg hover:shadow-2xl transition-all duration-500 backdrop-blur-sm border border-gray-200/50 cursor-pointer`}
              onClick={() => {
                setActiveCard(index);
                setIsAutoPlaying(false);
              }}
            >
              <div className="flex items-start gap-4 sm:gap-6 mb-6">
                <motion.div
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-r ${section.color} flex items-center justify-center text-2xl sm:text-3xl text-white shadow-lg flex-shrink-0`}
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.6 }}
                >
                  {section.icon}
                </motion.div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
                    {section.title}
                  </h3>
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-gray-200/50">
                {section.stats.map((stat, statIndex) => (
                  <div key={statIndex} className="text-center">
                    <div className="text-lg sm:text-xl font-bold text-gray-900">
                      {typeof stat.value === 'string' && stat.value.trim().startsWith('AED') ? (
                        <span className="inline-flex items-center"><AedIcon /> {stat.value.replace(/^AED\s*/, '')}</span>
                      ) : (
                        stat.value
                      )}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-600 mt-1">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          className="text-center mt-12 sm:mt-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <motion.div
            className="bg-gradient-to-r from-gray-900 to-yellow-600 rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-white shadow-2xl"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
          >
            <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">
              Ready to Join the Revolution?
            </h3>
            <p className="text-lg sm:text-xl text-yellow-100 mb-6 max-w-2xl mx-auto">
              Start your journey with EternalShares and be part of the future
              of ethical investing
            </p>
            <Link to="/login">
              <button className="bg-white text-gray-900 px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-95">
                Get Started Today
              </button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export default AdditionalSections;
