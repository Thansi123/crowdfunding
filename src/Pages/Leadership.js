import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import asifImg from "../assets/asifaa.jpg";
import anyasrireddy from "../assets/anyasrireddy.jpg";
import amanulla from "../assets/amanullahali.jpg";
import AuthApiService from "../api/AuthApiService"; // Adjust path as needed

function Leadership() {
  const navigate = useNavigate();
  const [investors, setInvestors] = useState([]);
  const [galleryData, setGalleryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [galleryLoading, setGalleryLoading] = useState(true);
  const [error, setError] = useState(null);
  const [galleryError, setGalleryError] = useState(null);
  const [showAllInvestors, setShowAllInvestors] = useState(false);
  const [expandedSeason, setExpandedSeason] = useState(null);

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

  // Fetch gallery photos

  // Fetch gallery photos - IMPROVED VERSION (with normalized event names)
  useEffect(() => {
    const fetchGalleryPhotos = async () => {
      try {
        setGalleryLoading(true);
        console.log('🖼️ Fetching gallery photos...');

        const response = await AuthApiService.getGalleryPhotos();

        console.log('🖼️ Gallery API Response:', response);

        // Handle the complex nested structure from the API
        let processedGalleryData = [];

        if (response.gallery && typeof response.gallery === 'object') {
          // Process each season
          Object.entries(response.gallery).forEach(([seasonKey, seasonData]) => {
            // Check if seasonData has episodes nested inside
            if (seasonData && typeof seasonData === 'object') {
              // Process each episode in the season
              Object.entries(seasonData).forEach(([episodeKey, episodeData]) => {
                if (episodeData && typeof episodeData === 'object' && episodeData.image_paths) {
                  // Normalize season name
                  const normalizedSeason = episodeData.season
                    ? episodeData.season.trim().toLowerCase().replace(/\s+/g, ' ')
                    : seasonKey.trim().toLowerCase().replace(/\s+/g, ' ');

                  // Normalize episode name
                  const normalizedEpisode = episodeData.episode
                    ? episodeData.episode
                      .trim()
                      .toLowerCase()
                      .replace(/\s+/g, ' ')
                      .replace(/^episode\s*/i, 'episode ')
                    : episodeKey.trim().toLowerCase().replace(/\s+/g, ' ').replace(/^episode\s*/i, 'episode ');

                  // Normalize event name - handle variations like "Qitaah Launch", "qitaah launch", "Qitaah launch"
                  const normalizedEvent = episodeData.event_name
                    ? episodeData.event_name.trim().toLowerCase().replace(/\s+/g, ' ')
                    : 'Event';

                  // Format display names
                  const displaySeason = normalizedSeason
                    .split(' ')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ');

                  const displayEpisode = normalizedEpisode
                    .split(' ')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ');

                  const displayEvent = normalizedEvent
                    .split(' ')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ');

                  processedGalleryData.push({
                    id: episodeData.id || `${seasonKey}-${episodeKey}`,
                    season: displaySeason,
                    normalizedSeason: normalizedSeason,
                    episode: displayEpisode,
                    normalizedEpisode: normalizedEpisode,
                    event_name: displayEvent,
                    normalizedEvent: normalizedEvent, // For grouping events
                    image_paths: episodeData.image_paths || [],
                    created_at: episodeData.created_at
                  });
                }
              });
            }
          });
        }

        console.log(`✅ Processed ${processedGalleryData.length} gallery episodes:`, processedGalleryData);
        setGalleryData(processedGalleryData);

      } catch (err) {
        console.error("❌ Error fetching gallery photos:", err);
        setGalleryError(err.message || "Failed to load gallery photos");
      } finally {
        setGalleryLoading(false);
      }
    };

    fetchGalleryPhotos();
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

  // Helper function to construct gallery image URL
  // Helper function to construct gallery image URL - FIXED VERSION
  const getGalleryImageUrl = (imagePath) => {
    if (!imagePath) {
      return "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80";
    }

    const baseUrl = process.env.REACT_APP_BACKEND_URL || 'https://eternalshares.7x7ae.com';

    // Handle different image path formats
    if (imagePath.startsWith('http')) {
      return imagePath;
    } else if (imagePath.startsWith('/uploads/')) {
      // Your API returns paths like "/uploads/projects/investorimage.jpg"
      return `${baseUrl}${imagePath}`;
    } else if (imagePath.startsWith('/')) {
      return `${baseUrl}${imagePath}`;
    } else {
      // If path doesn't start with /, add it
      return `${baseUrl}/${imagePath}`;
    }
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

  // Toggle season expansion
  const toggleSeason = (seasonId) => {
    setExpandedSeason(expandedSeason === seasonId ? null : seasonId);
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

  // Render gallery section

  // Render gallery section - FIXED VERSION (grouped episodes)
  const renderGallery = () => {
    if (galleryLoading) {
      return (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
          <p className="text-gray-600 mt-4">Loading gallery photos...</p>
        </div>
      );
    }

    if (galleryError) {
      return (
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">Unable to load gallery photos</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition duration-300"
          >
            Retry
          </button>
        </div>
      );
    }

    if (!galleryData || galleryData.length === 0) {
      return (
        <div className="text-center py-8">
          <p className="text-gray-600">
            No gallery photos to display at the moment.
          </p>
        </div>
      );
    }

    // Helper function to extract episode number from episode name
    const extractEpisodeNumber = (episodeName) => {
      if (!episodeName) return 0;

      // Try to extract number from strings like "Episode 1", "episode 2", "Episode1", etc.
      const match = episodeName.toString().match(/\d+/);
      return match ? parseInt(match[0], 10) : 0;
    };


    const seasons = galleryData.reduce((acc, episode) => {
      const seasonName = episode.normalizedSeason || episode.season || 'Uncategorized';
      const episodeName = episode.normalizedEpisode || episode.episode || 'Uncategorized Episode';

      if (!acc[seasonName]) {
        acc[seasonName] = {};
      }

      if (!acc[seasonName][episodeName]) {
        acc[seasonName][episodeName] = {
          displayName: episode.episode,
          normalizedEpisode: episode.normalizedEpisode, // Keep for sorting
          episodeNumber: extractEpisodeNumber(episode.episode), // Extract number for sorting
          events: []
        };
      }

      // Add event to the episode's events array
      const eventData = {
        displayName: episode.event_name,
        normalizedEvent: episode.normalizedEvent,
        image_paths: episode.image_paths || [],
        created_at: episode.created_at
      };

      // Check if this event already exists in the episode
      const existingEventIndex = acc[seasonName][episodeName].events.findIndex(
        event => event.normalizedEvent === episode.normalizedEvent
      );

      if (existingEventIndex === -1) {
        // Event doesn't exist, add it
        acc[seasonName][episodeName].events.push(eventData);
      } else {
        // Event exists, merge image paths
        acc[seasonName][episodeName].events[existingEventIndex].image_paths = [
          ...new Set([
            ...acc[seasonName][episodeName].events[existingEventIndex].image_paths,
            ...episode.image_paths
          ])
        ];
      }

      return acc;
    }, {});



    return (
      <div className="max-w-7xl mx-auto">
        {Object.entries(seasons).map(([seasonName, episodesObj]) => (
          <div key={seasonName} className="mb-8">
            {/* Season Card - Click to open modal */}
            <div
              className="bg-white rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105 transform"
              onClick={() => toggleSeason(seasonName)}
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">
                    {galleryData.find(ep => ep.normalizedSeason === seasonName)?.season || seasonName}
                  </h3>
                  <p className="text-gray-600 mt-2">
                    {Object.keys(episodesObj).length} episode{Object.keys(episodesObj).length !== 1 ? 's' : ''} •
                    Click to view all episodes and photos
                  </p>
                </div>
                <div className="text-2xl text-yellow-600 font-bold">
                  →
                </div>
              </div>
            </div>

            {/* Modal/Popup for Season */}
            {expandedSeason === seasonName && (
              <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] flex flex-col">
                  {/* Modal Header */}
                  <div className="bg-gray-800 text-white p-6 flex justify-between items-center flex-shrink-0">
                    <div>
                      <h2 className="text-3xl font-bold">
                        {galleryData.find(ep => ep.normalizedSeason === seasonName)?.season || seasonName} - All Episodes
                      </h2>
                      <p className="text-gray-300 mt-2">
                        {Object.keys(episodesObj).length} episode{Object.keys(episodesObj).length !== 1 ? 's' : ''} available
                      </p>
                    </div>
                    <button
                      onClick={() => setExpandedSeason(null)}
                      className="text-white hover:text-yellow-400 text-2xl font-bold bg-gray-700 hover:bg-gray-600 w-10 h-10 rounded-full flex items-center justify-center transition duration-300 flex-shrink-0 ml-4"
                    >
                      ×
                    </button>
                  </div>
                  {/* Modal Content - Scrollable area */}
                  <div className="flex-1 overflow-y-auto p-6">
                    <div className="space-y-8">
                      {Object.entries(episodesObj)
                        // Convert to array and sort by episode number
                        .map(([episodeName, episodeData]) => ({
                          episodeName,
                          episodeData,
                          episodeNumber: episodeData.episodeNumber || extractEpisodeNumber(episodeName)
                        }))
                        .sort((a, b) => a.episodeNumber - b.episodeNumber) // Sort by episode number
                        .map(({ episodeName, episodeData }, episodeIndex) => (
                          <div key={episodeName} className="border-2 border-gray-200 rounded-xl p-6 bg-gray-50">
                            {/* Episode Header */}
                            <div className="mb-6">
                              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                                {episodeData.displayName}
                              </h3>
                              <p className="text-gray-600 text-sm mb-4">
                                {episodeData.events.length} event{episodeData.events.length !== 1 ? 's' : ''} in this episode
                              </p>
                            </div>

                            {/* Events within this Episode - You can also sort events by date if needed */}
                            {episodeData.events
                              .sort((a, b) => new Date(a.created_at) - new Date(b.created_at)) // Sort events by date
                              .map((event, eventIndex) => (
                                <div key={eventIndex} className="mb-6 last:mb-0">
                                  {/* Event Header */}
                                  <div className="mb-4">
                                    <p className="text-yellow-600 font-semibold text-lg">
                                      {event.displayName}
                                    </p>
                                    {event.created_at && (
                                      <p className="text-gray-500 text-sm mt-1">
                                        Date: {new Date(event.created_at).toLocaleDateString()}
                                      </p>
                                    )}
                                  </div>

                                  {/* Event Images */}
                                  {event.image_paths && event.image_paths.length > 0 ? (
                                    <div>
                                      <h4 className="text-lg font-semibold text-gray-700 mb-4">
                                        Photos ({event.image_paths.length})
                                      </h4>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                        {event.image_paths.map((imagePath, imgIndex) => (
                                          <div
                                            key={imgIndex}
                                            className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105 transform group"
                                          >
                                            <div className="aspect-w-16 aspect-h-12">
                                              <img
                                                src={getGalleryImageUrl(imagePath)}
                                                alt={`${event.displayName} - ${episodeData.displayName} - Image ${imgIndex + 1}`}
                                                className="w-full h-48 object-cover group-hover:scale-110 transition duration-500"
                                                onError={(e) => {
                                                  console.error(`❌ Failed to load image: ${imagePath}`);
                                                  const placeholders = [
                                                    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
                                                    "https://images.unsplash.com/photo-1518837695005-2083093ee35b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
                                                    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80"
                                                  ];
                                                  e.target.src = placeholders[imgIndex % placeholders.length];
                                                }}
                                              />
                                            </div>
                                            <div className="p-3">
                                              <p className="text-xs text-gray-500 font-medium">
                                                Image {imgIndex + 1}
                                              </p>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="text-center py-4 bg-white rounded-lg border-2 border-dashed border-gray-300">
                                      <p className="text-gray-500">No images available for this event</p>
                                    </div>
                                  )}
                                </div>
                              ))}
                          </div>
                        ))}
                    </div>
                  </div>
                  {/* Modal Footer - Always visible at bottom */}
                  <div className="bg-gray-100 p-4 flex justify-end border-t border-gray-300 flex-shrink-0">
                    {/* <button
                      onClick={() => setExpandedSeason(null)}
                      className="bg-yellow-600 hover:bg-yellow-700 text-white px-8 py-3 rounded-lg font-semibold transition duration-300 shadow-md hover:shadow-lg"
                    >
                      Close Gallery
                    </button> */}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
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

      {/* Gallery Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              Event Gallery
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Explore photos from our events, launches, and community gatherings.
            </p>
          </div>

          {renderGallery()}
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
