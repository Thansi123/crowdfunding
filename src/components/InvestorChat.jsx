import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Building, RefreshCw, MessageSquare, X, CheckCheck } from 'lucide-react';
import AuthApiService from '../api/AuthApiService';

const InvestorMessagesChat = ({ currentUserEmail, currentUserName }) => {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch projects with investments
  useEffect(() => {
    fetchInvestorProjects();
  }, []);

  // Auto-refresh messages every 5 seconds when a project is selected
  useEffect(() => {
    if (selectedProject) {
      fetchMessages(selectedProject.project_id);
      const interval = setInterval(() => {
        fetchMessages(selectedProject.project_id, true);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [selectedProject]);

  const fetchInvestorProjects = async () => {
    setLoading(true);
    try {
      const response = await AuthApiService.getInvestorDashboard();
      if (response.projects) {
        setProjects(response.projects);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (projectId, silent = false) => {
    if (!silent) setRefreshing(true);
    
    try {
      const response = await AuthApiService.getInvestorMessagesFromFounder(projectId);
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
    if (!newMessage.trim() || !selectedProject) return;

    setSending(true);
    try {
      await AuthApiService.sendMessageToFounder({
        email: selectedProject.founder_email || 'founder@example.com',
        message: newMessage.trim(),
        project_id: selectedProject.project_id,
      });

      setNewMessage('');
      await fetchMessages(selectedProject.project_id);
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

  return (
    <div className="flex h-[calc(100vh-200px)] bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Projects Sidebar */}
      <div className="w-80 border-r border-gray-200 flex flex-col bg-gray-50">
        <div className="p-4 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">
          <h2 className="text-xl font-bold flex items-center">
            <MessageSquare className="mr-2" size={24} />
            Founder Messages
          </h2>
          <p className="text-sm text-yellow-100 mt-1">Select a project to chat</p>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500"></div>
            </div>
          ) : projects.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Building size={40} className="mx-auto mb-2 text-gray-300" />
              <p>No projects found</p>
            </div>
          ) : (
            projects.map((project) => (
              <button
                key={project.project_id}
                onClick={() => setSelectedProject(project)}
                className={`w-full p-4 border-b border-gray-200 hover:bg-white transition-colors text-left ${
                  selectedProject?.project_id === project.project_id
                    ? 'bg-white border-l-4 border-l-yellow-500'
                    : ''
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <Building className="text-white" size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-800 truncate">
                      {project.project_name || `Project ${project.project_id.substring(0, 8)}`}
                    </h3>
                    <p className="text-sm text-gray-500 truncate">
                      Founder Chat
                    </p>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-gray-50">
        {selectedProject ? (
          <>
            {/* Chat Header */}
            <div className="p-4 bg-white border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
                  <Building className="text-white" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">
                    {selectedProject.project_name || `Project ${selectedProject.project_id.substring(0, 8)}`}
                  </h3>
                  <p className="text-sm text-gray-500">
                    Chat with Founder
                  </p>
                </div>
              </div>
              <button
                onClick={() => fetchMessages(selectedProject.project_id)}
                disabled={refreshing}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-50"
                title="Refresh messages"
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
                  <p className="text-sm">Start a conversation with the founder</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isInvestor = msg.sender_email === currentUserEmail;
                  return (
                    <div
                      key={msg.id}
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
                            {isInvestor ? 'You' : 'Founder'}
                          </span>
                        </div>
                        <p className="break-words">{msg.message}</p>
                        <div className={`flex items-center justify-end space-x-1 mt-2 text-xs ${
                          isInvestor ? 'text-yellow-100' : 'text-gray-500'
                        }`}>
                          <span>{formatTime(msg.sent_at)}</span>
                          {isInvestor && (
                            <CheckCheck size={14} className="text-yellow-100" />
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
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  disabled={sending}
                />
                <button
                  onClick={sendMessage}
                  disabled={sending || !newMessage.trim()}
                  className="p-2 bg-yellow-500 text-white rounded-full hover:bg-yellow-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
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
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvestorMessagesChat;