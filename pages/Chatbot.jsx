// Chatbot.jsx
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, MessageSquare, X, Copy, ThumbsUp, ThumbsDown, RotateCcw } from "lucide-react";
import LiquidChrome from "./LiquidChrome";
import { useTheme } from "../context/ThemeContext";

export default function Chatbot() {
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([
    {
      role: "assistant",
      content: "Hello! I'm your alumni assistant. I can help you with events, fundraising campaigns, internships, or anything related to our alumni platform. How can I assist you today?"
    }
  ]);
  const { theme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState({});
  const chatContainerRef = useRef(null);

  // Generate gradient from theme colors
  const heroGradient = `linear-gradient(135deg, ${theme?.primaryColor || '#3B82F6'} 0%, ${theme?.secondaryColor || '#8B5CF6'} 100%)`;

  // Auto-scroll to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory, loading]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || loading) return;

    // Add user message to chat history
    const userMessage = message.trim();
    setChatHistory(prev => [...prev, { role: "user", content: userMessage }]);
    setLoading(true);
    setError("");
    setMessage("");

    try {
      // Call your actual API endpoint
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: userMessage }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.details || 'Failed to get response');
      }

      // Add AI response to chat history
      setChatHistory(prev => [...prev, { 
        role: "assistant", 
        content: data.reply,
        id: Date.now()
      }]);

    } catch (err) {
      console.error("Chatbot request error:", err);
      setError(err.message || "Failed to get response. Please try again.");
      
      // Add error message to chat
      setChatHistory(prev => [...prev, { 
        role: "assistant", 
        content: `
          <div style="color: #ff6b6b; padding: 10px; background: rgba(255, 107, 107, 0.1); border-radius: 8px; border-left: 3px solid #ff6b6b;">
            <p><strong>⚠️ Connection Error</strong></p>
            <p>I'm having trouble connecting to the alumni database. This might be because:</p>
            <ul style="margin: 5px 0; padding-left: 20px;">
              <li>The server is temporarily unavailable</li>
              <li>There's a network connection issue</li>
              <li>The API keys are not properly configured</li>
            </ul>
            <p>Please try again in a moment, or contact support if the issue persists.</p>
          </div>
        `,
        isError: true
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyMessage = (content) => {
    // Extract text from HTML content
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;
    const text = tempDiv.textContent || tempDiv.innerText || '';
    
    navigator.clipboard.writeText(text);
    
    // Show temporary feedback
    setFeedback(prev => ({ ...prev, [content]: 'copied' }));
    setTimeout(() => {
      setFeedback(prev => {
        const newFeedback = { ...prev };
        delete newFeedback[content];
        return newFeedback;
      });
    }, 2000);
  };

  const handleFeedback = (messageId, isPositive) => {
    setFeedback(prev => ({ ...prev, [messageId]: isPositive ? 'liked' : 'disliked' }));
    // In a real app, send this feedback to your backend
    console.log(`Feedback: ${isPositive ? 'Positive' : 'Negative'} for message ${messageId}`);
  };

  const handleClearChat = () => {
    if (window.confirm("Clear all chat history?")) {
      setChatHistory([
        {
          role: "assistant",
          content: "Hello! I'm your alumni assistant. I can help you with events, fundraising campaigns, internships, or anything related to our alumni platform. How can I assist you today?"
        }
      ]);
      setFeedback({});
    }
  };

  const handleExampleQuestion = (question) => {
    setMessage(question);
    // Auto-send after a short delay
    setTimeout(() => {
      const fakeEvent = { preventDefault: () => {} };
      handleSendMessage(fakeEvent);
    }, 100);
  };

  const exampleQuestions = [
    "What events are coming up?",
    "Show me fundraising campaigns",
    "Are there any internship opportunities?",
    "List alumni from computer science",
    "What mentorship programs are available?",
    "Show recent notifications"
  ];

  // Function to render HTML content safely
  const renderHTML = (htmlContent) => {
    return { __html: htmlContent };
  };

  return (
    <div className="min-h-screen relative bg-transparent">
      {/* LiquidChrome Background */}
      <LiquidChrome/>

      {/* Content Container */}
      <div className="relative z-10 min-h-screen bg-transparent">
        <div className="max-w-6xl mx-auto px-4 py-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 
              className="animate-gradient-xl font-extrabold text-4xl md:text-5xl drop-shadow-2xl mb-4"
              style={{ 
                background: heroGradient,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent"
              }}
            >
              AI Alumni Assistant
            </h1>
            <p className="text-gray-200 text-lg max-w-2xl mx-auto backdrop-blur-sm bg-black/10 rounded-xl p-4">
              Ask about events, fundraising campaigns, internships, alumni directory, or anything related to our alumni platform.
            </p>
          </motion.div>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-100/20 backdrop-blur-md border border-red-400/50 text-red-200 px-4 py-3 rounded-lg mb-6 flex justify-between items-center"
            >
              <div className="flex-1">
                <strong className="block mb-1">⚠️ API Connection Error:</strong>
                <span className="text-sm">{error}</span>
              </div>
              <button
                onClick={() => setError("")}
                className="ml-4 bg-red-600/80 text-white px-3 py-1 rounded text-sm hover:bg-red-700/80 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {/* Example Questions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <p className="text-gray-200 mb-3 text-sm">Try asking:</p>
            <div className="flex flex-wrap gap-2">
              {exampleQuestions.map((question, index) => (
                <motion.button
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleExampleQuestion(question)}
                  className="px-3 py-2 bg-black/20 backdrop-blur-sm rounded-lg text-gray-200 text-sm hover:bg-black/30 transition-colors border border-black/20 hover:border-blue-500/30"
                  style={{ 
                    borderColor: `rgba(${theme?.primaryColor || '59, 130, 246'}, 0.1)`,
                  }}
                >
                  {question}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Chat Container */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-black/10 backdrop-blur-md rounded-2xl shadow-2xl p-6 border border-black/20"
            style={{ 
              borderColor: `rgba(${theme?.primaryColor || '59, 130, 246'}, 0.2)`,
            }}
          >
            {/* Chat Header */}
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background: heroGradient }}
                >
                  <MessageSquare className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-medium">Alumni Assistant</h3>
                  <p className="text-gray-300 text-xs">Connected to real-time alumni database</p>
                </div>
              </div>
              <button
                onClick={handleClearChat}
                className="flex items-center gap-1 px-3 py-1 bg-black/20 backdrop-blur-sm rounded-lg text-gray-300 text-sm hover:bg-black/30 transition-colors"
                style={{ 
                  borderColor: `rgba(${theme?.primaryColor || '59, 130, 246'}, 0.2)`,
                }}
              >
                <RotateCcw className="w-3 h-3" />
                Clear Chat
              </button>
            </div>

            {/* Chat History */}
            <div 
              ref={chatContainerRef}
              className="max-h-[60vh] overflow-y-auto mb-4 pr-2 space-y-4"
            >
              <AnimatePresence>
                {chatHistory.map((chat, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className={`flex ${chat.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div className={`relative group ${chat.role === "user" ? "text-right" : "text-left"}`}>
                      <div
                        className={`inline-block p-4 rounded-lg backdrop-blur-sm max-w-[85%] ${
                          chat.role === "user"
                            ? "text-white"
                            : chat.isError
                            ? "text-red-200 border border-red-500/30"
                            : "text-gray-200"
                        }`}
                        style={{
                          background: chat.role === "user" 
                            ? heroGradient.replace('135deg', '45deg') 
                            : chat.isError
                            ? 'rgba(239, 68, 68, 0.2)'
                            : 'rgba(0, 0, 0, 0.25)'
                        }}
                      >
                        {chat.role === "assistant" && chat.content.includes('<') ? (
                          <div 
                            dangerouslySetInnerHTML={renderHTML(chat.content)}
                            className="prose prose-invert max-w-none"
                          />
                        ) : (
                          <p className="text-sm whitespace-pre-wrap">{chat.content}</p>
                        )}
                      </div>
                      
                      {/* Message Actions */}
                      {chat.role === "assistant" && !chat.isError && (
                        <div className="absolute -right-8 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
                          <button
                            onClick={() => handleCopyMessage(chat.content)}
                            className="p-1 bg-black/50 backdrop-blur-sm rounded text-gray-300 hover:text-white hover:bg-black/70 transition-colors"
                            title="Copy"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleFeedback(chat.id || index, true)}
                            className={`p-1 backdrop-blur-sm rounded transition-colors ${
                              feedback[chat.id || index] === 'liked' 
                                ? 'bg-green-500/50 text-green-200' 
                                : 'bg-black/50 text-gray-300 hover:text-white hover:bg-black/70'
                            }`}
                            title="Helpful"
                          >
                            <ThumbsUp className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleFeedback(chat.id || index, false)}
                            className={`p-1 backdrop-blur-sm rounded transition-colors ${
                              feedback[chat.id || index] === 'disliked' 
                                ? 'bg-red-500/50 text-red-200' 
                                : 'bg-black/50 text-gray-300 hover:text-white hover:bg-black/70'
                            }`}
                            title="Not helpful"
                          >
                            <ThumbsDown className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
                
                {loading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex justify-start"
                  >
                    <div className="inline-block p-4 rounded-lg bg-black/20 text-gray-200 backdrop-blur-sm">
                      <div className="flex items-center gap-2">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full"
                          style={{ borderColor: theme?.primaryColor || '#3B82F6' }}
                        />
                        <span className="text-sm">Querying alumni database...</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask about events, fundraising, internships, alumni directory..."
                className="flex-1 p-3 border rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 focus:ring-2 focus:border-transparent transition-all"
                style={{ 
                  borderColor: `rgba(${theme?.primaryColor || '59, 130, 246'}, 0.3)`,
                  focusRingColor: theme?.primaryColor || '#3B82F6'
                }}
                disabled={loading}
                autoFocus
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                disabled={loading || !message.trim()}
                className="p-3 text-white rounded-lg hover:opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed backdrop-blur-sm"
                style={{ background: heroGradient }}
              >
                {loading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                  />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </motion.button>
            </form>
          </motion.div>

          {/* Information Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-6 text-center text-gray-400 text-sm"
          >
            <p>This chatbot connects to the live alumni database and uses AI to provide real-time information.</p>
            <p className="mt-1">Data includes events, fundraising, internships, alumni directory, and mentorship programs.</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}