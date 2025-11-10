import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Building, RefreshCw, MessageSquare, X, CheckCheck, Users } from 'lucide-react';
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
  const [refreshing, setRefreshing] = useState(false);
  const [view, setView] = useState('projects'); // 'projects' or 'chat'
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch founder's projects
  useEffect(() => {
    fetchFounderProjects();
  }, []);

  // Auto-refresh messages every 5 seconds
  useEffect(() => {
    if (selectedProject && selectedInvestor) {
      fetchMessages(selectedInvestor.email, selectedProject.project_id);
      const interval = setInterval(() => {
        fetchMessages(selectedInvestor.email, selectedProject.project_id, true);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [selectedProject, selectedInvestor]);

  const fetchFounderProjects = async () => {
    setLoading(true);
    try {
      const response = await AuthApiService.getProjects(currentUserEmail);
      const projectsArray = response.projects || response.data || [];
      setProjects(projectsArray);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProjectInvestors = async (projectId) => {
    setLoading(true);
    try {
      // This would need an API endpoint to get investors for a project
      // For now, we'll use a placeholder
      const response = await AuthApiService.getProjectInvestors(projectId);
      setInvestors(response.investors || []);
    } catch (error) {
      console.error('Error fetching investors:', error);
      // Fallback: create placeholder investor list
      setInvestors([
        { email: 'investor@example.com', name: 'Investor 1' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (investorEmail, projectId, silent = false) => {
    if (!silent) setRefreshing(true);
    
    try {
      const response = await AuthApiService.getFounderMessagesFromInvestor(investorEmail, projectId);
      if (response.messages) {
        setMessages(response.messages);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      if (!silent) setRefreshing(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedInvestor || !selectedProject) return;

    setSending(true);
    try {
      await AuthApiService.sendMessageToInvestor({
        email: selectedInvestor.email,
        message: newMessage.trim(),
        project_id: selectedProject.project_id,
      });

      setNewMessage('');
      await fetchMessages(selectedInvestor.email, selectedProject.project_id);
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const formatTime = (timestamp) => {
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
    } else if (diffInHours < 168) {
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  const handleSelectProject = (project) => {
    setSelectedProject(project);
    setView('investors');
    fetchProjectInvestors(project.project_id || project.id);
  };

  const handleSelectInvestor = (investor) => {
    setSelectedInvestor(investor);
    setView('chat');
    fetchMessages(investor.email, selectedProject.project_id || selectedProject.id);
  };

  const handleBack = () => {
    if (view === 'chat') {
      setView('investors');
      setSelectedInvestor(null);
      setMessages([]);
    } else if (view === 'investors') {
      setView('projects');
      setSelectedProject(null);
      setInvestors([]);
    }
  };

  return (
    <div className="flex h-[calc(100vh-200px)] bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 border-r border-gray-200 flex flex-col bg-gray-50">
        <div className="p-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold flex items-center">
                <MessageSquare className="mr-2" size={24} />
                Investor Messages
              </h2>
              <p className="text-sm text-blue-100 mt-1">
                {view === 'projects' ? 'Select a project' : 
                 view === 'investors' ? 'Select an investor' : 
                 'Chat with investor'}
              </p>
            </div>
            {view !== 'projects' && (
              <button
                onClick={handleBack}
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          ) : view === 'projects' ? (
            // Projects List
            projects.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Building size={40} className="mx-auto mb-2 text-gray-300" />
                <p>No projects found</p>
              </div>
            ) : (
              projects.map((project) => (
                <button
                  key={project.project_id || project.id}
                  onClick={() => handleSelectProject(project)}
                  className="w-full p-4 border-b border-gray-200 hover:bg-white transition-colors text-left"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <Building className="text-white" size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-800 truncate">
                        {project.title || `Project ${(project.project_id || project.id).substring(0, 8)}`}
                      </h3>
                      <p className="text-sm text-gray-500 truncate">
                        {project.investors_count || 0} Investors
                      </p>
                    </div>
                  </div>
                </button>
              ))
            )
          ) : view === 'investors' ? (
            // Investors List
            investors.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Users size={40} className="mx-auto mb-2 text-gray-300" />
                <p>No investors found</p>
              </div>
            ) : (
              investors.map((investor, index) => (
                <button
                  key={investor.email || index}
                  onClick={() => handleSelectInvestor(investor)}
                  className="w-full p-4 border-b border-gray-200 hover:bg-white transition-colors text-left"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="text-white" size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-800 truncate">
                        {investor.name || 'Investor'}
                      </h3>
                      <p className="text-sm text-gray-500 truncate">
                        {investor.email}
                      </p>
                    </div>
                  </div>
                </button>
              ))
            )
          ) : null}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-gray-50">
        {view === 'chat' && selectedInvestor && selectedProject ? (
          <>
            {/* Chat Header */}
            <div className="p-4 bg-white border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                  <User className="text-white" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">
                    {selectedInvestor.name || 'Investor'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {selectedProject.title || 'Project Chat'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => fetchMessages(selectedInvestor.email, selectedProject.project_id)}
                disabled={refreshing}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-50"
              >
                <RefreshCw 
                  size={20} 
                  className={`text-gray-600 ${refreshing ? 'animate-spin' : ''}`} 
                />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <MessageSquare size={48} className="text-gray-300 mb-2" />
                  <p>No messages yet</p>
                  <p className="text-sm">Start a conversation with this investor</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isFounder = msg.sender_email === currentUserEmail;
                  return (
                    <div
                      key={msg.id}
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
                            {isFounder ? 'You' : selectedInvestor.name || 'Investor'}
                          </span>
                        </div>
                        <p className="break-words">{msg.message}</p>
                        <div className={`flex items-center justify-end space-x-1 mt-2 text-xs ${
                          isFounder ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          <span>{formatTime(msg.sent_at)}</span>
                          {isFounder && (
                            <CheckCheck size={14} className="text-blue-100" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 bg-white border-t border-gray-200">
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage(e);
                    }
                  }}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={sending}
                />
                <button
                  onClick={sendMessage}
                  disabled={sending || !newMessage.trim()}
                  className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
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
                {view === 'projects' ? 'Select a project' : 'Select an investor'}
              </p>
              <p className="text-sm mt-2">
                {view === 'projects' 
                  ? 'Choose a project to view its investors' 
                  : 'Choose an investor to start chatting'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FounderInvestorChat;