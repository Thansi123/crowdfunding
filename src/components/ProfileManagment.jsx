import React, { useEffect, useState } from "react";
import AuthApiService from "../api/AuthApiService";

const ProfileManagment = () => {
  const [data, setData] = useState(null);
  const [projects, setProjects] = useState(null);
  const [showModal, setShowModal] = useState(false);
    const [selectedInvestor, setSelectedInvestor] = useState(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const fetchInvestor = async () => {
      const response = await AuthApiService.adminGetInvestors();
      setData(response.investors);
    };

    fetchInvestor();
  }, []);

  const handleClick = async (email, investorName) => {
    try {
      setLoading(true);
      setShowModal(true);
      setSelectedInvestor(investorName);
      const response = await AuthApiService.getAdminInvestorStats(email);
      console.log("savad check stats", response);
      setProjects(response.projects);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setProjects(null);
    setSelectedInvestor(null);
  };
  return (
    <>
      <div className="w-full bg-white rounded-xl p-6 shadow-md">
        <h2 className="text-xl font-semibold mb-4">Investor list</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-200 rounded-lg">
            <tr className="bg-gray-100">
              <th className="p-3 text-left font-medium">Name</th>
              <th className="p-3 text-left font-medium">Country</th>
              <th className="p-3 text-left font-medium">Email</th>
              <th className="p-3 text-left font-medium">Mobile</th>
            </tr>

            {data ? (
              data.map((item, index) => (
                <tr
                  key={index}
                  className="border-t hover:bg-gray-50 transition"
                  onClick={() => handleClick(item.email)}
                >
                  <td className="p-3">{item.full_name || "-"}</td>
                  <td className="p-3">{item.country || "-"}</td>
                  <td className="p-3">{item.email || "-"}</td>
                  <td className="p-3">{item.mobile || "-"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="4"
                  className="text-center p-4 text-lg font-semibold text-gray-500"
                >
                  No investor found
                </td>
              </tr>
            )}
          </table>
        </div>
      </div>
       {/* 🎨 STYLED MODAL */}
      {showModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden m-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-yellow-600 to-yellow-700 p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Investment Portfolio</h2>
                  <p className="text-blue-100 mt-1">
                    {selectedInvestor || "Investor Details"}
                  </p>
                </div>
                <button
                  onClick={closeModal}
                  className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-all duration-200"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
                </div>
              ) : projects && projects.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {projects.map((item, index) => (
                    <div
                      key={index}
                      className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-5 shadow-md hover:shadow-xl transition-all duration-300 border border-blue-100"
                    >
                      {/* Project Title */}
                      <h3 className="text-lg font-bold text-gray-800 mb-4 line-clamp-2">
                        {item.project_title}
                      </h3>

                      {/* Investment Details */}
                      <div className="space-y-3">
                        {/* Initial Investment */}
                      

                        {/* Total Invested */}
                        <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                          <span className="text-sm text-gray-600">Total Invested</span>
                          <span className="font-bold text-blue-600">
                            ${item.total_invested_in_project?.toLocaleString() || 0}
                          </span>
                        </div>

                        {/* Project Progress */}
                        <div className="p-3 bg-white rounded-lg">
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-600">Project Progress</span>
                            <span className="font-semibold text-gray-800">
                              {item.project_target_amount > 0
                                ? Math.round(
                                    (item.total_project_raised / item.project_target_amount) * 100
                                  )
                                : 0}
                              %
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-yellow-500 to-yellow-600 h-2 rounded-full transition-all duration-500"
                              style={{
                                width: `${
                                  item.project_target_amount > 0
                                    ? Math.min(
                                        (item.total_project_raised / item.project_target_amount) * 100,
                                        100
                                      )
                                    : 0
                                }%`,
                              }}
                            ></div>
                          </div>
                        </div>

                      

                    
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12">
                  <svg
                    className="w-24 h-24 text-gray-300 mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                    />
                  </svg>
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">
                    No Investments Yet
                  </h3>
                  <p className="text-gray-500 text-center">
                    This investor hasn't invested in any projects yet.
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 px-6 py-4 flex justify-end border-t">
              <button
                onClick={closeModal}
                className="px-6 py-2 bg-gradient-to-r from-yellow-600 to-yellow-700 text-white rounded-lg hover:from-yellow-700 hover:to-yellow-800 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProfileManagment;
