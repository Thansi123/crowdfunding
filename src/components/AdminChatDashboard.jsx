import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Building, RefreshCw, MessageSquare, CheckCheck, AlertCircle, X, Menu, Download, FileText, File } from 'lucide-react';
import AuthApiService from "../api/AuthApiService";

const AdminChatDashboard = () => {
  const [activeTab, setActiveTab] = useState('founder');
  
  return (
    <div className="w-full h-full bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="border-b border-gray-200 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white p-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <MessageSquare size={24} />
          Admin Chat & Messaging
        </h2>
        <p className="text-sm text-yellow-100 mt-1">Communicate with founders and investors</p>
      </div>

      <div className="flex border-b border-gray-200 bg-gray-50">
        <button
          onClick={() => setActiveTab('founder')}
          className={`flex-1 px-6 py-3 font-medium transition-colors ${
            activeTab === 'founder'
              ? 'bg-white text-yellow-600 border-b-2 border-yellow-600'
              : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
          }`}
        >
          <Building className="inline mr-2" size={18} />
          Founder Chats
        </button>
        <button
          onClick={() => setActiveTab('investor')}
          className={`flex-1 px-6 py-3 font-medium transition-colors ${
            activeTab === 'investor'
              ? 'bg-white text-yellow-600 border-b-2 border-yellow-600'
              : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
          }`}
        >
          <User className="inline mr-2" size={18} />
          Investor Chats
        </button>
      </div>

      <div className="p-4">
        {activeTab === 'founder' ? <FounderChatSection /> : <InvestorChatSection />}
      </div>
    </div>
  );
};

