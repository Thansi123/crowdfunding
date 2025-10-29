import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import asifImg from "../assets/asif.jpg";
import anyasrireddy from "../assets/anyasrireddy.jpg";
import amanulla from "../assets/amanullahali.jpg";
import AuthApiService from "../api/AuthApiService"; // Adjust path as needed

function Leadership() {
  const navigate = useNavigate();
  const [investors, setInvestors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Core team members (static data)
  const teamMembers = [
    {
      name: "Asif Azad",
      role: "CEO",
      image: asifImg,
    },
    {
      name: "Anya Sri Reddy",
      role: "Director of Operations",
      image: anyasrireddy,
    },
    {
      name: "Amanullah Ali",
      role: "Director of Technology",
      image: amanulla,
    },
  ];

  // Fetch investors data from API
  useEffect(() => {
    const fetchInvestors = async () => {
      try {
        setLoading(true);
        console.log("🔄 Fetching investors data...");

        const response = await AuthApiService.getInvestorsShowcase();

        console.log("📊 API Response:", response);

        // Handle the response structure: { investors: [], status: true }
        let investorsData = [];

        if (response.investors && Array.isArray(response.investors)) {
          investorsData = response.investors;
        } else if (response.data && Array.isArray(response.data)) {
          investorsData = response.data;
        } else if (Array.isArray(response)) {
          investorsData = response;
        }

        console.log(
          `✅ Found ${investorsData.length} investors:`,
          investorsData
        );
        setInvestors(investorsData);
      } catch (err) {
        console.error("❌ Error fetching investors:", err);
        setError(err.message || "Failed to load investor data");
      } finally {
        setLoading(false);
      }
    };

    fetchInvestors();
  }, []);

  const handleInvest = () => {
    try {
      const storedUser = localStorage.getItem("user");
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

  const handleClick = () => {
    try {
      const storedUser = localStorage.getItem("user");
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

  // Helper function to construct full image URL
  const getProfileImageUrl = (filename) => {
    if (!filename) {
      console.log("❌ No filename provided, using fallback image");
      return "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80";
    }

    // Use the correct URL pattern we discovered
    const baseUrl = "https://eternalshares.7x7ae.com";
    const imageUrl = `${baseUrl}/api/uploads/${filename}`;

    console.log("🖼️ Image URL:", imageUrl);

    return imageUrl;
  };

  // Render investor cards
  const renderInvestors = () => {
    if (loading) {
      return (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
          <p className="text-gray-600 mt-4">Loading investors...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">Unable to load investor data</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition duration-300"
          >
            Retry
          </button>
        </div>
      );
    }

    if (!investors || investors.length === 0) {
      return (
        <div className="text-center py-8">
          <p className="text-gray-600">
            No investors to display at the moment.
          </p>
        </div>
      );
    }

    return investors.map((investor, index) => (
      <div
        key={index}
        className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 transform group overflow-hidden border border-gray-100 flex flex-col h-full"
      >
        {/* Image Container - CHANGED: object-contain instead of object-cover */}
        <div className="relative overflow-hidden bg-gray-100 flex-shrink-0 h-72">
          <img
            src={getProfileImageUrl(investor.profile_picture)}
            alt={investor.name}
            className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105" // CHANGED: object-contain
            onError={(e) => {
              e.target.src =
                "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>

        {/* Content */}
        <div className="p-6 flex-grow flex flex-col">
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            {investor.name}
          </h3>
          <p className="text-yellow-600 font-semibold mb-4">Investor</p>
        </div>
      </div>
    ));
  };

  // Render team members (static data)
  const renderTeamMembers = () => {
    return teamMembers.map((member, index) => (
      <div
        key={index}
        className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 transform group overflow-hidden border border-gray-100 flex flex-col h-full"
      >
        {/* Image Container */}
        <div className="relative overflow-hidden bg-gray-100 flex-shrink-0 h-72">
          <img
            src={member.image}
            alt={member.name}
            className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              e.target.src =
                "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>

        {/* Content */}
        <div className="p-6 flex-grow flex flex-col">
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            {member.name}
          </h3>
          <p className="text-yellow-600 font-semibold mb-4">{member.role}</p>
          <p className="text-gray-600 leading-relaxed flex-grow">
            {/* Add description if needed */}
          </p>
        </div>
      </div>
    ));
  };

  return (
    <div className="bg-gray-50">
      {/* Leadership Section */}
      <section className="p-6 text-center bg-gray-50">
        <h2 className="text-2xl md:text-4xl font-bold text-gray-800 mb-6">
          Leadership
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-6xl mx-auto">
          {/* Founders Card */}
          <div className="bg-white shadow-lg rounded-lg p-8 flex flex-col justify-between h-full hover:scale-105 transition-transform duration-300">
            <div>
              <h3 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4">
                For Founders
              </h3>
              <p className="text-gray-600 mb-6">
                Share your vision and lead your startup journey with the support
                of investors. Gain access to a network of mentors, resources,
                and funding opportunities to bring your ideas to life.
              </p>
              <p className="text-gray-600">
                Take the first step towards building a successful venture with
                expert guidance and a community dedicated to innovation.
              </p>
            </div>
            <button
              onClick={handleClick}
              className="mt-6 bg-gradient-to-r from-gray-800 to-yellow-600 text-white px-6 py-3 rounded-lg shadow-lg hover:opacity-90 transition duration-300"
            >
              Start Project
            </button>
          </div>

          {/* Investors Card */}
          <div className="bg-white shadow-lg rounded-lg p-8 flex flex-col justify-between h-full hover:scale-105 transition-transform duration-300">
            <div>
              <h3 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4">
                For Investors
              </h3>
              <p className="text-gray-600 mb-6">
                Lead the future by investing in innovative and verified
                projects. Explore a curated selection of startups with high
                growth potential and detailed insights.
              </p>
              <p className="text-gray-600">
                Diversify your portfolio with opportunities vetted by industry
                experts, ensuring sustainable returns and impactful investments.
              </p>
            </div>
            <button
              onClick={ handleInvest}
              className="mt-6 bg-gradient-to-r from-gray-800 to-yellow-600 text-white px-6 py-3 rounded-lg shadow-lg hover:opacity-90 transition duration-300"
            >
              Invest Now
            </button>
          </div>
        </div>
      </section>

      {/* Team Members Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              Meet Our Leadership Team
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Experienced professionals dedicated to driving innovation and
              creating opportunities for founders and investors in the UAE
              market.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {renderTeamMembers()}
          </div>
        </div>
      </section>

      {/* Investors Showcase Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              Our Investors
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Meet the visionary investors who have successfully funded
              innovative projects and are driving growth in the startup
              ecosystem.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {renderInvestors()}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center">
            <div className="bg-gradient-to-r from-gray-800 to-yellow-700 rounded-2xl p-8 max-w-4xl mx-auto text-white">
              <h3 className="text-2xl md:text-3xl font-bold mb-4">
                Join Our Growing Community
              </h3>
              <p className="text-gray-200 mb-6 max-w-2xl mx-auto">
                Whether you're a founder with a vision or an investor seeking
                opportunities, our team is here to support your journey to
                success.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={ handleClick}
                  className="bg-white text-gray-800 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition duration-300"
                >
                  Start Your Project
                </button>
                <button
                  onClick={ handleInvest}
                  type="button"
                  className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-gray-800 transition duration-300"
                >
                  Explore Investments
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Leadership;
