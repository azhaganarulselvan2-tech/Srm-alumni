
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import LiquidChrome from "./LiquidChrome";

export default function EventDetails() {
  const { id } = useParams();
  const { role } = useAuth();
  const { theme } = useTheme();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});

  // Generate gradient from theme colors
  const heroGradient = `linear-gradient(135deg, ${theme?.primaryColor || '#EF4444'} 0%, ${theme?.secondaryColor || '#3B82F6'} 100%)`;

  useEffect(() => {
    loadEvent();
  }, [id]);

  async function loadEvent() {
    try {
      const snap = await getDoc(doc(db, "events", id));
      if (snap.exists()) {
        setEvent({ id: snap.id, ...snap.data() });
        setForm(snap.data());
      }
    } catch (err) {
      console.error("Error fetching event:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      await updateDoc(doc(db, "events", id), form);
      setEvent({ ...event, ...form });
      setEditing(false);
    } catch (err) {
      console.error("Error updating event:", err);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen relative bg-transparent">
        <LiquidChrome />
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 rounded-full"
            style={{ 
              background: heroGradient,
              border: '4px solid transparent',
              borderTopColor: 'transparent'
            }}
          />
          <p className="ml-4 text-white drop-shadow-md">Loading...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen relative bg-transparent">
        <LiquidChrome />
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <p className="text-center text-gray-200 text-lg drop-shadow-md">Event not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative bg-transparent">
      {/* LiquidChrome Background */}
      <LiquidChrome/>

      {/* Content Container */}
      <motion.section
        className="relative z-10 p-6 max-w-3xl mx-auto bg-black/20 backdrop-blur-md rounded-2xl border border-black/20 shadow-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 
          className="text-3xl font-bold text-white mb-4 drop-shadow-md animate-gradient-x"
          style={{ 
            background: heroGradient,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent"
          }}
        >
          {event.title}
        </h1>

        {/* Photo */}
        {event.photoUrl && (
          <img
            src={event.photoUrl}
            alt={event.title}
            className="w-full max-h-96 object-cover rounded-lg mb-4 border border-black/20"
          />
        )}

        {/* Event Details */}
        {!editing ? (
          <div className="space-y-2 text-gray-200">
            {event.date && (
              <p>
                <strong className="text-blue-400">Date:</strong> {event.date}
              </p>
            )}
            {event.type && (
              <p>
                <strong className="text-blue-400">Type:</strong> {event.type}
              </p>
            )}
            {event.domain && (
              <p>
                <strong className="text-blue-400">Domain:</strong> {event.domain}
              </p>
            )}
            {event.location && (
              <p>
                <strong className="text-blue-400">Location:</strong> {event.location}
              </p>
            )}
            {event.organizer && (
              <p>
                <strong className="text-blue-400">Organizer:</strong> {event.organizer}
              </p>
            )}

            {/* Description with Markdown */}
            {event.description && (
              <div className="mt-4 prose prose-invert">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {event.description}
                </ReactMarkdown>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-200">Title *</label>
              <input
                type="text"
                placeholder="Title"
                value={form.title || ""}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 focus:ring-2 focus:ring-blue-400 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-200">Date *</label>
              <input
                type="date"
                value={form.date || ""}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 focus:ring-2 focus:ring-blue-400 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-200">Type</label>
              <input
                type="text"
                placeholder="Type"
                value={form.type || ""}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 focus:ring-2 focus:ring-blue-400 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-200">Domain</label>
              <input
                type="text"
                placeholder="Domain"
                value={form.domain || ""}
                onChange={(e) => setForm({ ...form, domain: e.target.value })}
                className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 focus:ring-2 focus:ring-blue-400 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-200">Location</label>
              <input
                type="text"
                placeholder="Location"
                value={form.location || ""}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 focus:ring-2 focus:ring-blue-400 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-200">Organizer</label>
              <input
                type="text"
                placeholder="Organizer"
                value={form.organizer || ""}
                onChange={(e) => setForm({ ...form, organizer: e.target.value })}
                className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 focus:ring-2 focus:ring-blue-400 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-200">Photo URL</label>
              <input
                type="text"
                placeholder="Photo URL"
                value={form.photoUrl || ""}
                onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 focus:ring-2 focus:ring-blue-400 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-200">Description (Markdown)</label>
              <textarea
                placeholder="Write your content in Markdown (bold **text**, italic *text*, lists, links, etc.)"
                value={form.description || ""}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 focus:ring-2 focus:ring-blue-400 outline-none min-h-[200px]"
              />
            </div>
            <div className="flex gap-2">
              <motion.button
                type="button"
                className="flex-1 py-2 border border-black/30 text-white rounded-lg hover:bg-black/10 transition backdrop-blur-sm"
                onClick={() => setEditing(false)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Cancel
              </motion.button>
              <motion.button
                type="submit"
                className="flex-1 py-2 text-white rounded-lg hover:opacity-90 transition backdrop-blur-sm"
                style={{ background: heroGradient }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Save
              </motion.button>
            </div>
          </form>
        )}

        {/* Admin Edit button */}
        {role === "admin" && !editing && (
          <motion.button
            className="mt-4 px-3 py-1 text-white rounded-lg hover:opacity-90 transition backdrop-blur-sm"
            style={{ background: heroGradient }}
            onClick={() => setEditing(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Edit
          </motion.button>
        )}
      </motion.section>

      {/* Add animation styles */}
      <style jsx>{`
        @keyframes gradient-x {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }
        
        .animate-gradient-x {
          animation: gradient-x 3s ease infinite;
          background-size: 200% 200%;
        }
      `}</style>
    </div>
  );
}
