import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Building, RefreshCw, MessageSquare, CheckCheck, AlertCircle, X, ChevronDown, Menu, Download, FileText, FileJson, File } from 'lucide-react';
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
  const [showSidebar, setShowSidebar] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const pollingIntervalRef = useRef(null);
  const lastMessageIdRef = useRef(null);
  const isInitialLoadRef = useRef(true);
  const userScrolledRef = useRef(false);
  const scrollTimeoutRef = useRef(null);
  const downloadMenuRef = useRef(null);

  const scrollToBottom = (behavior = 'smooth') => {
    if (messagesContainerRef.current) {
      const container = messagesContainerRef.current;
      container.scrollTo({
        top: container.scrollHeight,
        behavior: behavior
      });
      setUnreadCount(0);
    }
  };

  const isNearBottom = () => {
    if (!messagesContainerRef.current) return true;
    const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
    return scrollHeight - scrollTop - clientHeight < 150;
  };

  const handleScroll = () => {
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    scrollTimeoutRef.current = setTimeout(() => {
      const nearBottom = isNearBottom();
      userScrolledRef.current = !nearBottom;
      
      if (nearBottom) {
        setUnreadCount(0);
      }
    }, 100);
  };

  // Close download menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(event.target)) {
        setShowDownloadMenu(false);
      }
    };

    if (showDownloadMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDownloadMenu]);

  useEffect(() => {
    if (currentUserEmail) {
      fetchInvestorProjects();
    }
  }, [currentUserEmail]);

  useEffect(() => {
    if (!selectedProject || !founderEmail) {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      return;
    }

    fetchMessages(true);
    
    pollingIntervalRef.current = setInterval(() => {
      fetchMessages(false);
    }, 4000);

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      isInitialLoadRef.current = true;
      lastMessageIdRef.current = null;
      userScrolledRef.current = false;
    };
  }, [selectedProject, founderEmail]);

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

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
        setFounderProfile({
          name: founderEmailAddress?.split('@')[0] || 'Founder',
          photo: null,
          email: founderEmailAddress
        });
      }
    } catch (error) {
      console.error('❌ Error fetching founder profile:', error);
      setFounderProfile({
        name: founderEmailAddress?.split('@')[0] || 'Founder',
        photo: null,
        email: founderEmailAddress
      });
    }
  };

  const fetchMessages = async (isInitialLoad = false) => {
    if (!selectedProject || !founderEmail) return;
    
    try {
      const data = await AuthApiService.getChatHistory(
        selectedProject.project_id, 
        founderEmail
      );
      
      if (data.messages && Array.isArray(data.messages)) {
        const processedMessages = data.messages.map(msg => ({
          ...msg,
          id: msg.id || `${msg.sender}-${msg.sent_at}`,
          isFromInvestor: msg.sender === currentUserEmail,
          senderEmail: msg.sender,
          receiver: msg.receiver,
          message: msg.message,
          sent_at: msg.sent_at
        })).sort((a, b) => new Date(a.sent_at) - new Date(b.sent_at));

        const latestMessageId = processedMessages.length > 0 
          ? processedMessages[processedMessages.length - 1].id 
          : null;

        const hasNewMessages = lastMessageIdRef.current && 
                               latestMessageId && 
                               latestMessageId !== lastMessageIdRef.current;

        lastMessageIdRef.current = latestMessageId;
        setMessages(processedMessages);

        if (isInitialLoad || isInitialLoadRef.current) {
          setTimeout(() => {
            scrollToBottom('auto');
            isInitialLoadRef.current = false;
          }, 100);
        } else if (hasNewMessages) {
          if (!userScrolledRef.current || isNearBottom()) {
            setTimeout(() => scrollToBottom('smooth'), 100);
          } else {
            const newMessagesCount = processedMessages.filter(
              msg => !messages.find(m => m.id === msg.id)
            ).length;
            setUnreadCount(prev => prev + newMessagesCount);
          }
        }
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error('❌ Error fetching messages:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedProject || !founderEmail) return;

    const messageText = newMessage.trim();
    const tempId = `temp-${Date.now()}`;
    
    const optimisticMessage = {
      id: tempId,
      message: messageText,
      sender: currentUserEmail,
      receiver: founderEmail,
      sent_at: new Date().toISOString(),
      isFromInvestor: true,
      isOptimistic: true
    };

    setMessages(prev => [...prev, optimisticMessage]);
    setNewMessage('');
    setSending(true);
    setError(null);

    setTimeout(() => scrollToBottom('smooth'), 50);
    
    try {
      const messageData = {
        email: founderEmail,
        message: messageText,
        project_id: selectedProject.project_id
      };

      await AuthApiService.sendMessageToFounder(messageData);
      
      setTimeout(() => {
        fetchMessages(false);
      }, 500);
    } catch (error) {
      console.error('❌ Error sending message:', error);
      setError(error.message || 'Failed to send message');
      setMessages(prev => prev.filter(msg => msg.id !== tempId));
    } finally {
      setSending(false);
    }
  };

  const handleProjectSelect = async (project) => {
    setLoading(true);
    setError(null);
    setShowSidebar(false);
    isInitialLoadRef.current = true;
    lastMessageIdRef.current = null;
    userScrolledRef.current = false;
    setUnreadCount(0);
    
    try {
      const publicProject = await fetchPublicProjectDetails(project.project_id);
      
      let foundersEmail = null;
      
      if (publicProject.founder && publicProject.founder.email) {
        foundersEmail = publicProject.founder.email;
      } else {
        throw new Error('Could not find founder email for this project.');
      }
      
      setSelectedProject({
        ...publicProject,
        project_id: project.project_id,
        project_name: publicProject.project_name || project.project_name || 'Project',
        title: publicProject.title || project.title || 'Project'
      });
      setFounderEmail(foundersEmail);
      setFounderProfile(null);
      setMessages([]);
      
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

  const formatFullDateTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  // Download Functions
  const downloadChatAsTXT = () => {
    if (!messages.length || !selectedProject) return;

    const projectName = selectedProject.project_name || selectedProject.title || 'Project';
    const founderName = founderProfile?.name || 'Founder';
    
    let txtContent = `Chat History: ${projectName}\n`;
    txtContent += `Between: ${currentUserName} and ${founderName}\n`;
    txtContent += `Downloaded: ${new Date().toLocaleString()}\n`;
    txtContent += `Total Messages: ${messages.length}\n`;
    txtContent += `${'='.repeat(60)}\n\n`;

    messages.forEach((msg, index) => {
      const sender = msg.isFromInvestor ? currentUserName : founderName;
      const timestamp = formatFullDateTime(msg.sent_at);
      
      txtContent += `[${index + 1}] ${sender} - ${timestamp}\n`;
      txtContent += `${msg.message}\n`;
      txtContent += `${'-'.repeat(60)}\n\n`;
    });

    const blob = new Blob([txtContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat_${projectName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setShowDownloadMenu(false);
  };


  const downloadChatAsHTML = () => {
    if (!messages.length || !selectedProject) return;

    const projectName = selectedProject.project_name || selectedProject.title || 'Project';
    const founderName = founderProfile?.name || 'Founder';
    
    let htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Chat History - ${projectName}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f9fafb;
            color: #1f2937;
        }
        .header {
            background: linear-gradient(135deg, #eab308 0%, #ca8a04 100%);
            color: white;
            padding: 30px;
            border-radius: 12px;
            margin-bottom: 30px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .header h1 {
            margin: 0 0 10px 0;
            font-size: 28px;
        }
        .header p {
            margin: 5px 0;
            opacity: 0.95;
        }
        .message {
            background: white;
            padding: 16px;
            margin-bottom: 12px;
            border-radius: 8px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            border-left: 4px solid #e5e7eb;
        }
        .message.investor {
            border-left-color: #eab308;
            background: #fefce8;
        }
        .message.founder {
            border-left-color: #3b82f6;
        }
        .message-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 8px;
            padding-bottom: 8px;
            border-bottom: 1px solid #e5e7eb;
        }
        .sender {
            font-weight: 600;
            color: #374151;
        }
        .timestamp {
            color: #6b7280;
            font-size: 12px;
        }
        .message-content {
            color: #1f2937;
            line-height: 1.6;
            white-space: pre-wrap;
            word-wrap: break-word;
        }
        .footer {
            margin-top: 30px;
            padding: 20px;
            text-align: center;
            color: #6b7280;
            font-size: 14px;
            border-top: 2px solid #e5e7eb;
        }
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin-bottom: 20px;
        }
        .stat-card {
            background: white;
            padding: 15px;
            border-radius: 8px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        .stat-label {
            font-size: 12px;
            color: #6b7280;
            text-transform: uppercase;
            margin-bottom: 5px;
        }
        .stat-value {
            font-size: 20px;
            font-weight: 600;
            color: #1f2937;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>💬 Chat History</h1>
        <p><strong>Project:</strong> ${projectName}</p>
        <p><strong>Between:</strong> ${currentUserName} (Investor) and ${founderName} (Founder)</p>
        <p><strong>Downloaded:</strong> ${new Date().toLocaleString()}</p>
    </div>
    
    <div class="stats">
        <div class="stat-card">
            <div class="stat-label">Total Messages</div>
            <div class="stat-value">${messages.length}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Investor Messages</div>
            <div class="stat-value">${messages.filter(m => m.isFromInvestor).length}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Founder Messages</div>
            <div class="stat-value">${messages.filter(m => !m.isFromInvestor).length}</div>
        </div>
    </div>
    
    <div class="messages">
        ${messages.map((msg, index) => `
        <div class="message ${msg.isFromInvestor ? 'investor' : 'founder'}">
            <div class="message-header">
                <span class="sender">${msg.isFromInvestor ? '👤 ' + currentUserName : '🏢 ' + founderName}</span>
                <span class="timestamp">${formatFullDateTime(msg.sent_at)}</span>
            </div>
            <div class="message-content">${msg.message.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
        </div>
        `).join('')}
    </div>
    
    <div class="footer">
        <p>This chat history was exported from the Investor Dashboard</p>
        <p>Generated on ${new Date().toLocaleString()}</p>
    </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat_${projectName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setShowDownloadMenu(false);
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

  const handleManualRefresh = () => {
    fetchMessages(false);
    if (isNearBottom()) {
      scrollToBottom('smooth');
    }
  };

  const handleScrollToBottom = () => {
    userScrolledRef.current = false;
    scrollToBottom('smooth');
    setUnreadCount(0);
  };

  return (
    <div className="w-full h-full relative">
      {/* Container */}
     <div className="flex flex-col md:flex-row h-[calc(100vh-180px)] sm:h-[calc(100vh-200px)] md:h-[calc(100vh-220px)] lg:h-[calc(100vh-240px)] min-h-[500px] sm:min-h-[550px] md:min-h-[600px] max-h-[850px] bg-white rounded-lg md:rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        
        {/* Mobile Sidebar Overlay */}
        {showSidebar && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
            onClick={() => setShowSidebar(false)}
          />
        )}

        {/* Sidebar */}
        <div className={`
          ${showSidebar ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
          fixed md:relative
          left-0 top-0 bottom-0
          w-[85%] sm:w-[75%] md:w-72 lg:w-80 xl:w-96
          max-w-sm
          bg-white md:bg-gray-50
          border-r border-gray-200
          z-50 md:z-0
          flex flex-col
          transition-transform duration-300 ease-in-out
          shadow-2xl md:shadow-none
        `}>
          {/* Sidebar Header */}
          <div className="p-3 sm:p-4 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg lg:text-xl font-bold truncate">Founder Messages</h2>
                  <p className="text-xs sm:text-sm text-yellow-100 mt-0.5 truncate">Select a project</p>
                </div>
              </div>
              <button
                onClick={() => setShowSidebar(false)}
                className="md:hidden p-1.5 hover:bg-yellow-600 rounded-lg transition-colors flex-shrink-0 ml-2"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Projects List - Scrollable */}
          <div className="flex-1 overflow-y-auto overscroll-contain" style={{ WebkitOverflowScrolling: 'touch' }}>
            {loading && !selectedProject ? (
              <div className="flex flex-col items-center justify-center p-6 sm:p-8 min-h-[200px]">
                <div className="animate-spin rounded-full h-8 w-8 sm:h-10 sm:w-10 border-b-2 border-yellow-500 mb-3"></div>
                <p className="text-xs sm:text-sm text-gray-500">Loading projects...</p>
              </div>
            ) : error && projects.length === 0 ? (
              <div className="p-3 sm:p-4">
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-red-800 text-xs sm:text-sm">Error Loading</h4>
                      <p className="text-xs text-red-600 mt-1 break-words">{error}</p>
                      <button
                        onClick={handleRefreshProjects}
                        className="mt-2 px-3 py-1.5 bg-red-500 text-white text-xs rounded-lg hover:bg-red-600 flex items-center gap-1.5"
                      >
                        <RefreshCw size={14} />
                        Retry
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : projects.length === 0 ? (
              <div className="p-6 sm:p-8 text-center text-gray-500 min-h-[200px] flex flex-col items-center justify-center">
                <Building size={36} className="mx-auto mb-2 sm:mb-3 text-gray-300" />
                <p className="font-semibold text-sm sm:text-base">No projects found</p>
                <p className="text-xs sm:text-sm mt-2">Add projects to start chatting</p>
                <button
                  onClick={handleRefreshProjects}
                  className="mt-4 px-4 py-2 bg-yellow-500 text-white text-sm rounded-lg hover:bg-yellow-600 flex items-center justify-center gap-2"
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {projects.map((project) => (
                  <button
                    key={project.project_id}
                    onClick={() => handleProjectSelect(project)}
                    disabled={loading}
                    className={`
                      w-full p-3 sm:p-4
                      hover:bg-gray-50 md:hover:bg-white transition-all text-left
                      ${selectedProject?.project_id === project.project_id
                        ? 'bg-yellow-50 md:bg-white border-l-4 border-l-yellow-500'
                        : ''
                      }
                      ${loading ? 'opacity-50 cursor-not-allowed' : ''}
                    `}
                  >
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <Building className="text-white" size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-800 truncate text-sm sm:text-base">
                          {project.project_name || project.title || 'Untitled Project'}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-500 truncate">
                          Chat with Founder
                        </p>
                      </div>
                      {loading && selectedProject?.project_id === project.project_id && (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-500 flex-shrink-0"></div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-gray-50 w-full relative min-w-0">
          {selectedProject && founderEmail ? (
            <>
              {/* Chat Header */}
              <div className="p-2 sm:p-3 md:p-4 bg-white border-b border-gray-200 flex items-center justify-between flex-shrink-0">
                <button
                  onClick={() => setShowSidebar(true)}
                  className="md:hidden mr-2 p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Menu size={20} className="text-gray-600" />
                </button>
                
                <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-yellow-500 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
                    {founderProfile?.photo ? (
                      <img 
                        src={founderProfile.photo}
                        alt={founderProfile.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : (
                      <Building className="text-white" size={16} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-800 truncate text-xs sm:text-sm md:text-base">
                      {selectedProject.project_name || selectedProject.title || 'Project'}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500 truncate">
                      {founderProfile?.name || 'Founder'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-1 sm:gap-2">
                  {/* Download Button */}
                  <div className="relative" ref={downloadMenuRef}>
                    <button
                      onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                      className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
                      title="Download chat history"
                      disabled={loading || messages.length === 0}
                    >
                      <Download size={16} className="sm:w-5 sm:h-5 text-gray-600" />
                    </button>
                    
                    {/* Download Dropdown Menu */}
                    {showDownloadMenu && messages.length > 0 && (
                      <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                        <div className="px-3 py-2 border-b border-gray-100">
                          <p className="text-xs font-semibold text-gray-700">Download Format</p>
                          <p className="text-xs text-gray-500">{messages.length} messages</p>
                        </div>
                        
                        <button
                          onClick={downloadChatAsTXT}
                          className="w-full px-3 py-2 text-left hover:bg-gray-50 transition-colors flex items-center gap-2"
                        >
                          <FileText size={16} className="text-gray-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-800">Text File</p>
                            <p className="text-xs text-gray-500">Plain text format</p>
                          </div>
                        </button>
                        
                        
                        
                        <button
                          onClick={downloadChatAsHTML}
                          className="w-full px-3 py-2 text-left hover:bg-gray-50 transition-colors flex items-center gap-2"
                        >
                          <File size={16} className="text-gray-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-800">HTML File</p>
                            <p className="text-xs text-gray-500">Formatted webpage</p>
                          </div>
                        </button>
                      </div>
                    )}
                  </div>
                  
                  <button
                    onClick={handleManualRefresh}
                    className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
                    title="Refresh messages"
                    disabled={loading}
                  >
                    <RefreshCw size={16} className="sm:w-5 sm:h-5 text-gray-600" />
                  </button>
                </div>
              </div>

              {/* Error Banner */}
              {error && (
                <div className="px-3 sm:px-4 py-2 sm:py-3 bg-red-50 border-b border-red-200 flex items-center justify-between flex-shrink-0">
                  <div className="flex items-center gap-2 text-red-700 flex-1 min-w-0">
                    <AlertCircle size={16} className="flex-shrink-0" />
                    <span className="text-xs sm:text-sm truncate">{error}</span>
                  </div>
                  <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700 flex-shrink-0">
                    <X size={16} />
                  </button>
                </div>
              )}

              {/* Messages Container */}
              <div 
                ref={messagesContainerRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-auto p-2 sm:p-3 md:p-4 space-y-2 sm:space-y-3 bg-gray-50 scroll-smooth"
                style={{ WebkitOverflowScrolling: 'touch' }}
              >
                {loading && messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500 mb-3"></div>
                    <p className="text-gray-500 text-xs sm:text-sm">Loading messages...</p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-gray-500">
                    <MessageSquare size={40} className="sm:w-12 sm:h-12 text-gray-300 mb-2" />
                    <p className="text-xs sm:text-sm md:text-base">No messages yet</p>
                    <p className="text-xs sm:text-sm text-gray-400 mt-1">Start a conversation</p>
                  </div>
                ) : (
                  messages.map((msg, idx) => {
                    const isInvestor = msg.isFromInvestor;
                    return (
                      <div
                        key={msg.id || idx}
                        className={`flex ${isInvestor ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`
                            max-w-[90%] sm:max-w-[85%] md:max-w-[75%] lg:max-w-[70%]
                            rounded-lg p-2 sm:p-2.5 md:p-3 shadow-sm transition-opacity
                            ${msg.isOptimistic ? 'opacity-70' : 'opacity-100'}
                            ${isInvestor
                              ? 'bg-yellow-500 text-white'
                              : 'bg-white text-gray-800 border border-gray-200'
                            }
                          `}
                        >
                          <div className="flex items-center gap-1.5 sm:gap-2 mb-1">
                            {isInvestor ? (
                              <User size={10} className="sm:w-3 sm:h-3 text-yellow-100" />
                            ) : (
                              <Building size={10} className="sm:w-3 sm:h-3 text-gray-400" />
                            )}
                            <span className={`text-xs font-semibold ${
                              isInvestor ? 'text-yellow-100' : 'text-gray-600'
                            }`}>
                              {isInvestor ? 'You' : founderProfile?.name || 'Founder'}
                            </span>
                          </div>
                          <p className="break-words whitespace-pre-wrap text-xs sm:text-sm md:text-base leading-relaxed">
                            {msg.message}
                          </p>
                          <div className={`flex items-center justify-end gap-1 mt-1.5 text-xs ${
                            isInvestor ? 'text-yellow-100' : 'text-gray-500'
                          }`}>
                            <span className="text-[10px] sm:text-xs">{formatTime(msg.sent_at)}</span>
                            {isInvestor && <CheckCheck size={12} className="sm:w-3.5 sm:h-3.5" />}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Scroll to Bottom Button */}
              {unreadCount > 0 && (
                <button
                  onClick={handleScrollToBottom}
                  className="
                    absolute bottom-16 sm:bottom-20 right-2 sm:right-4
                    p-2 sm:p-3 bg-yellow-500 text-white rounded-full 
                    shadow-lg hover:bg-yellow-600 transition-all 
                    flex items-center gap-2 z-10
                  "
                >
                  <ChevronDown size={18} className="sm:w-5 sm:h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] sm:text-xs rounded-full w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center font-bold">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
              )}

              {/* Message Input */}
              <div className="p-2 sm:p-3 md:p-4 bg-white border-t border-gray-200 flex-shrink-0">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    className="
                      flex-1 px-3 sm:px-4 py-1.5 sm:py-2 
                      text-xs sm:text-sm md:text-base 
                      border border-gray-300 rounded-full 
                      focus:outline-none focus:ring-2 focus:ring-yellow-500
                    "
                    disabled={sending || loading}
                  />
                  <button
                    onClick={sendMessage}
                    disabled={sending || !newMessage.trim() || loading}
                    className="
                      p-1.5 sm:p-2 bg-yellow-500 text-white rounded-full 
                      hover:bg-yellow-600 disabled:bg-gray-300 
                      disabled:cursor-not-allowed transition-colors flex-shrink-0
                    "
                  >
                    {sending ? (
                      <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white"></div>
                    ) : (
                      <Send size={16} className="sm:w-5 sm:h-5" />
                    )}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500 p-4">
              <div className="text-center max-w-sm">
                <MessageSquare size={40} className="sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4 text-gray-300" />
                <p className="text-sm sm:text-base md:text-lg font-semibold">Select a project</p>
                <p className="text-xs sm:text-sm text-gray-400 mt-1 sm:mt-2">Choose a project to start chatting</p>
                {error && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-xs sm:text-sm text-red-600">{error}</p>
                  </div>
                )}
                <button
                  onClick={() => setShowSidebar(true)}
                  className="md:hidden mt-4 px-4 py-2 bg-yellow-500 text-white text-sm rounded-lg hover:bg-yellow-600 inline-flex items-center gap-2"
                >
                  <Menu size={16} />
                  View Projects
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Floating Button (Only show when sidebar is closed and no project selected) */}
      {!showSidebar && !selectedProject && (
        <button
          onClick={() => setShowSidebar(true)}
          className="md:hidden fixed bottom-4 right-4 p-3 sm:p-4 bg-yellow-500 text-white rounded-full shadow-lg hover:bg-yellow-600 transition-all z-30"
        >
          <Menu size={20} className="sm:w-6 sm:h-6" />
        </button>
      )}
    </div>
  );
};

export default InvestorMessagesChat;