import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import AedIcon from "../components/AedIcon";

const WhyInvest = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const sectionRefs = useRef({});
  const navigate = useNavigate();

  useEffect(() => {
    setIsVisible(true);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { threshold: 0.3 }
    );

    Object.values(sectionRefs.current).forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, []);

  // Render helper: replace occurrences like 'AED 100', '100 AED', '1.80 AED', '700 AED/mo' with JSX using AedIcon
  const renderAedInText = (text) => {
    if (typeof text !== "string") return text;
    const parts = [];
    const regex = /(AED\s*\+?[\d.,]+|\+?[\d.,]+\s*AED)(\/\w+)?/g;
    let lastIndex = 0;
    let match;
    let key = 0;
    while ((match = regex.exec(text)) !== null) {
      const [full, main, suffix = ""] = match;
      const start = match.index;
      const end = regex.lastIndex;
      if (start > lastIndex) {
        parts.push(text.slice(lastIndex, start));
      }
      const value = main.replace(/AED/gi, "").trim();
      parts.push(
        <span key={`aed-${key++}`} className="inline-flex items-center">
          <AedIcon /> {value}
          {suffix}
        </span>
      );
      lastIndex = end;
    }
    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }
    return parts;
  };

  const inflationData = [
    {
      year: "2000",
      title: "Your Money Was Strong",
      description:
        "100 AED buys a full grocery cart or family dinner. CPI baseline; inflation ~2.8%. Affordable rent & fuel in booming UAE.",
      inflation: "0%",
      color: "from-green-400 to-emerald-500",
    },
    {
      year: "2005",
      title: "Early Losses",
      description:
        "Food costs up 10-15%; CPI +~11% cumulative. Rent rises 20% in Dubai/Abu Dhabi. Inflation ~3.5% amid global growth.",
      inflation: "+11%",
      color: "from-green-300 to-teal-400",
    },
    {
      year: "2010",
      title: "Money Weakens",
      description:
        "100 AED buys half groceries; CPI +~17% cumulative. Rent up 40%; fuel ~1.80 AED/liter. Inflation ~0.9% post-global crisis.",
      inflation: "+17%",
      color: "from-yellow-400 to-amber-500",
    },
    {
      year: "2015",
      title: "Savings Struggle",
      description:
        "Housing costs +50% (CPI weight 34%); fuel deregulated, up 20%. Inflation ~1.6%; subscriptions & dining add expenses.",
      inflation: "+22%",
      color: "from-orange-400 to-red-400",
    },
    {
      year: "2020",
      title: "Inflation Surges",
      description:
        "Food +10% yearly (CPI weight 14%); transport +18% YoY. Deflation -2.08%, but CPI +~22% cumulative since 2000.",
      inflation: "+22%",
      color: "from-red-400 to-pink-500",
    },
    {
      year: "2025+",
      title: "No Value Left",
      description:
        "100 AED buys a snack; CPI +~30% cumulative, inflation ~2.9%. Rent triples; fuel 2.77 AED/liter. 130+ AED needed for 2000's 100 AED.",
      inflation: "+30%",
      color: "from-red-500 to-rose-600",
    },
  ];

  const productComparison = [
    {
      name: "Loaf of Bread",
      price2000: "~2 AED",
      price2025: "~5 AED",
      increase: "+150%",
      trend: "food inflation avg. 2-3% yearly",
      icon: "🍞",
    },
    {
      name: "Rent (1-Bedroom, Dubai)",
      price2000: "~3,000 AED/mo",
      price2025: "~9,000 AED/mo",
      increase: "+200%",
      trend: "housing boom",
      icon: "🏠",
    },
    {
      name: "Petrol (Super 98, per liter)",
      price2000: "~1.80 AED",
      price2025: "2.77 AED",
      increase: "+54%",
      trend: "post-2015 deregulation",
      icon: "⛽",
    },
    {
      name: "Family Dinner Out",
      price2000: "~100 AED",
      price2025: "~280 AED",
      increase: "+180%",
      trend: "restaurants +10% YoY peaks",
      icon: "🍽️",
    },
    {
      name: "Smartphone (Mid-Range)",
      price2000: "~1,200 AED",
      price2025: "~2,200 AED",
      increase: "+83%",
      trend: "tech imports up with inflation",
      icon: "📱",
    },
    {
      name: "Grocery Bill (Family of 4)",
      price2000: "~700 AED/mo",
      price2025: "~1,900 AED/mo",
      increase: "+171%",
      trend: "food CPI +6-8% in peaks",
      icon: "🛒",
    },
  ];

  const benefits = [
    {
      title: "Pick Trusted Projects",
      description:
        "We offer a curated list of growing UAE-aligned companies. You choose where your money works.",
      icon: "✅",
      gradient: "from-blue-400 to-cyan-500",
    },
    {
      title: "Earn Real Profits",
      description:
        "Get 10-20%+ returns as projects succeed,  UAE's 1.6% avg. inflation.",
      icon: "💰",
      gradient: "from-green-400 to-emerald-500",
    },
    {
      title: "We Guide You",
      description:
        "Our experts help you select projects for maximum profits and peace of mind in the UAE market.",
      icon: "🎯",
      gradient: "from-purple-400 to-pink-500",
    },
  ];

  const setSectionRef = (element, id) => {
    sectionRefs.current[id] = element;
  };

  const handleProject = () => {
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
        navigate("/login"); // fallback if role not set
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
        navigate("/login"); // fallback if role not set
      }
    } catch (err) {
      console.error("Error reading user from localStorage:", err);
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-teal-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-40 left-1/4 w-80 h-80 bg-cyan-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-4000"></div>
      </div>

      {/* Navigation Dots */}
      <div className="fixed right-8 top-1/2 transform -translate-y-1/2 z-50 hidden lg:flex flex-col space-y-4">
        {["hero", "inflation", "products", "benefits", "cta"].map((section) => (
          <button
            key={section}
            onClick={() => {
              const element = document.getElementById(section);
              element?.scrollIntoView({ behavior: "smooth" });
            }}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${activeSection === section
                ? "bg-teal-500 scale-125"
                : "bg-gray-300 hover:bg-teal-400"
              }`}
          />
        ))}
      </div>

      {/* Header */}
      <header className="fixed top-0 w-full bg-white/90 backdrop-blur-md shadow-lg z-40 border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-teal-400 to-cyan-500 rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">E</span>
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
                Eternal Shares
              </h1>
            </div>

            <nav className="hidden md:flex items-center space-x-8">
              {["Home", "Projects", "Why Invest", "Why Founders"].map(
                (item) => (
                  <a
                    key={item}
                    href={`${item.toLowerCase().replace(" ", "-")}.html`}
                    className={`font-semibold transition-all duration-300 hover:text-teal-600 ${item === "Why Invest"
                        ? "text-teal-600 border-b-2 border-teal-600"
                        : "text-gray-700"
                      }`}
                  >
                    {item}
                  </a>
                )
              )}
              <button
                onClick={handleInvest}
                className="font-semibold text-gray-700 hover:text-teal-600 transition-all duration-300"
              >
                Invest Now
              </button>
            </nav>

            {/* Mobile Menu Button */}
            <button className="md:hidden p-2 rounded-lg bg-gray-100 hover:bg-teal-50 transition-colors">
              <div className="w-6 h-0.5 bg-gray-700 mb-1.5"></div>
              <div className="w-6 h-0.5 bg-gray-700 mb-1.5"></div>
              <div className="w-6 h-0.5 bg-gray-700"></div>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section
        id="hero"
        ref={(el) => setSectionRef(el, "hero")}
        className="min-h-screen flex items-center justify-center relative overflow-hidden pt-20"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 to-teal-800/80 z-0"></div>
        <div
          className="absolute inset-0 z-0 opacity-20"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        ></div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
              <span className="block bg-gradient-to-r from-teal-300 to-cyan-400 bg-clip-text text-transparent">
                Don't Lose Your Money
              </span>
              <span className="block text-white mt-2">Gain Freedom!</span>
            </h1>

            <p className="text-xl md:text-2xl text-gray-200 mb-8 max-w-3xl mx-auto leading-relaxed">
              In the UAE, prices for food, rent, and fuel have risen{" "}
              <span className="font-bold text-teal-300">~30% since 2000</span>.
              Savings can't keep up. With Eternal
              Shares, invest in trusted projects, earn real profits, and live a
              life of financial freedom!
            </p>

            {/* CTA Button */}
            <div className="flex justify-center items-center mb-12">
              <button
                onClick={handleProject}
                className="bg-gradient-to-r from-teal-400 to-cyan-500 text-white px-12 py-5 rounded-2xl font-bold text-xl shadow-2xl hover:shadow-teal-500/25 transition-all duration-300 hover:scale-105 transform"
              >
                Explore Profitable Projects
              </button>
            </div>

            {/* Stats */}
            {/* Stats - Improved Centering */}
            <div className="flex justify-center mb-12">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
                {[
                  { number: "30%", label: "UAE Inflation Since 2000" },
                  { number: "10-20%+", label: "Average Returns" },
                  { number: "100+", label: "Successful Projects" },
                ].map((stat, index) => (
                  <div
                    key={index}
                    className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300 hover:scale-105 transform text-center"
                  >
                    <div className="text-2xl md:text-3xl font-bold text-teal-300 mb-2">
                      {stat.number}
                    </div>
                    <div className="text-sm md:text-base text-gray-300 leading-tight">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
      </div>
      </section>

      {/* Inflation Timeline Section */}
      <section
        id="inflation"
        ref={(el) => setSectionRef(el, "inflation")}
        className="py-20 bg-white relative"
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
              How UAE Expenses & the World Changed{" "}
              <span className="bg-gradient-to-r from-teal-500 to-cyan-600 bg-clip-text text-transparent">
                (2000–2025+)
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              UAE CPI has risen ~30% since 2000 (avg. annual inflation 1.6% last
              decade, peaking at 5.29% in 2022). Savings and deposits lose
              value—invest for profits instead.
            </p>
          </div>

          {/* Animated Timeline */}
          <div className="relative max-w-4xl mx-auto">
            {/* Timeline Line */}
            <div className="absolute left-1/2 transform -translate-x-1/2 w-1 bg-gradient-to-b from-teal-400 to-cyan-500 h-full hidden lg:block"></div>

            {inflationData.map((item, index) => (
              <div
                key={index}
                className={`relative flex items-center mb-12 ${index % 2 === 0 ? "lg:flex-row" : "lg:flex-row-reverse"
                  }`}
              >
                {/* Content Card */}
                <div
                  className={`w-full lg:w-5/12 transform transition-all duration-500 hover:scale-105 ${index % 2 === 0 ? "lg:pr-8" : "lg:pl-8"
                    }`}
                >
                  <div className="bg-white rounded-2xl p-6 shadow-2xl border border-gray-100 hover:shadow-3xl transition-all duration-300">
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className={`w-16 h-16 bg-gradient-to-r ${item.color} rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg`}
                      >
                        {item.year}
                      </div>
                      <div
                        className={`text-2xl font-bold ${item.inflation === "+30%"
                            ? "text-red-500"
                            : item.inflation === "+22%"
                              ? "text-orange-500"
                              : item.inflation === "+17%"
                                ? "text-yellow-500"
                                : "text-green-500"
                          }`}
                      >
                        {item.inflation}
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 mb-3">
                      {item.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {renderAedInText(item.description)}
                    </p>
                  </div>
                </div>

                {/* Timeline Dot */}
                <div className="hidden lg:flex absolute left-1/2 transform -translate-x-1/2 w-6 h-6 bg-teal-500 rounded-full border-4 border-white shadow-lg z-10"></div>

                {/* Spacer for alternating layout */}
                <div className="hidden lg:block lg:w-5/12"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Comparison Section */}
      <section
        id="products"
        ref={(el) => setSectionRef(el, "products")}
        className="py-20 bg-gradient-to-br from-teal-50 to-cyan-50 relative"
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
              See How Your{" "}
              <span className="bg-gradient-to-r from-teal-500 to-cyan-600 bg-clip-text text-transparent">
                Money Shrinks
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              UAE savings & deposits can't match 1.6%
              avg. inflation (rising to 3-5% peaks). Your money loses ~30% value
              since 2000!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {productComparison.map((product, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-6 shadow-2xl hover:shadow-3xl border border-gray-100 transition-all duration-500 hover:scale-105 transform group"
              >
                <div className="text-4xl mb-4 text-center">{product.icon}</div>
                <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">
                  {product.name}
                </h3>

                {/* Price Comparison */}
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between items-center bg-green-50 rounded-lg p-3">
                    <span className="text-sm font-semibold text-green-800">
                      2000
                    </span>
                    <span className="text-lg font-bold text-green-600">
                      {typeof product.price2000 === "string" && product.price2000.includes("AED") ? (
                        <span className="inline-flex items-center">
                          <AedIcon /> {product.price2000.replace(/AED/g, "").trim()}
                        </span>
                      ) : (
                        product.price2000
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between items-center bg-red-50 rounded-lg p-3">
                    <span className="text-sm font-semibold text-red-800">
                      2025
                    </span>
                    <span className="text-lg font-bold text-red-600">
                      {typeof product.price2025 === "string" && product.price2025.includes("AED") ? (
                        <span className="inline-flex items-center">
                          <AedIcon /> {product.price2025.replace(/AED/g, "").trim()}
                        </span>
                      ) : (
                        product.price2025
                      )}
                    </span>
                  </div>
                </div>

                {/* Increase Badge */}
                <div className="text-center">
                  <span className="inline-block bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-bold mb-2">
                    {product.increase}
                  </span>
                  <p className="text-gray-500 text-sm">{product.trend}</p>
                </div>

                {/* Animated Progress Bar */}
                <div className="mt-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-green-400 to-red-500 h-2 rounded-full transition-all duration-1000"
                      style={{ width: "100%" }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section
        id="benefits"
        ref={(el) => setSectionRef(el, "benefits")}
        className="py-20 bg-white relative"
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
              Invest for Profits,{" "}
              <span className="bg-gradient-to-r from-teal-500 to-cyan-600 bg-clip-text text-transparent">
                Live with Freedom
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              UAE inflation erodes savings—don't let it limit you. With Eternal
              Shares, invest in trusted projects, earn real profits (10-20%+),
              and gain the freedom to live life your way.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="group bg-gradient-to-br from-white to-gray-50 rounded-2xl p-8 shadow-2xl hover:shadow-3xl border border-gray-100 transition-all duration-500 hover:scale-105 transform"
              >
                <div
                  className={`w-20 h-20 bg-gradient-to-r ${benefit.gradient} rounded-2xl flex items-center justify-center text-2xl text-white mb-6 mx-auto shadow-lg group-hover:scale-110 transition-transform duration-300`}
                >
                  {benefit.icon}
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">
                  {benefit.title}
                </h3>
                <p className="text-gray-600 leading-relaxed text-center">
                  {benefit.description}
                </p>

                {/* Hover effect line */}
                <div className="w-0 group-hover:w-full h-0.5 bg-gradient-to-r from-teal-400 to-cyan-500 transition-all duration-500 mt-4 mx-auto"></div>
              </div>
            ))}
          </div>

          {/* Comparison Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl mx-auto mt-16">
            <div className="bg-gradient-to-br from-red-50 to-orange-50 border border-red-200 rounded-2xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-300 group">
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-xl text-red-600 group-hover:scale-110 transition-transform">
                  📉
                </div>
                <h3 className="text-2xl font-bold text-red-800">
                  Savings & Deposits Fail
                </h3>
              </div>
              <p className="text-red-700 leading-relaxed">
                Your savings shrink, limiting your life.
              </p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-300 group">
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-xl text-green-600 group-hover:scale-110 transition-transform">
                  🚀
                </div>
                <h3 className="text-2xl font-bold text-green-800">
                  Eternal Shares Brings Freedom
                </h3>
              </div>
              <p className="text-green-700 leading-relaxed">
                Invest in projects, earn profits, and build wealth that beats
                UAE CPI rises for true financial freedom.
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center mt-12">
            <button
              onClick={handleProject}
              className="bg-gradient-to-r from-teal-400 to-cyan-500 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-2xl hover:shadow-teal-500/25 transition-all duration-300 hover:scale-105 transform"
            >
              See Profitable Projects
            </button>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section
        id="cta"
        ref={(el) => setSectionRef(el, "cta")}
        className="py-20 bg-gradient-to-br from-teal-500 to-cyan-600 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-black/5"></div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Choose <span className="text-teal-200">Freedom</span> with Eternal
            Shares
          </h2>
          <p className="text-xl text-teal-100 mb-8 max-w-2xl mx-auto">
            UAE inflation (CPI +30% since 2000) is eating your savings &
            deposits. Invest in our trusted projects, earn profits, and live a
            life free from financial worry.
          </p>

          <div className="flex justify-center items-center">
            <button
              onClick={handleProject}
              className="bg-white text-teal-600 px-12 py-5 rounded-2xl font-bold text-xl shadow-2xl hover:shadow-white/25 transition-all duration-300 hover:scale-105 transform"
            >
              Start Earning Today
            </button>
          </div>

          {/* Trust Indicators */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl mx-auto mt-16">
            {[
              { text: "Secure Platform", icon: "🔒" },
              { text: "24/7 Support", icon: "💬" },
              { text: "Verified Projects", icon: "✅" },
              { text: "Transparent Fees", icon: "💎" },
            ].map((item, index) => (
              <div key={index} className="text-center">
                <div className="text-2xl mb-2 text-white">{item.icon}</div>
                <div className="text-teal-100 font-semibold">{item.text}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Custom CSS for animations */}
      <style jsx>{`
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default WhyInvest;