const FounderChatSection = () => {
  const [foundersList, setFoundersList] = useState([]);
  const [selectedFounder, setSelectedFounder] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [showSidebar, setShowSidebar] = useState(false);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  
  const messagesContainerRef = useRef(null);
  const pollingIntervalRef = useRef(null);
  const lastMessageIdRef = useRef(null);
  const isInitialLoadRef = useRef(true);
  const downloadMenuRef = useRef(null);

  const scrollToBottom = (behavior = 'smooth') => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: behavior
      });
    }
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

  // Download Functions for Founder Chat
  const downloadChatAsTXT = () => {
    if (!messages.length || !selectedFounder) return;

    const founderName = selectedFounder.name;
    
    let txtContent = `Admin Chat History with Founder\n`;
    txtContent += `Founder: ${founderName}\n`;
    txtContent += `Email: ${selectedFounder.email}\n`;
    txtContent += `Downloaded: ${new Date().toLocaleString()}\n`;
    txtContent += `Total Messages: ${messages.length}\n`;
    txtContent += `${'='.repeat(60)}\n\n`;

    messages.forEach((msg, index) => {
      const sender = msg.isFromAdmin ? 'Admin' : founderName;
      const timestamp = formatFullDateTime(msg.sent_at);
      
      txtContent += `[${index + 1}] ${sender} - ${timestamp}\n`;
      txtContent += `${msg.message}\n`;
      txtContent += `${'-'.repeat(60)}\n\n`;
    });

    const blob = new Blob([txtContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `admin_founder_chat_${founderName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setShowDownloadMenu(false);
  };

  const downloadChatAsHTML = () => {
    if (!messages.length || !selectedFounder) return;

    const founderName = selectedFounder.name;
    
    let htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Chat History - ${founderName}</title>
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
        .message.admin {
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
        <h1>💬 Admin Chat History</h1>
        <p><strong>Founder:</strong> ${founderName}</p>
        <p><strong>Email:</strong> ${selectedFounder.email}</p>
        <p><strong>Downloaded:</strong> ${new Date().toLocaleString()}</p>
    </div>
    
    <div class="stats">
        <div class="stat-card">
            <div class="stat-label">Total Messages</div>
            <div class="stat-value">${messages.length}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Admin Messages</div>
            <div class="stat-value">${messages.filter(m => m.isFromAdmin).length}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Founder Messages</div>
            <div class="stat-value">${messages.filter(m => !m.isFromAdmin).length}</div>
        </div>
    </div>
    
    <div class="messages">
        ${messages.map((msg, index) => `
        <div class="message ${msg.isFromAdmin ? 'admin' : 'founder'}">
            <div class="message-header">
                <span class="sender">${msg.isFromAdmin ? '👤 Admin' : '🏢 ' + founderName}</span>
                <span class="timestamp">${formatFullDateTime(msg.sent_at)}</span>
            </div>
            <div class="message-content">${msg.message.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
        </div>
        `).join('')}
    </div>
    
    <div class="footer">
        <p>This chat history was exported from the Admin Dashboard</p>
        <p>Generated on ${new Date().toLocaleString()}</p>
    </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `admin_founder_chat_${founderName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setShowDownloadMenu(false);
  };

  // Fetch founders list from API
  const fetchFoundersList = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await AuthApiService.adminGetFounders();
      
      if (data.founders && Array.isArray(data.founders)) {
        const formattedFounders = data.founders.map(founder => ({
          email: founder.email,
          name: founder.full_name || founder.email.split('@')[0],
          country: founder.country,
          mobile: founder.mobile,
          created_at: founder.created_at,
          profileImage: null
        }));
        
        setFoundersList(formattedFounders);
      } else {
        setFoundersList([]);
      }
    } catch (error) {
      console.error('Error fetching founders:', error);
      setError(error.message || 'Failed to load founders list');
      setFoundersList([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (isInitialLoad = false) => {
    if (!selectedFounder) return;
    
    try {
      const data = await AuthApiService.getAdminFounderChatHistory(selectedFounder.email);
      
      if (data.status && data.messages) {
        const processedMessages = data.messages
          .map(msg => ({
            ...msg,
            id: msg.id || `${msg.email}-${msg.sent_at}`,
            isFromAdmin: msg.sender === 'platform@eternalshares.com',
            senderEmail: msg.email,
            message: msg.message,
            sent_at: msg.sent_at
          }))
          .sort((a, b) => new Date(a.sent_at) - new Date(b.sent_at));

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
          setTimeout(() => scrollToBottom('smooth'), 100);
        }
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedFounder) return;

    const messageText = newMessage.trim();
    const tempId = `temp-${Date.now()}`;
    
    const optimisticMessage = {
      id: tempId,
      message: messageText,
      email: 'platform@eternalshares.com',
      sent_at: new Date().toISOString(),
      isFromAdmin: true,
      isOptimistic: true
    };

    setMessages(prev => [...prev, optimisticMessage]);
    setNewMessage('');
    setSending(true);
    setError(null);

    setTimeout(() => scrollToBottom('smooth'), 50);
    
    try {
      const response = await AuthApiService.sendAdminMessageToFounder(selectedFounder.email, messageText);
      
      if (response.status) {
        setTimeout(() => {
          fetchMessages(false);
        }, 500);
      } else {
        throw new Error(response.message || 'Failed to send message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setError(error.message || 'Failed to send message');
      setMessages(prev => prev.filter(msg => msg.id !== tempId));
    } finally {
      setSending(false);
    }
  };

  const handleSelectFounder = (founder) => {
    setSelectedFounder(founder);
    setMessages([]);
    setError(null);
    setShowSidebar(false);
    isInitialLoadRef.current = true;
    lastMessageIdRef.current = null;
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  useEffect(() => {
    fetchFoundersList();
  }, []);

  useEffect(() => {
    if (!selectedFounder) {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      return;
    }

    fetchMessages(true);
    
    pollingIntervalRef.current = setInterval(() => {
      fetchMessages(false);
    }, 5000);

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      isInitialLoadRef.current = true;
      lastMessageIdRef.current = null;
    };
  }, [selectedFounder]);

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-300px)] min-h-[500px] bg-white rounded-lg border border-gray-200 overflow-hidden">
      {showSidebar && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setShowSidebar(false)}
        />
      )}

      <div className={`
        ${showSidebar ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0
        fixed md:relative
        left-0 top-0 bottom-0
        w-[85%] sm:w-[75%] md:w-80
        bg-white md:bg-gray-50
        border-r border-gray-200
        z-50 md:z-0
        flex flex-col
        transition-transform duration-300
        shadow-2xl md:shadow-none
      `}>
        <div className="p-4 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building size={20} />
              <div>
                <h3 className="font-bold">Founders</h3>
                <p className="text-xs text-yellow-100">Select to chat</p>
              </div>
            </div>
            <button
              onClick={() => setShowSidebar(false)}
              className="md:hidden p-1.5 hover:bg-yellow-600 rounded-lg"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading && foundersList.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500 mb-4"></div>
              <p className="text-sm text-gray-500">Loading founders...</p>
            </div>
          ) : error && foundersList.length === 0 ? (
            <div className="p-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-red-800 text-sm">Error Loading</h4>
                    <p className="text-xs text-red-600 mt-1">{error}</p>
                    <button
                      onClick={fetchFoundersList}
                      className="mt-2 px-3 py-1.5 bg-red-500 text-white text-xs rounded-lg hover:bg-red-600 flex items-center gap-1.5"
                    >
                      <RefreshCw size={14} />
                      Retry
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : foundersList.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Building size={40} className="mx-auto mb-3 text-gray-300" />
              <p className="font-semibold">No founders found</p>
              <p className="text-sm mt-2">No founders are currently registered</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {foundersList.map((founder, index) => (
                <button
                  key={`${founder.email}-${index}`}
                  onClick={() => handleSelectFounder(founder)}
                  className={`
                    w-full p-4 hover:bg-gray-50 transition-all text-left
                    ${selectedFounder?.email === founder.email
                      ? 'bg-yellow-50 border-l-4 border-l-yellow-500'
                      : ''
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <Building className="text-white" size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-800 truncate">
                        {founder.name}
                      </h3>
                      <p className="text-xs text-gray-400 mt-1">
                        {founder.country}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-gray-50 min-w-0">
        {selectedFounder ? (
          <>
            <div className="p-4 bg-white border-b border-gray-200 flex items-center justify-between flex-shrink-0">
              <button
                onClick={() => setShowSidebar(true)}
                className="md:hidden mr-2 p-2 hover:bg-gray-100 rounded-lg"
              >
                <Menu size={20} className="text-gray-600" />
              </button>
              
              <div className="flex items-center gap-3 flex-1">
                <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
                  <Building className="text-white" size={18} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">{selectedFounder.name}</h3>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {/* Download Button */}
                <div className="relative" ref={downloadMenuRef}>
                  <button
                    onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                    title="Download chat history"
                    disabled={loading || messages.length === 0}
                  >
                    <Download size={18} className="text-gray-600" />
                  </button>
                  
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
                  onClick={() => fetchMessages(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                  title="Refresh messages"
                >
                  <RefreshCw size={18} className="text-gray-600" />
                </button>
              </div>
            </div>

            {error && (
              <div className="px-4 py-3 bg-red-50 border-b border-red-200 flex items-center justify-between">
                <div className="flex items-center gap-2 text-red-700">
                  <AlertCircle size={16} />
                  <span className="text-sm">{error}</span>
                </div>
                <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
                  <X size={16} />
                </button>
              </div>
            )}

            <div 
              ref={messagesContainerRef}
              className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50"
            >
              {loading && messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500 mb-3"></div>
                  <p className="text-gray-500 text-sm">Loading messages...</p>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <MessageSquare size={48} className="text-gray-300 mb-2" />
                  <p className="text-sm">No messages yet</p>
                  <p className="text-sm text-gray-400 mt-1">Start a conversation</p>
                </div>
              ) : (
                messages.map((msg, idx) => {
                  const isAdmin = msg.isFromAdmin;
                  return (
                    <div
                      key={msg.id || idx}
                      className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`
                          max-w-[75%] rounded-lg p-3 shadow-sm
                          ${msg.isOptimistic ? 'opacity-70' : 'opacity-100'}
                          ${isAdmin
                            ? 'bg-yellow-500 text-white'
                            : 'bg-white text-gray-800 border border-gray-200'
                          }
                        `}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          {isAdmin ? (
                            <User size={12} className="text-yellow-100" />
                          ) : (
                            <Building size={12} className="text-gray-400" />
                          )}
                          <span className={`text-xs font-semibold ${
                            isAdmin ? 'text-yellow-100' : 'text-gray-600'
                          }`}>
                            {isAdmin ? 'Admin' : selectedFounder.name}
                          </span>
                        </div>
                        <p className="break-words whitespace-pre-wrap text-sm">
                          {msg.message}
                        </p>
                        <div className={`flex items-center justify-end gap-1 mt-1.5 text-xs ${
                          isAdmin ? 'text-yellow-100' : 'text-gray-500'
                        }`}>
                          {isAdmin && <CheckCheck size={14} />}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-4 bg-white border-t border-gray-200">
              <div className="flex items-center gap-2">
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
                  className="p-2 bg-yellow-500 text-white rounded-full hover:bg-yellow-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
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
          <div className="flex-1 flex items-center justify-center text-gray-500 p-4">
            <div className="text-center">
              <MessageSquare size={48} className="mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-semibold">Select a founder</p>
              <p className="text-sm text-gray-400 mt-2">Choose a founder to start chatting</p>
              <button
                onClick={() => setShowSidebar(true)}
                className="md:hidden mt-4 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 inline-flex items-center gap-2"
              >
                <Menu size={16} />
                View Founders
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const InvestorChatSection = () => {
  const [investorsList, setInvestorsList] = useState([]);
  const [selectedInvestor, setSelectedInvestor] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [showSidebar, setShowSidebar] = useState(false);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  
  const messagesContainerRef = useRef(null);
  const pollingIntervalRef = useRef(null);
  const lastMessageIdRef = useRef(null);
  const isInitialLoadRef = useRef(true);
  const downloadMenuRef = useRef(null);

  const scrollToBottom = (behavior = 'smooth') => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: behavior
      });
    }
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

  // Download Functions for Investor Chat
  const downloadChatAsTXT = () => {
    if (!messages.length || !selectedInvestor) return;

    const investorName = selectedInvestor.name;
    
    let txtContent = `Admin Chat History with Investor\n`;
    txtContent += `Investor: ${investorName}\n`;
    txtContent += `Email: ${selectedInvestor.email}\n`;
    txtContent += `Downloaded: ${new Date().toLocaleString()}\n`;
    txtContent += `Total Messages: ${messages.length}\n`;
    txtContent += `${'='.repeat(60)}\n\n`;

    messages.forEach((msg, index) => {
      const sender = msg.isFromAdmin ? 'Admin' : investorName;
      const timestamp = formatFullDateTime(msg.sent_at);
      
      txtContent += `[${index + 1}] ${sender} - ${timestamp}\n`;
      txtContent += `${msg.message}\n`;
      txtContent += `${'-'.repeat(60)}\n\n`;
    });

    const blob = new Blob([txtContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `admin_investor_chat_${investorName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setShowDownloadMenu(false);
  };

  const downloadChatAsHTML = () => {
    if (!messages.length || !selectedInvestor) return;

    const investorName = selectedInvestor.name;
    
    let htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Chat History - ${investorName}</title>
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
            background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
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
        .message.admin {
            border-left-color: #3b82f6;
            background: #eff6ff;
        }
        .message.investor {
            border-left-color: #10b981;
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
        <h1>💬 Admin Chat History</h1>
        <p><strong>Investor:</strong> ${investorName}</p>
        <p><strong>Email:</strong> ${selectedInvestor.email}</p>
        <p><strong>Downloaded:</strong> ${new Date().toLocaleString()}</p>
    </div>
    
    <div class="stats">
        <div class="stat-card">
            <div class="stat-label">Total Messages</div>
            <div class="stat-value">${messages.length}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Admin Messages</div>
            <div class="stat-value">${messages.filter(m => m.isFromAdmin).length}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Investor Messages</div>
            <div class="stat-value">${messages.filter(m => !m.isFromAdmin).length}</div>
        </div>
    </div>
    
    <div class="messages">
        ${messages.map((msg, index) => `
        <div class="message ${msg.isFromAdmin ? 'admin' : 'investor'}">
            <div class="message-header">
                <span class="sender">${msg.isFromAdmin ? '👤 Admin' : '💼 ' + investorName}</span>
                <span class="timestamp">${formatFullDateTime(msg.sent_at)}</span>
            </div>
            <div class="message-content">${msg.message.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
        </div>
        `).join('')}
    </div>
    
    <div class="footer">
        <p>This chat history was exported from the Admin Dashboard</p>
        <p>Generated on ${new Date().toLocaleString()}</p>
    </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `admin_investor_chat_${investorName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setShowDownloadMenu(false);
  };

  // Fetch investors list from API
  const fetchInvestorsList = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await AuthApiService.adminGetInvestors();
      
      if (data.investors && Array.isArray(data.investors)) {
        const formattedInvestors = data.investors.map(investor => ({
          email: investor.email,
          name: investor.full_name || investor.email.split('@')[0],
          country: investor.country,
          mobile: investor.mobile,
          created_at: investor.created_at,
          profileImage: null
        }));
        
        setInvestorsList(formattedInvestors);
      } else {
        setInvestorsList([]);
      }
    } catch (error) {
      console.error('Error fetching investors:', error);
      setError(error.message || 'Failed to load investors list');
      setInvestorsList([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (isInitialLoad = false) => {
    if (!selectedInvestor) return;
    
    try {
      const data = await AuthApiService.getAdminInvestorChatHistory(selectedInvestor.email);
      
      if (data.status && data.messages) {
        const processedMessages = data.messages
          .map(msg => ({
            ...msg,
            id: msg.id || `${msg.email}-${msg.sent_at}`,
            isFromAdmin: msg.sender === 'platform@eternalshares.com',
            senderEmail: msg.email,
            message: msg.message,
            sent_at: msg.sent_at
          }))
          .sort((a, b) => new Date(a.sent_at) - new Date(b.sent_at));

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
          setTimeout(() => scrollToBottom('smooth'), 100);
        }
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedInvestor) return;

    const messageText = newMessage.trim();
    const tempId = `temp-${Date.now()}`;
    
    const optimisticMessage = {
      id: tempId,
      message: messageText,
      email: 'platform@eternalshares.com',
      sent_at: new Date().toISOString(),
      isFromAdmin: true,
      isOptimistic: true
    };

    setMessages(prev => [...prev, optimisticMessage]);
    setNewMessage('');
    setSending(true);
    setError(null);

    setTimeout(() => scrollToBottom('smooth'), 50);
    
    try {
      const response = await AuthApiService.sendAdminMessageToInvestor(selectedInvestor.email, messageText);
      
      if (response.status) {
        setTimeout(() => {
          fetchMessages(false);
        }, 500);
      } else {
        throw new Error(response.message || 'Failed to send message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setError(error.message || 'Failed to send message');
      setMessages(prev => prev.filter(msg => msg.id !== tempId));
    } finally {
      setSending(false);
    }
  };

  const handleSelectInvestor = (investor) => {
    setSelectedInvestor(investor);
    setMessages([]);
    setError(null);
    setShowSidebar(false);
    isInitialLoadRef.current = true;
    lastMessageIdRef.current = null;
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  useEffect(() => {
    fetchInvestorsList();
  }, []);

  useEffect(() => {
    if (!selectedInvestor) {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      return;
    }

    fetchMessages(true);
    
    pollingIntervalRef.current = setInterval(() => {
      fetchMessages(false);
    }, 5000);

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      isInitialLoadRef.current = true;
      lastMessageIdRef.current = null;
    };
  }, [selectedInvestor]);

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-300px)] min-h-[500px] bg-white rounded-lg border border-gray-200 overflow-hidden">
      {showSidebar && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setShowSidebar(false)}
        />
      )}

      <div className={`
        ${showSidebar ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0
        fixed md:relative
        left-0 top-0 bottom-0
        w-[85%] sm:w-[75%] md:w-80
        bg-white md:bg-gray-50
        border-r border-gray-200
        z-50 md:z-0
        flex flex-col
        transition-transform duration-300
        shadow-2xl md:shadow-none
      `}>
        <div className="p-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User size={20} />
              <div>
                <h3 className="font-bold">Investors</h3>
                <p className="text-xs text-blue-100">Select to chat</p>
              </div>
            </div>
            <button
              onClick={() => setShowSidebar(false)}
              className="md:hidden p-1.5 hover:bg-blue-600 rounded-lg"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading && investorsList.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500 mb-4"></div>
              <p className="text-sm text-gray-500">Loading investors...</p>
            </div>
          ) : error && investorsList.length === 0 ? (
            <div className="p-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-red-800 text-sm">Error Loading</h4>
                    <p className="text-xs text-red-600 mt-1">{error}</p>
                    <button
                      onClick={fetchInvestorsList}
                      className="mt-2 px-3 py-1.5 bg-red-500 text-white text-xs rounded-lg hover:bg-red-600 flex items-center gap-1.5"
                    >
                      <RefreshCw size={14} />
                      Retry
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : investorsList.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <User size={40} className="mx-auto mb-3 text-gray-300" />
              <p className="font-semibold">No investors found</p>
              <p className="text-sm mt-2">No investors are currently registered</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {investorsList.map((investor, index) => (
                <button
                  key={`${investor.email}-${index}`}
                  onClick={() => handleSelectInvestor(investor)}
                  className={`
                    w-full p-4 hover:bg-gray-50 transition-all text-left
                    ${selectedInvestor?.email === investor.email
                      ? 'bg-blue-50 border-l-4 border-l-blue-500'
                      : ''
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="text-white" size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-800 truncate">
                        {investor.name}
                      </h3>
                      <p className="text-xs text-gray-400 mt-1">
                        {investor.country}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-gray-50 min-w-0">
        {selectedInvestor ? (
          <>
            <div className="p-4 bg-white border-b border-gray-200 flex items-center justify-between flex-shrink-0">
              <button
                onClick={() => setShowSidebar(true)}
                className="md:hidden mr-2 p-2 hover:bg-gray-100 rounded-lg"
              >
                <Menu size={20} className="text-gray-600" />
              </button>
              
              <div className="flex items-center gap-3 flex-1">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                  <User className="text-white" size={18} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">{selectedInvestor.name}</h3>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {/* Download Button */}
                <div className="relative" ref={downloadMenuRef}>
                  <button
                    onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                    title="Download chat history"
                    disabled={loading || messages.length === 0}
                  >
                    <Download size={18} className="text-gray-600" />
                  </button>
                  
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
                  onClick={() => fetchMessages(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                  title="Refresh messages"
                >
                  <RefreshCw size={18} className="text-gray-600" />
                </button>
              </div>
            </div>

            {error && (
              <div className="px-4 py-3 bg-red-50 border-b border-red-200 flex items-center justify-between">
                <div className="flex items-center gap-2 text-red-700">
                  <AlertCircle size={16} />
                  <span className="text-sm">{error}</span>
                </div>
                <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
                  <X size={16} />
                </button>
              </div>
            )}

            <div 
              ref={messagesContainerRef}
              className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50"
            >
              {loading && messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-3"></div>
                  <p className="text-gray-500 text-sm">Loading messages...</p>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <MessageSquare size={48} className="text-gray-300 mb-2" />
                  <p className="text-sm">No messages yet</p>
                  <p className="text-sm text-gray-400 mt-1">Start a conversation</p>
                </div>
              ) : (
                messages.map((msg, idx) => {
                  const isAdmin = msg.isFromAdmin;
                  return (
                    <div
                      key={msg.id || idx}
                      className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`
                          max-w-[75%] rounded-lg p-3 shadow-sm
                          ${msg.isOptimistic ? 'opacity-70' : 'opacity-100'}
                          ${isAdmin
                            ? 'bg-blue-500 text-white'
                            : 'bg-white text-gray-800 border border-gray-200'
                          }
                        `}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          {isAdmin ? (
                            <User size={12} className="text-blue-100" />
                          ) : (
                            <User size={12} className="text-gray-400" />
                          )}
                          <span className={`text-xs font-semibold ${
                            isAdmin ? 'text-blue-100' : 'text-gray-600'
                          }`}>
                            {isAdmin ? 'Admin' : selectedInvestor.name}
                          </span>
                        </div>
                        <p className="break-words whitespace-pre-wrap text-sm">
                          {msg.message}
                        </p>
                        <div className={`flex items-center justify-end gap-1 mt-1.5 text-xs ${
                          isAdmin ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          {isAdmin && <CheckCheck size={14} />}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-4 bg-white border-t border-gray-200">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={sending || loading}
                />
                <button
                  onClick={sendMessage}
                  disabled={sending || !newMessage.trim() || loading}
                  className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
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
          <div className="flex-1 flex items-center justify-center text-gray-500 p-4">
            <div className="text-center">
              <MessageSquare size={48} className="mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-semibold">Select an investor</p>
              <p className="text-sm text-gray-400 mt-2">Choose an investor to start chatting</p>
              <button
                onClick={() => setShowSidebar(true)}
                className="md:hidden mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 inline-flex items-center gap-2"
              >
                <Menu size={16} />
                View Investors
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminChatDashboard;