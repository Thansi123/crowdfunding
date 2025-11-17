import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import asifImg from "../assets/asifaa.jpg";
import anyasrireddy from "../assets/anyasrireddy.jpg";
import amanulla from "../assets/amanullahali.jpg";
import AuthApiService from "../api/AuthApiService"; // Adjust path as needed

function Leadership() {
  const navigate = useNavigate();
  const [investors, setInvestors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAllInvestors, setShowAllInvestors] = useState(false);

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
        console.log(' Fetching investors data...');

        const response = await AuthApiService.getInvestorsShowcase();

        console.log(' API Response:', response);

        // Handle the response structure: { investors: [], status: true }
        let investorsData = [];

        if (response.investors && Array.isArray(response.investors)) {
          investorsData = response.investors;
        } else if (response.data && Array.isArray(response.data)) {
          investorsData = response.data;
        } else if (Array.isArray(response)) {
          investorsData = response;
        }

        console.log(`✅ Found ${investorsData.length} investors:`, investorsData);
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
    const baseUrl = process.env.REACT_APP_BACKEND_URL;
    const imageUrl = `${baseUrl}/api/uploads/${filename}`;

    console.log('Image URL:', imageUrl);

    return imageUrl;
  };

  // Get limited investors for initial display (first 3)
  const getLimitedInvestors = () => {
    return investors.slice(0, 3);
  };

  // Get investors to display based on showAllInvestors state
  const getDisplayInvestors = () => {
    return showAllInvestors ? investors : getLimitedInvestors();
  };

  // Toggle view all investors
  const toggleViewAllInvestors = () => {
    setShowAllInvestors(!showAllInvestors);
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

    const displayInvestors = getDisplayInvestors();

    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {displayInvestors.map((investor, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 transform group overflow-hidden border border-gray-100 flex flex-col h-full"
            >
              {/* Circular Image Only - No Rectangle Container */}
              <div className="flex items-center justify-center p-8 pb-6">
                <div className="w-48 h-48 rounded-full overflow-hidden shadow-lg group-hover:shadow-xl transition-all duration-500 group-hover:scale-110">
                  <img
                    src={getProfileImageUrl(investor.profile_picture)}
                    alt={investor.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80";
                    }}
                  />
                </div>
              </div>

              {/* Content */}
              <div className="p-6 flex-grow flex flex-col text-center">
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  {investor.name}
                </h3>
              </div>
            </div>
          ))}
        </div>

        {/* View All Button - Only show if there are more than 3 investors */}
        {investors.length > 3 && (
          <div className="text-center mt-12">
            <button
              onClick={toggleViewAllInvestors}
              className="bg-yellow-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-yellow-700 transition duration-300"
            >
              {showAllInvestors ? 'Show Less' : `View All Investors (${investors.length})`}
            </button>
          </div>
        )}
      </>
    );
  };

  // Render team members (static data)
  const renderTeamMembers = () => {
    return teamMembers.map((member, index) => (
      <div
        key={index}
        className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 transform group overflow-hidden border border-gray-100 flex flex-col h-full"
      >
        {/* Image Container */}
        {/* Circular Image Only - No Rectangle Container */}
        <div className="flex items-center justify-center p-8 pb-6">
          <div className="w-48 h-48 rounded-full overflow-hidden shadow-lg group-hover:shadow-xl transition-all duration-500 group-hover:scale-110">
            <img
              src={member.image}
              alt={member.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80";
              }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-6 flex-grow flex flex-col text-center">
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
      {/* Team Members Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              Meet Our Leadership Team
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Experienced professionals dedicated to driving innovation and creating
              opportunities for founders and investors in the World-Wide market.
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
              Meet the visionary investors who have successfully funded innovative
              projects and are driving growth in the startup ecosystem.
            </p>
          </div>

          {renderInvestors()}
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
                Whether you're a founder with a vision or an investor seeking opportunities,
                our team is here to support your journey to success.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => navigate("/projects")}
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
