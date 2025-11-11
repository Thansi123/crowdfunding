import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, User, Building, RefreshCw, MessageSquare, CheckCheck, Users, AlertCircle, ArrowLeft } from 'lucide-react';
import AuthApiService from '../api/AuthApiService';

const FounderInvestorChat = ({ currentUserEmail, currentUserName }) => {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [investors, setInvestors] = useState([]);
  const [selectedInvestor, setSelectedInvestor] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [investorProfiles, setInvestorProfiles] = useState({});
  
  const messagesEndRef = useRef(null);
  const pollingIntervalRef = useRef(null);



  // Fetch founder's projects on mount
  useEffect(() => {
    if (currentUserEmail) {
      fetchFounderProjects();
    }
  }, [currentUserEmail]);

  // Poll for messages when project and investor are selected
  useEffect(() => {
    if (!selectedProject || !selectedInvestor) return;

    fetchMessages();
    pollingIntervalRef.current = setInterval(fetchMessages, 3000);

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [selectedProject, selectedInvestor]);

  const fetchFounderProjects = async () => {
    setLoading(true);
    setError(null);
    
    try {
      
      const data = await AuthApiService.getProjects(currentUserEmail);

      if (data.projects && Array.isArray(data.projects)) {
        setProjects(data.projects);
      } else {
        setProjects([]);
      }
    } catch (error) {
      console.error('❌ Error fetching projects:', error);
      setError('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const fetchProjectInvestors = async (projectId) => {
    setLoading(true);
    setError(null);
    
    try {
      
      // Fetch project details to get investors
      const data = await AuthApiService.getProjectDetails(projectId);

      if (data.project && data.project.investors && data.project.investors.length > 0) {
        
        // ✅ DEDUPLICATE INVESTORS BY EMAIL - Aggregate amounts and shares
        const investorMap = new Map();
        
        data.project.investors.forEach(inv => {
          const email = inv.email;
          
          if (investorMap.has(email)) {
            // Investor exists - aggregate amounts and shares
            const existing = investorMap.get(email);
            existing.amount += parseFloat(inv.amount_invested || 0);
            existing.shares += parseFloat(inv.share_percentage || 0);
          } else {
            // New investor
            investorMap.set(email, {
              email: email,
              name: inv.full_name || email.split('@')[0],
              amount: parseFloat(inv.amount_invested || 0),
              shares: parseFloat(inv.share_percentage || 0),
              lastMessage: null,
              lastMessageTime: null
            });
          }
        });
        
        const uniqueInvestors = Array.from(investorMap.values());
        
        setInvestors(uniqueInvestors);
        
        // Fetch profiles and last messages for each unique investor
        uniqueInvestors.forEach(investor => {
          fetchInvestorProfile(investor.email);
          fetchLastMessage(projectId, investor.email);
        });
      } else {
        console.log(' No investors found for this project');
        setInvestors([]);
        setError(null); // Don't show error, just empty state
      }
    } catch (error) {
      console.error(' Error fetching investors:', error);
      setError('Failed to load investors');
      setInvestors([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchLastMessage = async (projectId, investorEmail) => {
    try {
      const data = await AuthApiService.getChatHistory(projectId);
      
      if (data.messages && data.messages.length > 0) {
        // Find last message between founder and this investor
        const relevantMessages = data.messages.filter(msg => 
          (msg.sender === currentUserEmail && msg.receiver === investorEmail) ||
          (msg.sender === investorEmail && msg.receiver === currentUserEmail)
        ).sort((a, b) => new Date(b.sent_at) - new Date(a.sent_at));
        
        if (relevantMessages.length > 0) {
          const lastMsg = relevantMessages[0];
          
          setInvestors(prev => prev.map(inv => 
            inv.email === investorEmail 
              ? { ...inv, lastMessage: lastMsg.message, lastMessageTime: lastMsg.sent_at }
              : inv
          ));
        }
      }
    } catch (error) {
      console.error('❌ Error fetching last message:', error);
    }
  };

  const fetchInvestorProfile = async (email) => {
    try {
      const data = await AuthApiService.getProfileByEmail(email);
      
      if (data.status && data.data) {
        setInvestorProfiles(prev => ({
          ...prev,
          [email]: {
            name: data.data.full_name || email.split('@')[0],
            photo: data.data.profile_picture_url 
              ? `${process.env.REACT_APP_BACKEND_URL || 'https://eternalshares.7x7ae.com'}${data.data.profile_picture_url}`
              : null
          }
        }));
        
        // Update investor name in list
        setInvestors(prev => prev.map(inv => 
          inv.email === email 
            ? { ...inv, name: data.data.full_name || inv.name }
            : inv
        ));
      }
    } catch (error) {
      console.error('❌ Error fetching investor profile:', error);
      setInvestorProfiles(prev => ({
        ...prev,
        [email]: {
          name: email.split('@')[0],
          photo: null
        }
      }));
    }
  };

  const fetchMessages = async () => {
  if (!selectedProject || !selectedInvestor) return;
  
  try {
    
    
    // Use the correct chat history endpoint with counterpart email
    const data = await AuthApiService.getChatHistory(
      selectedProject.project_id, 
      selectedInvestor.email
    );
    
    
    if (data.messages && Array.isArray(data.messages)) {
      // Process messages to determine sender/receiver
      const processedMessages = data.messages.map(msg => ({
        ...msg,
        isFromFounder: msg.sender === currentUserEmail,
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
    if (!newMessage.trim() || !selectedInvestor || !selectedProject) return;

    const messageText = newMessage.trim();
    setSending(true);
    setError(null);
    
    try {
      const messageData = {
        email: selectedInvestor.email,
        message: messageText,
        project_id: selectedProject.project_id
      };


      await AuthApiService.sendMessageToInvestor(messageData);
      
      setNewMessage('');
      
      // Immediately fetch messages to show the sent message
      setTimeout(() => {
        fetchMessages();
      }, 500);
      
      // Update last message in investor list
      setInvestors(prev => prev.map(inv => 
        inv.email === selectedInvestor.email 
          ? { ...inv, lastMessage: messageText, lastMessageTime: new Date().toISOString() }
          : inv
      ));
    } catch (error) {
      console.error('❌ Error sending message:', error);
      setError(error.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleSelectProject = (project) => {
    setSelectedProject(project);
    setSelectedInvestor(null);
    setInvestors([]);
    setMessages([]);
    setError(null);
    fetchProjectInvestors(project.project_id);
  };

  const handleSelectInvestor = (investor) => {
    setSelectedInvestor(investor);
    setMessages([]);
    setError(null);
    
    if (!investorProfiles[investor.email]) {
      fetchInvestorProfile(investor.email);
    }
  };

  const handleBack = () => {
    if (selectedInvestor) {
      setSelectedInvestor(null);
      setMessages([]);
    } else if (selectedProject) {
      setSelectedProject(null);
      setInvestors([]);
      setMessages([]);
    }
    setError(null);
  };

  const getInvestorDisplayInfo = (email) => {
    const profile = investorProfiles[email];
    const investor = investors.find(inv => inv.email === email);
    return {
      name: profile?.name || investor?.name || email.split('@')[0],
      photo: profile?.photo || null
    };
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

  return (
    <div className="flex h-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 border-r border-gray-200 flex flex-col bg-gray-50">
        <div className="p-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <div className="flex items-center justify-between mb-2">
            {(selectedProject || selectedInvestor) && (
              <button
                onClick={handleBack}
                className="p-1 hover:bg-white/20 rounded-full transition-colors"
              >
                <ArrowLeft size={20} />
              </button>
            )}
            <h2 className="text-xl font-bold flex items-center flex-1 ml-2">
              <MessageSquare className="mr-2" size={24} />
              Investor Messages
            </h2>
          </div>
          <p className="text-sm text-blue-100">
            {!selectedProject ? 'Select a project' : 
             !selectedInvestor ? 'Select an investor' : 
             'Chat with investor'}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-2"></div>
              <p className="text-sm text-gray-500">Loading...</p>
            </div>
          ) : !selectedProject ? (
            projects.length === 0 ? (
              <div className="p-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <Building size={40} className="mx-auto mb-2 text-yellow-400" />
                  <p className="text-center font-semibold text-gray-700">No projects found</p>
                  <button
                    onClick={fetchFounderProjects}
                    className="mt-4 w-full px-4 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 flex items-center justify-center gap-2"
                  >
                    <RefreshCw size={16} />
                    Refresh
                  </button>
                </div>
              </div>
            ) : (
              projects.map((project) => (
                <button
                  key={project.project_id}
                  onClick={() => handleSelectProject(project)}
                  className="w-full p-4 border-b border-gray-200 hover:bg-white transition-colors text-left"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <Building className="text-white" size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-800 truncate">
                        {project.title || project.project_name || 'Untitled Project'}
                      </h3>
                    </div>
                  </div>
                </button>
              ))
            )
          ) : (
            investors.length === 0 ? (
              <div className="p-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <Users size={40} className="mx-auto mb-2 text-yellow-400" />
                  <p className="text-center font-semibold text-gray-700">No investors yet</p>
                  <p className="text-center text-xs text-gray-500 mt-2">
                    Wait for investors to invest in this project
                  </p>
                  <button
                    onClick={() => fetchProjectInvestors(selectedProject.project_id)}
                    className="mt-4 w-full px-4 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 flex items-center justify-center gap-2"
                  >
                    <RefreshCw size={16} />
                    Refresh
                  </button>
                </div>
              </div>
            ) : (
              investors.map((investor) => {
                const displayInfo = getInvestorDisplayInfo(investor.email);
                return (
                  <button
                    key={investor.email}
                    onClick={() => handleSelectInvestor(investor)}
                    className={`w-full p-4 border-b border-gray-200 hover:bg-white transition-colors text-left ${
                      selectedInvestor?.email === investor.email ? 'bg-white border-l-4 border-l-blue-500' : ''
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {displayInfo.photo ? (
                          <img 
                            src={displayInfo.photo} 
                            alt={displayInfo.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.parentElement.innerHTML = `<svg class="text-white" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>`;
                            }}
                          />
                        ) : (
                          <User className="text-white" size={20} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-800 truncate">
                          {displayInfo.name}
                        </h3>
                        
                       
                      
                      </div>
                    </div>
                  </button>
                );
              })
            )
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-gray-50">
        {selectedInvestor && selectedProject ? (
          <>
            <div className="p-4 bg-white border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center overflow-hidden">
                  {getInvestorDisplayInfo(selectedInvestor.email).photo ? (
                    <img 
                      src={getInvestorDisplayInfo(selectedInvestor.email).photo}
                      alt={getInvestorDisplayInfo(selectedInvestor.email).name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentElement.innerHTML = `<svg class="text-white" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>`;
                      }}
                    />
                  ) : (
                    <User className="text-white" size={20} />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">
                    {getInvestorDisplayInfo(selectedInvestor.email).name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {selectedProject.title || selectedProject.project_name}
                  </p>
                </div>
              </div>
              <button
                onClick={fetchMessages}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                title="Refresh messages"
              >
                <RefreshCw size={20} className="text-gray-600" />
              </button>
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
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <MessageSquare size={48} className="text-gray-300 mb-2" />
                  <p>No messages yet</p>
                  <p className="text-sm mt-1">Start a conversation with {getInvestorDisplayInfo(selectedInvestor.email).name}</p>
                </div>
              ) : (
                messages.map((msg, idx) => {
                  const isFounder = msg.isFromFounder;
                  const senderInfo = !isFounder ? getInvestorDisplayInfo(msg.senderEmail) : null;
                  
                  return (
                    <div
                      key={idx}
                      className={`flex ${isFounder ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-lg p-3 shadow-sm ${
                          isFounder
                            ? 'bg-blue-500 text-white'
                            : 'bg-white text-gray-800 border border-gray-200'
                        }`}
                      >
                        <div className="flex items-center space-x-2 mb-1">
                          {isFounder ? (
                            <Building size={14} className="text-blue-100" />
                          ) : (
                            <User size={14} className="text-gray-400" />
                          )}
                          <span className={`text-xs font-semibold ${
                            isFounder ? 'text-blue-100' : 'text-gray-600'
                          }`}>
                            {isFounder ? 'You' : senderInfo?.name || 'Investor'}
                          </span>
                        </div>
                        <p className="break-words whitespace-pre-wrap">{msg.message}</p>
                        <div className={`flex items-center justify-end space-x-1 mt-2 text-xs ${
                          isFounder ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          {isFounder && <CheckCheck size={14} />}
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
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={sending}
                />
                <button
                  onClick={sendMessage}
                  disabled={sending || !newMessage.trim()}
                  className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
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
              <p className="text-lg font-semibold">
                {!selectedProject ? 'Select a project to view investors' : 'Select an investor to chat'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FounderInvestorChat;