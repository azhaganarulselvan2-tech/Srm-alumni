// Announcement.jsx
import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  orderBy,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { motion, AnimatePresence } from "framer-motion";
import LiquidChrome from "./LiquidChrome";

export default function Announcements() {
  const { user, role, loading } = useAuth();
  const { theme } = useTheme();
  const [messages, setMessages] = useState([]);
  const [form, setForm] = useState({ subject: "", body: "", targetRole: "all" });
  const [showModal, setShowModal] = useState(false);
  const [editingMessage, setEditingMessage] = useState(null);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");

  // Generate gradients based on theme
  const heroGradient = `linear-gradient(135deg, ${theme.primaryColor} 0%, ${theme.secondaryColor} 100%)`;
  const buttonGradient = `linear-gradient(135deg, ${theme.primaryColor} 0%, ${theme.textAccent} 100%)`;
  const saveGradient = `linear-gradient(135deg, ${theme.textSuccess} 0%, ${theme.primaryColor} 100%)`;
  const editGradient = `linear-gradient(135deg, ${theme.textWarning} 0%, ${theme.primaryColor} 100%)`;

  // Fetch announcements
  const fetchMessages = async () => {
    try {
      const q = query(collection(db, "notifications"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error("Error fetching announcements:", err);
      setError("Failed to fetch announcements.");
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleFormChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.subject.trim() || !form.body.trim()) {
      setError("Subject and Body are required.");
      return;
    }
    if (!user || role !== "admin") {
      setError("Only admins can perform this action.");
      return;
    }
    setPosting(true);
    try {
      if (editingMessage) {
        await updateDoc(doc(db, "notifications", editingMessage.id), {
          ...form,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "notifications"), {
          ...form,
          createdAt: serverTimestamp(),
        });
      }
      setForm({ subject: "", body: "", targetRole: "all" });
      setEditingMessage(null);
      setShowModal(false);
      fetchMessages();
    } catch (err) {
      console.error("Error saving announcement:", err);
      setError("Failed to save announcement.");
    }
    setPosting(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this announcement?")) return;
    try {
      await deleteDoc(doc(db, "notifications", id));
      fetchMessages();
    } catch (err) {
      console.error("Error deleting announcement:", err);
      setError("Failed to delete announcement.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-transparent">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 rounded-full"
          style={{
            borderColor: theme.primaryColor,
            borderTopColor: "transparent"
          }}
        />
        <p className="ml-4 drop-shadow-md" style={{ color: theme.textColor }}>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-transparent">
        <p className="text-center text-lg drop-shadow-md" style={{ color: theme.textColor }}>
          Login to view announcements.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative bg-transparent">
      {/* LiquidChrome Background */}
      <LiquidChrome/>

      {/* Content Container */}
      <motion.section
        className="relative z-10 grid gap-6 p-6 max-w-7xl mx-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 
          className="animate-gradient-xl font-extrabold text-4xl md:text-5xl drop-shadow-2xl"
          style={{ 
            background: heroGradient,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent"
          }}
        >
          Announcements
        </h2>
        
        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-4 py-3 rounded-lg backdrop-blur-md border"
            style={{
              background: `linear-gradient(135deg, ${theme.textError}20 0%, ${theme.textError}10 100%)`,
              borderColor: `${theme.textError}50`,
              color: theme.textError
            }}
          >
            {error}
          </motion.div>
        )}
        
        {/* Admin Add Button */}
        {role === "admin" && (
          <motion.button
            whileHover={{ 
              scale: 1.05,
              boxShadow: `0 5px 15px -5px ${theme.primaryColor}40`
            }}
            whileTap={{ scale: 0.95 }}
            className="px-4 py-2 rounded-lg shadow transition backdrop-blur-sm border self-start"
            style={{
              background: buttonGradient,
              borderColor: theme.borderColor,
              color: "#ffffff"
            }}
            onClick={() => {
              setForm({ subject: "", body: "", targetRole: "all" });
              setEditingMessage(null);
              setShowModal(true);
            }}
          >
            + Add Announcement
          </motion.button>
        )}
        
        {/* Announcement List */}
        {messages.length === 0 ? (
          <p className="text-lg drop-shadow-md" style={{ color: theme.textColor }}>
            No announcements yet.
          </p>
        ) : (
          <motion.div layout className="grid gap-3">
            {messages.map((m) => (
              <motion.div
                key={m.id}
                className="p-4 rounded-2xl backdrop-blur-md shadow-lg border hover:shadow-xl transition-all duration-300"
                style={{
                  background: `linear-gradient(135deg, ${theme.cardBg} 0%, ${theme.primaryColor}10 100%)`,
                  borderColor: theme.borderColor
                }}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                whileHover={{
                  boxShadow: `0 10px 25px -5px ${theme.primaryColor}30`,
                  transform: "translateY(-2px)"
                }}
              >
                <h3 
                  className="font-bold text-lg"
                  style={{ color: theme.textColor }}
                >
                  {m.subject}
                </h3>
                <p style={{ color: theme.textSecondary }}>{m.body}</p>
                <p 
                  className="text-xs mt-2"
                  style={{ color: theme.textSecondary }}
                >
                  Target Role: {m.targetRole.charAt(0).toUpperCase() + m.targetRole.slice(1)} •{" "}
                  {m.createdAt?.toDate
                    ? m.createdAt.toDate().toLocaleString()
                    : "Just now"}
                </p>
                
                {/* Admin Edit/Delete */}
                {role === "admin" && (
                  <div className="flex gap-2 mt-3">
                    <motion.button
                      whileHover={{ 
                        scale: 1.05,
                        boxShadow: `0 5px 15px -5px ${theme.textWarning}40`
                      }}
                      whileTap={{ scale: 0.95 }}
                      className="px-3 py-1 rounded-lg transition backdrop-blur-sm"
                      style={{
                        background: editGradient,
                        color: "#000000"
                      }}
                      onClick={() => {
                        setEditingMessage(m);
                        setForm({
                          subject: m.subject,
                          body: m.body,
                          targetRole: m.targetRole,
                        });
                        setShowModal(true);
                      }}
                    >
                      Edit
                    </motion.button>
                    <motion.button
                      whileHover={{ 
                        scale: 1.05,
                        boxShadow: `0 5px 15px -5px ${theme.textError}40`
                      }}
                      whileTap={{ scale: 0.95 }}
                      className="px-3 py-1 rounded-lg transition backdrop-blur-sm"
                      style={{
                        background: `linear-gradient(135deg, ${theme.textError} 0%, ${theme.textWarning} 100%)`,
                        color: "#ffffff"
                      }}
                      onClick={() => handleDelete(m.id)}
                    >
                      Delete
                    </motion.button>
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}
        
        {/* Add/Edit Modal */}
        <AnimatePresence>
          {showModal && (
            <motion.div
              className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50 p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="p-6 rounded-2xl w-full max-w-md border shadow-2xl"
                style={{
                  background: `linear-gradient(135deg, ${theme.cardBg} 0%, ${theme.primaryColor}05 100%)`,
                  borderColor: theme.borderColor,
                  boxShadow: `0 25px 50px -12px ${theme.primaryColor}20`
                }}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <h2 
                  className="text-lg font-bold mb-3 drop-shadow-md"
                  style={{ 
                    color: theme.textColor,
                    textShadow: `0 2px 4px ${theme.bgColor}`
                  }}
                >
                  {editingMessage ? "Edit Announcement" : "Add Announcement"}
                </h2>
                {error && (
                  <p 
                    className="mb-2 p-2 rounded-lg"
                    style={{
                      color: theme.textError,
                      background: `linear-gradient(135deg, ${theme.textError}20 0%, ${theme.textError}10 100%)`
                    }}
                  >
                    {error}
                  </p>
                )}
                <form onSubmit={handleSave} className="grid gap-3">
                  <div>
                    <label 
                      className="block text-sm font-medium mb-1"
                      style={{ 
                        color: theme.textColor,
                        textShadow: `0 1px 2px ${theme.bgColor}`
                      }}
                    >
                      Subject *
                    </label>
                    <input
                      name="subject"
                      value={form.subject}
                      placeholder="Subject"
                      onChange={handleFormChange}
                      className="w-full p-3 border rounded-lg placeholder-gray-300 focus:ring-2 outline-none transition-all"
                      style={{
                        backgroundColor: `${theme.cardBg}CC`,
                        borderColor: theme.borderColor,
                        color: theme.textColor,
                        boxShadow: `inset 0 2px 4px ${theme.bgColor}`
                      }}
                      required
                    />
                  </div>
                  <div>
                    <label 
                      className="block text-sm font-medium mb-1"
                      style={{ 
                        color: theme.textColor,
                        textShadow: `0 1px 2px ${theme.bgColor}`
                      }}
                    >
                      Body *
                    </label>
                    <textarea
                      name="body"
                      value={form.body}
                      placeholder="Body"
                      onChange={handleFormChange}
                      className="w-full p-3 border rounded-lg placeholder-gray-300 focus:ring-2 outline-none transition-all"
                      style={{
                        backgroundColor: `${theme.cardBg}CC`,
                        borderColor: theme.borderColor,
                        color: theme.textColor,
                        boxShadow: `inset 0 2px 4px ${theme.bgColor}`
                      }}
                      rows="5"
                      required
                    />
                  </div>
                  <div>
                    <label 
                      className="block text-sm font-medium mb-1"
                      style={{ 
                        color: theme.textColor,
                        textShadow: `0 1px 2px ${theme.bgColor}`
                      }}
                    >
                      Target Role *
                    </label>
                    <select
                      name="targetRole"
                      value={form.targetRole}
                      onChange={handleFormChange}
                      className="w-full p-3 border rounded-lg focus:ring-2 outline-none transition-all"
                      style={{
                        backgroundColor: `${theme.cardBg}CC`,
                        borderColor: theme.borderColor,
                        color: theme.textColor,
                        boxShadow: `inset 0 2px 4px ${theme.bgColor}`
                      }}
                    >
                      <option value="all" style={{ backgroundColor: theme.bgColor }}>All</option>
                      <option value="admin" style={{ backgroundColor: theme.bgColor }}>Admin</option>
                      <option value="student" style={{ backgroundColor: theme.bgColor }}>Student</option>
                      <option value="alumni" style={{ backgroundColor: theme.bgColor }}>Alumni</option>
                    </select>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <motion.button
                      type="submit"
                      className="flex-1 py-2 text-white rounded-lg transition backdrop-blur-sm"
                      style={{
                        background: saveGradient,
                        boxShadow: `0 4px 14px ${theme.primaryColor}40`
                      }}
                      disabled={posting}
                      whileHover={{ 
                        scale: 1.05,
                        boxShadow: `0 6px 20px ${theme.primaryColor}60`
                      }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {posting ? "Saving..." : "Save"}
                    </motion.button>
                    <motion.button
                      type="button"
                      className="flex-1 py-2 border text-white rounded-lg transition backdrop-blur-sm"
                      style={{
                        borderColor: theme.borderColor,
                        color: theme.textColor,
                        background: `linear-gradient(135deg, ${theme.cardBg} 0%, ${theme.primaryColor}10 100%)`
                      }}
                      onClick={() => {
                        setShowModal(false);
                        setEditingMessage(null);
                        setError("");
                      }}
                      whileHover={{ 
                        scale: 1.05,
                        boxShadow: `0 4px 14px ${theme.primaryColor}20`
                      }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Cancel
                    </motion.button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    </div>
  );
} 