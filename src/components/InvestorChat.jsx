import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, User, Building, RefreshCw, MessageSquare, CheckCheck, AlertCircle } from 'lucide-react';
import AuthApiService from '../api/AuthApiService';

const InvestorMessagesChat = ({ currentUserEmail, currentUserName }) => {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [founderProfile, setFounderProfile] = useState(null);
  const [founderEmail, setFounderEmail] = useState(null);
  
  const messagesEndRef = useRef(null);
  const pollingIntervalRef = useRef(null);


 
  // Fetch investor's dashboard projects on mount
  useEffect(() => {
    if (currentUserEmail) {
      fetchInvestorProjects();
    }
  }, [currentUserEmail]);

  // Poll for messages when project is selected
  useEffect(() => {
    if (!selectedProject || !founderEmail) return;

    fetchMessages();
    pollingIntervalRef.current = setInterval(fetchMessages, 3000);

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [selectedProject, founderEmail]);

  const fetchInvestorProjects = async () => {
    setLoading(true);
    setError(null);
    
    try {
      
      const data = await AuthApiService.getInvestorDashboard();

      if (data.projects && Array.isArray(data.projects)) {
        setProjects(data.projects);
      } else {
        setProjects([]);
        setError('No projects found in your dashboard');
      }
    } catch (error) {
      console.error('❌ Error fetching projects:', error);
      setError(error.message || 'Failed to load projects');
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPublicProjectDetails = async (projectId) => {
    try {
      
      const response = await AuthApiService.getPublicProjectDetails(projectId);
      
      if (response.status !== false && response.project) {
        return response.project;
      }
      throw new Error(response.message || 'Failed to fetch project details');
    } catch (error) {
      console.error('❌ Error fetching public project details:', error);
      throw error;
    }
  };

  const fetchFounderProfile = async (founderEmailAddress) => {
    try {
      
      const data = await AuthApiService.getProfileByEmail(founderEmailAddress);
      
      if (data.status && data.data) {
        setFounderProfile({
          name: data.data.full_name || founderEmailAddress.split('@')[0],
          photo: data.data.profile_picture_url 
            ? `${process.env.REACT_APP_BACKEND_URL || 'https://eternalshares.7x7ae.com'}${data.data.profile_picture_url}`
            : null,
          email: founderEmailAddress
        });
      } else {
        // Set default profile if no data found
        setFounderProfile({
          name: founderEmailAddress?.split('@')[0] || 'Founder',
          photo: null,
          email: founderEmailAddress
        });
      }
    } catch (error) {
      console.error('❌ Error fetching founder profile:', error);
      // Set default profile on error
      setFounderProfile({
        name: founderEmailAddress?.split('@')[0] || 'Founder',
        photo: null,
        email: founderEmailAddress
      });
    }
  };

  const fetchMessages = async () => {
    if (!selectedProject || !founderEmail) return;
    
    try {
      
      
      // Use the correct chat history endpoint with counterpart email
      const data = await AuthApiService.getChatHistory(
        selectedProject.project_id, 
        founderEmail
      );
      
      
      if (data.messages && Array.isArray(data.messages)) {
        // Process messages to determine sender/receiver
        const processedMessages = data.messages.map(msg => ({
          ...msg,
          isFromInvestor: msg.sender === currentUserEmail,
          senderEmail: msg.sender,
          receiver: msg.receiver,
          message: msg.message,
          sent_at: msg.sent_at
        })).sort((a, b) => new Date(a.sent_at) - new Date(b.sent_at));

        setMessages(processedMessages);
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error('❌ Error fetching messages:', error);
      setMessages([]);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedProject || !founderEmail) return;

    const messageText = newMessage.trim();
    setSending(true);
    setError(null);
    
    try {
      const messageData = {
        email: founderEmail,
        message: messageText,
        project_id: selectedProject.project_id
      };


      await AuthApiService.sendMessageToFounder(messageData);
      
      setNewMessage('');
      
      // Immediately fetch messages to show the sent message
      setTimeout(() => {
        fetchMessages();
      }, 500);
    } catch (error) {
      console.error('❌ Error sending message:', error);
      setError(error.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleProjectSelect = async (project) => {
    setLoading(true);
    setError(null);
    
    try {
      // Fetch public project details to get founder email
      const publicProject = await fetchPublicProjectDetails(project.project_id);
      
      
      // Extract founder email from the public project data
      let foundersEmail = null;
      
      if (publicProject.founder && publicProject.founder.email) {
        foundersEmail = publicProject.founder.email;
      } else {
        throw new Error('Could not find founder email for this project. The project may not have a founder assigned.');
      }
      
      setSelectedProject({
        ...publicProject,
        project_id: project.project_id, // Ensure project_id is preserved
        project_name: publicProject.project_name || project.project_name || 'Project',
        title: publicProject.title || project.title || 'Project'
      });
      setFounderEmail(foundersEmail);
      setFounderProfile(null);
      setMessages([]);
      
      // Fetch founder profile
      await fetchFounderProfile(foundersEmail);
      
      
    } catch (error) {
      console.error('❌ Error selecting project:', error);
      setError(`Failed to load project: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      });
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleRefreshProjects = () => {
    setError(null);
    fetchInvestorProjects();
  };

  return (
    <div className="flex h-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 border-r border-gray-200 flex flex-col bg-gray-50">
        <div className="p-4 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">
          <h2 className="text-xl font-bold flex items-center">
            <MessageSquare className="mr-2" size={24} />
            Founder Messages
          </h2>
          <p className="text-sm text-yellow-100 mt-1">Select a project to chat</p>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading && !selectedProject ? (
            <div className="flex flex-col items-center justify-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500 mb-2"></div>
              <p className="text-sm text-gray-500">Loading projects...</p>
            </div>
          ) : error && projects.length === 0 ? (
            <div className="p-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <AlertCircle size={20} className="text-red-500 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-red-800 text-sm">Error Loading Projects</h4>
                    <p className="text-xs text-red-600 mt-1">{error}</p>
                    <button
                      onClick={handleRefreshProjects}
                      className="mt-2 px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600 flex items-center gap-1"
                    >
                      <RefreshCw size={14} />
                      Retry
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : projects.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Building size={40} className="mx-auto mb-2 text-gray-300" />
              <p className="font-semibold">No projects found</p>
              <p className="text-xs mt-2">Add projects to your dashboard to start chatting</p>
              <button
                onClick={handleRefreshProjects}
                className="mt-4 px-4 py-2 bg-yellow-500 text-white text-sm rounded hover:bg-yellow-600 flex items-center justify-center gap-2 mx-auto"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>
          ) : (
            projects.map((project) => (
              <button
                key={project.project_id}
                onClick={() => handleProjectSelect(project)}
                disabled={loading}
                className={`w-full p-4 border-b border-gray-200 hover:bg-white transition-colors text-left ${
                  selectedProject?.project_id === project.project_id
                    ? 'bg-white border-l-4 border-l-yellow-500'
                    : ''
                } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <Building className="text-white" size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-800 truncate">
                      {project.project_name || project.title || 'Untitled Project'}
                    </h3>
                    <p className="text-sm text-gray-500 truncate">
                      Chat with Founder
                    </p>
                  </div>
                  {loading && selectedProject?.project_id === project.project_id && (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-500"></div>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-gray-50">
        {selectedProject && founderEmail ? (
          <>
            <div className="p-4 bg-white border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center overflow-hidden">
                  {founderProfile?.photo ? (
                    <img 
                      src={founderProfile.photo}
                      alt={founderProfile.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'block';
                      }}
                    />
                  ) : (
                    <Building className="text-white" size={20} />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">
                    {selectedProject.project_name || selectedProject.title || 'Project'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {founderProfile?.name || 'Founder'}
                    {founderEmail && ` (${founderEmail})`}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={fetchMessages}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  title="Refresh messages"
                  disabled={loading}
                >
                  <RefreshCw size={20} className="text-gray-600" />
                </button>
              </div>
            </div>

            {error && (
              <div className="px-4 py-3 bg-red-50 border-b border-red-200 flex items-center justify-between">
                <div className="flex items-center space-x-2 text-red-700">
                  <AlertCircle size={20} />
                  <span className="text-sm">{error}</span>
                </div>
                <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">✕</button>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {loading && messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500 mb-4"></div>
                  <p className="text-gray-500">Loading messages...</p>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <MessageSquare size={48} className="text-gray-300 mb-2" />
                  <p>No messages yet</p>
                  <p className="text-sm mt-1">Start a conversation with the founder</p>
                </div>
              ) : (
                messages.map((msg, idx) => {
                  const isInvestor = msg.isFromInvestor;
                  return (
                    <div
                      key={idx}
                      className={`flex ${isInvestor ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-lg p-3 shadow-sm ${
                          isInvestor
                            ? 'bg-yellow-500 text-white'
                            : 'bg-white text-gray-800 border border-gray-200'
                        }`}
                      >
                        <div className="flex items-center space-x-2 mb-1">
                          {isInvestor ? (
                            <User size={14} className="text-yellow-100" />
                          ) : (
                            <Building size={14} className="text-gray-400" />
                          )}
                          <span className={`text-xs font-semibold ${
                            isInvestor ? 'text-yellow-100' : 'text-gray-600'
                          }`}>
                            {isInvestor ? 'You' : founderProfile?.name || 'Founder'}
                          </span>
                        </div>
                        <p className="break-words whitespace-pre-wrap">{msg.message}</p>
                        <div className={`flex items-center justify-end space-x-1 mt-2 text-xs ${
                          isInvestor ? 'text-yellow-100' : 'text-gray-500'
                        }`}>
                          {isInvestor && <CheckCheck size={14} />}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-white border-t border-gray-200">
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  disabled={sending || loading}
                />
                <button
                  onClick={sendMessage}
                  disabled={sending || !newMessage.trim() || loading}
                  className="p-2 bg-yellow-500 text-white rounded-full hover:bg-yellow-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  {sending ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  ) : (
                    <Send size={20} />
                  )}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <MessageSquare size={64} className="mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-semibold">Select a project to start chatting</p>
              <p className="text-sm mt-2">Choose a project from the left to view messages</p>
              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvestorMessagesChat;