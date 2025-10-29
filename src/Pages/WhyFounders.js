import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const WhyFounders = () => {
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

  const benefits = [
    {
      title: "List & Succeed",
      description:
        "One step: list your project. We manage investors, so you focus on innovation without stress.",
      icon: "🚀",
      gradient: "from-yellow-400 to-amber-500",
    },
    {
      title: "Global Investor Access",
      description:
        "Connect with thousands of investors worldwide, ready to fund your vision.",
      icon: "🌍",
      gradient: "from-blue-400 to-cyan-500",
    },
    {
      title: "Low Entry Point",
      description:
        "Our 100 AED minimum opens your project to small and large investors.",
      icon: "💰",
      gradient: "from-green-400 to-emerald-500",
    },
    {
      title: "Profit-Sharing Freedom",
      description:
        "Share all profits with investors, not interest rates or equity, keeping you in control.",
      icon: "📊",
      gradient: "from-purple-400 to-pink-500",
    },
    {
      title: "Trusted Vetting Process",
      description:
        "Pass our interview with a clear vision and mission. We focus on your innovation for success.",
      icon: "✅",
      gradient: "from-red-400 to-orange-500",
    },
  ];

  const vettingSteps = [
    {
      step: "1",
      title: "Initial Submission",
      description:
        "Submit your project details, including your vision, mission, and business plan.",
      icon: "📝",
    },
    {
      step: "2",
      title: "Interview",
      description:
        "Meet with our team to discuss your vision and mission. Prove your project's impact.",
      icon: "💬",
    },
    {
      step: "3",
      title: "Due Diligence",
      description:
        "We verify feasibility, market fit, and financial projections for investor confidence.",
      icon: "🔍",
    },
    {
      step: "4",
      title: "Approval & Listing",
      description:
        "Once approved, we craft your pitch and list it for global investors.",
      icon: "⭐",
    },
  ];

  const comparisons = [
    {
      title: "Chasing Investors",
      description:
        "Endless pitches exhaust you, harm your health, and distract from innovation.",
      type: "negative",
      icon: "😫",
    },
    {
      title: "Loans & Interest",
      description:
        "High interest rates (5-10%) create debt, draining cash flow and growth.",
      type: "negative",
      icon: "📉",
    },
    {
      title: "Equity Deals",
      description:
        "Losing 20-50% equity reduces control and misaligns your project's future.",
      type: "negative",
      icon: "⚖️",
    },
    {
      title: "Eternal Shares",
      description:
        "List once, pass vetting, share profits. Build in an environment for success.",
      type: "positive",
      icon: "🚀",
    },
  ];

  const revolutionBenefits = [
    {
      title: "High Investor Demand",
      description:
        "Investors want projects that outpace inflation. Your innovation attracts global capital.",
      stat: "10-20%+",
    },
    {
      title: "Simple Listing Process",
      description:
        "Submit your project, pass our vetting, and start. We handle investors; you build.",
      stat: "24/7",
    },
    {
      title: "Global Exposure",
      description:
        "Reach investors across continents, scaling your project beyond local markets.",
      stat: "1000+",
    },
  ];

  const setSectionRef = (element, id) => {
    sectionRefs.current[id] = element;
  };

  // Function to handle the listing action
  const handleListProject = () => {
    navigate("/projects");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-yellow-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-amber-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-40 left-1/4 w-80 h-80 bg-orange-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-4000"></div>
      </div>

      {/* Navigation Dots */}
      <div className="fixed right-8 top-1/2 transform -translate-y-1/2 z-50 hidden lg:flex flex-col space-y-4">
        {["hero", "why", "vetting", "comparison", "revolution", "cta"].map(
          (section) => (
            <button
              key={section}
              onClick={() => {
                const element = document.getElementById(section);
                element?.scrollIntoView({ behavior: "smooth" });
              }}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                activeSection === section
                  ? "bg-yellow-500 scale-125"
                  : "bg-gray-300 hover:bg-yellow-400"
              }`}
            />
          )
        )}
      </div>

      {/* Header */}
      <header className="fixed top-0 w-full bg-white/90 backdrop-blur-md shadow-lg z-40 border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">E</span>
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-yellow-600 to-amber-600 bg-clip-text text-transparent">
                Eternal Shares
              </h1>
            </div>

            <nav className="hidden md:flex items-center space-x-8">
              {["Home", "Projects", "Why Invest", "Why Founders"].map(
                (item) => (
                  <a
                    key={item}
                    href={`${item.toLowerCase().replace(" ", "-")}.html`}
                    className={`font-semibold transition-all duration-300 hover:text-yellow-600 ${
                      item === "Why Founders"
                        ? "text-yellow-600 border-b-2 border-yellow-600"
                        : "text-gray-700"
                    }`}
                  >
                    {item}
                  </a>
                )
              )}
              <button
                onClick={handleListProject}
                className="font-semibold text-gray-700 hover:text-yellow-600 transition-all duration-300"
              >
                List Project
              </button>
            </nav>

            {/* Mobile Menu Button */}
            <button className="md:hidden p-2 rounded-lg bg-gray-100 hover:bg-yellow-50 transition-colors">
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
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/50 z-0"></div>
        <div
          className="absolute inset-0 z-0 opacity-20"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        ></div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Animated Quote Card */}
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-8 mb-8 shadow-2xl border border-yellow-200 transform hover:scale-105 transition-all duration-500">
              <div className="text-4xl mb-4">💎</div>
              <p className="text-xl md:text-2xl font-light text-gray-800 leading-relaxed italic">
                "Trust is the most important thing in the world. Prove you're
                real with your vision and mission. We never consider your
                personal life—only your innovation."
              </p>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
              <span className="block bg-gradient-to-r from-yellow-300 to-amber-400 bg-clip-text text-transparent">
                Founders,
              </span>
              <span className="block text-white mt-2">
                Ignite Your Revolution
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-gray-200 mb-8 max-w-3xl mx-auto leading-relaxed">
              Funding is the biggest barrier. With Eternal Shares, list your
              project, pass our vetting, and focus on your dream while we
              connect you to investors seeking{" "}
              <span className="font-bold text-yellow-300">10-20%+ returns</span>
              .
            </p>

            {/* CTA Button - Using onClick handler */}
            <div className="flex justify-center items-center mb-12">
              <button
                onClick={handleListProject}
                className="bg-gradient-to-r from-yellow-400 to-amber-500 text-gray-900 px-12 py-5 rounded-2xl font-bold text-xl shadow-2xl hover:shadow-yellow-500/25 transition-all duration-300 hover:scale-105 transform"
              >
                List Your Project Now
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl mx-auto">
              {[
                { number: "100+", label: "Projects Funded" },
                { number: "50M+", label: "Capital Raised" },
                { number: "10K+", label: "Global Investors" },
                { number: "24h", label: "Fast Listing" },
              ].map((stat, index) => (
                <div
                  key={index}
                  className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20 hover:bg-white/20 transition-all duration-300"
                >
                  <div className="text-2xl md:text-3xl font-bold text-yellow-300">
                    {stat.number}
                  </div>
                  <div className="text-sm text-gray-300">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why List Section */}
      <section
        id="why"
        ref={(el) => setSectionRef(el, "why")}
        className="py-20 relative"
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
              Why{" "}
              <span className="bg-gradient-to-r from-yellow-500 to-amber-600 bg-clip-text text-transparent">
                Eternal Shares
              </span>{" "}
              Fuels Success
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Revolutionizing crowdfunding by removing funding blockages. List
              your project, prove your vision, and let us handle investors while
              you build.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="group bg-white rounded-2xl p-8 shadow-2xl hover:shadow-3xl border border-gray-100 hover:border-yellow-200 transition-all duration-500 hover:scale-105 transform"
              >
                <div
                  className={`w-16 h-16 bg-gradient-to-r ${benefit.gradient} rounded-2xl flex items-center justify-center text-2xl mb-6 group-hover:scale-110 transition-transform duration-300`}
                >
                  {benefit.icon}
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  {benefit.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {benefit.description}
                </p>

                {/* Hover effect line */}
                <div className="w-0 group-hover:w-full h-0.5 bg-gradient-to-r from-yellow-400 to-amber-500 transition-all duration-500 mt-4"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vetting Process Section */}
      <section
        id="vetting"
        ref={(el) => setSectionRef(el, "vetting")}
        className="py-20 bg-gradient-to-br from-amber-50 to-yellow-50 relative"
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
              Our{" "}
              <span className="bg-gradient-to-r from-yellow-500 to-amber-600 bg-clip-text text-transparent">
                Vetting Process
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We only list projects that inspire trust and deliver value. Our
              rigorous vetting ensures your innovation stands out.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {/* Connecting Line */}
            <div className="hidden lg:block absolute top-20 left-8 right-8 h-0.5 bg-gradient-to-r from-yellow-300 to-amber-400 transform -translate-y-1/2"></div>

            {vettingSteps.map((step, index) => (
              <div key={index} className="relative group">
                <div className="bg-white rounded-2xl p-8 shadow-2xl border border-amber-100 hover:shadow-3xl transition-all duration-500 hover:scale-105 transform text-center relative z-10">
                  <div className="w-20 h-20 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-2xl flex items-center justify-center text-2xl font-bold text-white mb-6 mx-auto shadow-lg group-hover:scale-110 transition-transform duration-300">
                    {step.icon}
                  </div>
                  <div className="text-sm font-semibold text-yellow-600 mb-2">
                    STEP {step.step}
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-4">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section
        id="comparison"
        ref={(el) => setSectionRef(el, "comparison")}
        className="py-20 bg-white relative"
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
              The{" "}
              <span className="bg-gradient-to-r from-yellow-500 to-amber-600 bg-clip-text text-transparent">
                Better Way
              </span>{" "}
              Forward
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Traditional funding drains your time, health, and mind. Eternal
              Shares removes barriers so you can focus on your dream.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Traditional Methods */}
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-gray-800 text-center mb-8">
                Traditional Methods
              </h3>
              {comparisons
                .filter((item) => item.type === "negative")
                .map((item, index) => (
                  <div
                    key={index}
                    className="bg-gradient-to-br from-red-50 to-orange-50 border border-red-200 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 group"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                        {item.icon}
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-red-800">
                          {item.title}
                        </h4>
                        <p className="text-red-600 text-sm mt-1">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            {/* Eternal Shares */}
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-gray-800 text-center mb-8">
                Eternal Shares
              </h3>
              {comparisons
                .filter((item) => item.type === "positive")
                .map((item, index) => (
                  <div
                    key={index}
                    className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 group relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-20 h-20 bg-green-200 rounded-full -translate-y-10 translate-x-10 opacity-20"></div>
                    <div className="flex items-center space-x-4 relative z-10">
                      <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                        {item.icon}
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-green-800">
                          {item.title}
                        </h4>
                        <p className="text-green-600 text-sm mt-1">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

              {/* Success Metric */}
              <div className="bg-gradient-to-r from-yellow-400 to-amber-500 rounded-2xl p-6 text-center text-white shadow-2xl mt-8">
                <div className="text-3xl font-bold mb-2">95%</div>
                <div className="text-lg font-semibold">
                  Success Rate for Vetted Projects
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Revolution Section */}
      <section
        id="revolution"
        ref={(el) => setSectionRef(el, "revolution")}
        className="py-20 bg-gradient-to-br from-gray-900 to-black relative overflow-hidden"
      >
        {/* Animated Background */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/20 to-amber-500/20 animate-pulse"></div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Join the{" "}
              <span className="bg-gradient-to-r from-yellow-300 to-amber-400 bg-clip-text text-transparent">
                Crowdfunding Revolution
              </span>
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Investors worldwide seek projects with{" "}
              <span className="text-yellow-300 font-semibold">
                10-20%+ returns
              </span>{" "}
              to beat inflation. We connect you to this demand.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {revolutionBenefits.map((benefit, index) => (
              <div
                key={index}
                className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8 text-center hover:bg-white/20 transition-all duration-500 group"
              >
                <div className="text-4xl font-bold text-yellow-300 mb-4 group-hover:scale-110 transition-transform duration-300">
                  {benefit.stat}
                </div>
                <h3 className="text-xl font-bold text-white mb-4">
                  {benefit.title}
                </h3>
                <p className="text-gray-300 leading-relaxed">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>

          {/* Bottom CTA */}
          <div className="text-center mt-16">
            <div className="bg-gradient-to-r from-yellow-400/10 to-amber-500/10 border border-yellow-400/20 rounded-2xl p-8 max-w-2xl mx-auto backdrop-blur-sm">
              <h3 className="text-2xl font-bold text-white mb-4">
                Ready to Start Your Journey?
              </h3>
              <p className="text-gray-300 mb-6">
                Funds shouldn't block your dreams. List with Eternal Shares and
                join the revolution.
              </p>
              <button
                onClick={handleListProject}
                className="inline-flex items-center justify-center bg-gradient-to-r from-yellow-400 to-amber-500 text-gray-900 px-8 py-4 rounded-2xl font-bold text-lg shadow-2xl hover:shadow-yellow-500/25 transition-all duration-300 hover:scale-105 transform"
              >
                Start Listing Now
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section
        id="cta"
        ref={(el) => setSectionRef(el, "cta")}
        className="py-20 bg-gradient-to-br from-yellow-400 to-amber-500 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-black/5"></div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Start Your <span className="text-white">Revolution</span> Today
          </h2>
          <p className="text-xl text-gray-800 mb-8 max-w-2xl mx-auto">
            Don't let funding barriers stop you. List your project, pass our
            vetting, and build a future of financial freedom.
          </p>

          <div className="flex justify-center items-center">
            <button
              onClick={handleListProject}
              className="bg-gray-900 text-white px-12 py-5 rounded-2xl font-bold text-xl shadow-2xl hover:shadow-gray-900/25 transition-all duration-300 hover:scale-105 transform"
            >
              Get Started Free
            </button>
          </div>

          {/* Trust Indicators */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl mx-auto mt-16">
            {[
              { text: "Secure Platform", icon: "🔒" },
              { text: "24/7 Support", icon: "💬" },
              { text: "Global Reach", icon: "🌐" },
              { text: "No Hidden Fees", icon: "💎" },
            ].map((item, index) => (
              <div key={index} className="text-center">
                <div className="text-2xl mb-2">{item.icon}</div>
                <div className="text-gray-800 font-semibold">{item.text}</div>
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

export default WhyFounders;
