
import React, { useEffect, useState, useRef } from "react";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import LiqudChrome from "./LiquidChrome";
import { 
  MessageCircle, 
  Users, 
  Clock, 
  Edit, 
  Trash2, 
  Check, 
  X,
  MoreVertical,
  Reply
} from "lucide-react";

export default function Chat() {
  const { user, role } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editText, setEditText] = useState("");
  const [replyToMessage, setReplyToMessage] = useState(null);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const q = query(
      collection(db, "chats", "global", "messages"),
      orderBy("timestamp", "asc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messagesData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMessages(messagesData);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const handleScroll = () => {
      if (messagesContainerRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
        const isAtBottom = scrollHeight - scrollTop <= clientHeight + 100;
        setShowScrollButton(!isAtBottom);
      }
    };

    const container = messagesContainerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll);
      return () => container.removeEventListener("scroll", handleScroll);
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = timestamp.toDate();
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    const date = timestamp.toDate();
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString([], {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }
  };

  const handleInputChange = (e) => {
    setNewMsg(e.target.value);

    if (!isTyping) {
      setIsTyping(true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 1000);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMsg.trim()) return;

    try {
      const messageData = {
        text: newMsg,
        senderId: user.uid,
        senderName: user.displayName || user.email?.split("@")[0] || "Anonymous",
        role: role || "Member",
        timestamp: serverTimestamp(),
        edited: false,
      };

      if (replyToMessage) {
        messageData.replyTo = {
          messageId: replyToMessage.id,
          senderName: replyToMessage.senderName,
          text: replyToMessage.text,
        };
      }

      await addDoc(collection(db, "chats", "global", "messages"), messageData);

      setNewMsg("");
      setReplyToMessage(null);
      setIsTyping(false);
    } catch (error) {
      console.error("Error sending message: ", error);
    }
  };

  const editMessage = async (messageId) => {
    if (!editText.trim() || editText === messages.find(m => m.id === messageId).text) {
      setEditingMessageId(null);
      setEditText("");
      return;
    }

    try {
      const messageRef = doc(db, "chats", "global", "messages", messageId);
      await updateDoc(messageRef, {
        text: editText,
        edited: true,
        editedAt: serverTimestamp(),
      });
      setEditingMessageId(null);
      setEditText("");
    } catch (error) {
      console.error("Error editing message: ", error);
    }
  };

  const deleteMessage = async (messageId) => {
    if (window.confirm("Are you sure you want to delete this message?")) {
      try {
        const messageRef = doc(db, "chats", "global", "messages", messageId);
        await deleteDoc(messageRef);
        setActiveMenuId(null);
      } catch (error) {
        console.error("Error deleting message: ", error);
      }
    }
  };

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  const getRoleColor = (role) => {
    switch (role?.toLowerCase()) {
      case "admin":
        return "bg-gradient-to-r from-red-500 to-pink-500";
      case "alumni":
        return "bg-gradient-to-r from-purple-500 to-blue-500";
      case "student":
        return "bg-gradient-to-r from-green-500 to-teal-500";
      default:
        return "bg-gradient-to-r from-gray-500 to-gray-700";
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role?.toLowerCase()) {
      case "admin":
        return "bg-red-500/20 text-red-200";
      case "alumni":
        return "bg-purple-500/20 text-purple-200";
      case "student":
        return "bg-green-500/20 text-green-200";
      default:
        return "bg-gray-500/20 text-gray-200";
    }
  };

  // Group messages by date
  const groupedMessages = messages.reduce((groups, message) => {
    const date = message.timestamp
      ? message.timestamp.toDate().toDateString()
      : "no-date";
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {});

  return (
    <div className="min-h-screen relative bg-transparent">
      {/* LiquidChrome Background */}
      <LiqudChrome/>

      {/* Content Container */}
      <div className="relative z-10 min-h-screen bg-transparent">
        <div className="max-w-6xl mx-auto px-4 py-8">
          {/* Chat Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/10 backdrop-blur-md rounded-2xl shadow-2xl p-4 mb-6 border border-black/20"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center shadow-md">
                    <MessageCircle className="w-6 h-6 text-white" />
                  </div>
                  <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white drop-shadow-md">
                    Alumni Community Chat
                  </h1>
                  <div className="flex items-center text-sm text-gray-200">
                    <Users className="w-4 h-4 mr-1" />
                    <span>{messages.length} messages</span>
                    <span className="mx-2">•</span>
                    <span>Online</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold text-white border-2 border-white">
                    A
                  </div>
                  <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-xs font-bold text-white border-2 border-white">
                    B
                  </div>
                  <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-xs font-bold text-white border-2 border-white">
                    C
                  </div>
                </div>
                <div className="text-xs bg-black/20 backdrop-blur-sm px-2 py-1 rounded-full text-gray-200">
                  +{Math.max(0, messages.length - 3)} online
                </div>
              </div>
            </div>
          </motion.div>

          {/* Reply Preview */}
          {replyToMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 bg-black/20 backdrop-blur-md rounded-lg p-3 border border-blue-500/30"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-blue-300">Replying to {replyToMessage.senderName}</div>
                  <div className="text-sm text-gray-300 truncate">{replyToMessage.text}</div>
                </div>
                <button
                  onClick={() => setReplyToMessage(null)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* Messages Container */}
          <div
            ref={messagesContainerRef}
            className="flex-1 overflow-y-auto p-4 space-y-6 bg-black/10 backdrop-blur-md rounded-2xl border border-black/20"
            style={{ maxHeight: "calc(100vh - 300px)" }}
          >
            {loading ? (
              <div className="flex justify-center items-center h-full">
                <div className="text-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full"
                  />
                  <p className="mt-4 text-gray-200">Loading messages...</p>
                </div>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-200">
                <div className="mb-6 p-4 bg-black/20 backdrop-blur-sm rounded-full">
                  <MessageCircle className="w-16 h-16 text-blue-400" />
                </div>
                <h3 className="text-2xl font-bold mb-2 text-white drop-shadow-md">
                  Welcome to the Alumni Chat!
                </h3>
                <p className="text-center max-w-md mb-6">
                  Start the conversation by sending a message to the community.
                  Connect with fellow alumni and students!
                </p>
                <div className="flex space-x-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"></div>
                  <div
                    className="w-3 h-3 bg-purple-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                  <div
                    className="w-3 h-3 bg-pink-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.4s" }}
                  ></div>
                </div>
              </div>
            ) : (
              Object.entries(groupedMessages).map(([date, dateMessages]) => (
                <div key={date}>
                  {/* Date Separator */}
                  <div className="flex items-center justify-center my-6">
                    <div className="px-4 py-1.5 bg-black/20 backdrop-blur-sm rounded-full text-xs font-medium text-gray-200">
                      {formatDate(dateMessages[0].timestamp)}
                    </div>
                  </div>

                  {/* Messages for this date */}
                  <div className="space-y-4 max-w-4xl mx-auto">
                    {dateMessages.map((msg) => {
                      const isCurrentUser = msg.senderId === user.uid;
                      return (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                          className={`group ${isCurrentUser ? "justify-end" : "justify-start"} flex`}
                        >
                          <div
                            className={`flex max-w-md ${isCurrentUser ? "flex-row-reverse" : "flex-row"}`}
                          >
                            {/* Avatar */}
                            <div className={`flex-shrink-0 ${isCurrentUser ? "ml-3" : "mr-3"}`}>
                              <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md ${getRoleColor(
                                  msg.role
                                )}`}
                              >
                                <span className="font-medium text-white">
                                  {getInitials(msg.senderName)}
                                </span>
                              </div>
                            </div>

                            {/* Message Container */}
                            <div className="flex flex-col">
                              {/* Reply Preview */}
                              {msg.replyTo && (
                                <div className={`mb-1 ${isCurrentUser ? "items-end" : "items-start"} flex`}>
                                  <div className="bg-black/20 backdrop-blur-sm rounded-lg p-2 border-l-2 border-blue-500 max-w-xs">
                                    <div className="text-xs text-blue-300">{msg.replyTo.senderName}</div>
                                    <div className="text-xs text-gray-300 truncate">{msg.replyTo.text}</div>
                                  </div>
                                </div>
                              )}

                              {/* Combined Message Box */}
                              <div className={`relative ${isCurrentUser ? "items-end" : "items-start"} flex flex-col`}>
                                <div
                                  className={`bg-black/20 backdrop-blur-md rounded-2xl shadow-md border border-black/20 overflow-hidden max-w-xs ${
                                    isCurrentUser ? "rounded-tr-none" : "rounded-tl-none"
                                  }`}
                                >
                                  {/* Header with sender info */}
                                  <div
                                    className={`px-4 py-2 border-b border-black/10 ${
                                      isCurrentUser
                                        ? "bg-indigo-500/20"
                                        : "bg-gray-500/20"
                                    } backdrop-blur-sm`}
                                  >
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center space-x-2">
                                        <span className="font-medium text-sm text-white">
                                          {msg.senderName}
                                        </span>
                                        <span
                                          className={`text-xs px-2 py-0.5 rounded-full ${getRoleBadgeColor(
                                            msg.role
                                          )}`}
                                        >
                                          {msg.role}
                                        </span>
                                      </div>
                                      <div className="flex items-center space-x-2">
                                        {msg.edited && (
                                          <span className="text-xs text-gray-400">edited</span>
                                        )}
                                        <span className="text-xs text-gray-200">
                                          {formatTime(msg.timestamp)}
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Message content or edit input */}
                                  <div className="p-4">
                                    {editingMessageId === msg.id ? (
                                      <div className="space-y-2">
                                        <textarea
                                          value={editText}
                                          onChange={(e) => setEditText(e.target.value)}
                                          className="w-full p-2 bg-black/30 rounded-lg text-white resize-none"
                                          rows={3}
                                          autoFocus
                                        />
                                        <div className="flex justify-end space-x-2">
                                          <button
                                            onClick={() => setEditingMessageId(null)}
                                            className="px-3 py-1 text-sm bg-gray-500/30 rounded-lg text-white"
                                          >
                                            Cancel
                                          </button>
                                          <button
                                            onClick={() => editMessage(msg.id)}
                                            className="px-3 py-1 text-sm bg-blue-500/30 rounded-lg text-white"
                                          >
                                            Save
                                          </button>
                                        </div>
                                      </div>
                                    ) : (
                                      <p className="text-sm text-gray-200">{msg.text}</p>
                                    )}
                                  </div>
                                </div>

                                {/* Message Actions */}
                                {!editingMessageId && (
                                  <div className={`mt-1 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
                                    <button
                                      onClick={() => setReplyToMessage(msg)}
                                      className="text-xs text-gray-400 hover:text-white flex items-center"
                                    >
                                      <Reply className="w-3 h-3 mr-1" />
                                      Reply
                                    </button>
                                    {isCurrentUser && (
                                      <div className="relative" ref={menuRef}>
                                        <button
                                          onClick={() => setActiveMenuId(activeMenuId === msg.id ? null : msg.id)}
                                          className="text-xs text-gray-400 hover:text-white"
                                        >
                                          <MoreVertical className="w-3 h-3" />
                                        </button>
                                        {activeMenuId === msg.id && (
                                          <div className="absolute right-0 mt-1 bg-black/80 backdrop-blur-md rounded-lg shadow-lg border border-black/20 z-10">
                                            <button
                                              onClick={() => {
                                                setEditText(msg.text);
                                                setEditingMessageId(msg.id);
                                                setActiveMenuId(null);
                                              }}
                                              className="flex items-center w-full px-3 py-2 text-sm text-white hover:bg-white/10"
                                            >
                                              <Edit className="w-3 h-3 mr-2" />
                                              Edit
                                            </button>
                                            <button
                                              onClick={() => deleteMessage(msg.id)}
                                              className="flex items-center w-full px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
                                            >
                                              <Trash2 className="w-3 h-3 mr-2" />
                                              Delete
                                            </button>
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}

            {/* Typing Indicator */}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center space-x-2 text-gray-200"
              >
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.4s" }}
                  ></div>
                </div>
                <span className="text-sm">Someone is typing...</span>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Scroll to Bottom Button */}
          <AnimatePresence>
            {showScrollButton && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={scrollToBottom}
                className="fixed bottom-24 right-6 bg-blue-600/80 text-white p-3 rounded-full shadow-lg hover:bg-blue-700/80 transition backdrop-blur-sm z-10"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 14l-7 7m0 0l-7-7m7 7V3"
                  />
                </svg>
              </motion.button>
            )}
          </AnimatePresence>

          {/* Input Area */}
          <div className="bg-black/10 backdrop-blur-md shadow-md p-4 border-t border-black/20">
            <div className="max-w-4xl mx-auto">
              <form onSubmit={sendMessage} className="flex items-center space-x-2">
                <div className="flex-1 relative">
                  <input
                    className="w-full p-4 pl-12 rounded-2xl bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 border border-black/30"
                    value={newMsg}
                    onChange={handleInputChange}
                    placeholder={replyToMessage ? `Reply to ${replyToMessage.senderName}...` : "Type your message..."}
                  />
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={!newMsg.trim()}
                  className={`p-4 rounded-2xl flex items-center justify-center ${
                    newMsg.trim()
                      ? "bg-blue-600/80 hover:bg-blue-700/80 text-white shadow-md"
                      : "bg-gray-500/20 text-gray-300 cursor-not-allowed"
                  } transition-all duration-300 backdrop-blur-sm`}
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                    />
                  </svg>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
