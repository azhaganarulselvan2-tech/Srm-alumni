
import React, { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  setDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Link } from "react-router-dom";
import { ExternalLink, X } from "lucide-react";
import LiquidChrome from "./LiquidChrome";
import { motion, AnimatePresence } from "framer-motion";

export default function Events() {
  const { role } = useAuth();
  const { theme } = useTheme();
  const [events, setEvents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedDomain, setSelectedDomain] = useState("");
  const [form, setForm] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showImageConverter, setShowImageConverter] = useState(false);
  const [converterLoading, setConverterLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Generate gradient from theme colors
  const heroGradient = `linear-gradient(135deg, ${theme?.primaryColor || '#EF4444'} 0%, ${theme?.secondaryColor || '#3B82F6'} 100%)`;

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [search, selectedType, selectedLocation, selectedDomain, events]);

  async function loadEvents() {
    setLoading(true);
    setError("");
    try {
      const q = query(collection(db, "events"));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setEvents(list);
      setFiltered(list);
    } catch (err) {
      console.error("Error loading events:", err);
      setError("Failed to load events. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const normalize = (val) => (val ? val.toString().toLowerCase().trim() : "");

  function applyFilters() {
    let data = [...events];

    if (search.trim()) {
      const s = normalize(search);
      data = data.filter(
        (e) =>
          normalize(e.title).includes(s) ||
          normalize(e.organizer).includes(s) ||
          normalize(e.type).includes(s) ||
          normalize(e.location).includes(s) ||
          normalize(e.domain).includes(s)
      );
    }

    if (selectedType) {
      const t = normalize(selectedType);
      data = data.filter((e) => normalize(e.type) === t);
    }

    if (selectedLocation) {
      const loc = normalize(selectedLocation);
      data = data.filter((e) => normalize(e.location) === loc);
    }

    if (selectedDomain) {
      const d = normalize(selectedDomain);
      data = data.filter((e) => normalize(e.domain) === d);
    }

    setFiltered(data);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.title || !form.date) {
      setError("Title and Date are required!");
      return;
    }

    try {
      if (editingId) {
        await updateDoc(doc(db, "events", editingId), form);
      } else {
        const id = form.title.replace(/\s+/g, "-").toLowerCase();
        await setDoc(doc(db, "events", id), form);
      }

      setForm({});
      setEditingId(null);
      setShowModal(false);
      loadEvents();
    } catch (err) {
      console.error("Error saving event:", err);
      setError("Failed to save event. Please try again.");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this event?")) return;
    try {
      await deleteDoc(doc(db, "events", id));
      loadEvents();
    } catch (err) {
      console.error("Error deleting event:", err);
      alert("Failed to delete event. Please try again.");
    }
  }

  const openImageConverter = () => {
    setShowImageConverter(true);
    setConverterLoading(true);
  };

  const closeImageConverter = () => {
    setShowImageConverter(false);
    setConverterLoading(true);
  };

  const eventTypes = [...new Set(events.map((e) => normalize(e.type)).filter(Boolean))];
  const locations = [...new Set(events.map((e) => normalize(e.location)).filter(Boolean))];
  const domains = [...new Set(events.map((e) => normalize(e.domain)).filter(Boolean))];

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
          <p className="ml-4 text-white">Loading events...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative bg-transparent">
      {/* LiquidChrome Background */}
      <LiquidChrome/>
      
      {/* Content Container */}
      <div className="relative z-10 min-h-screen bg-transparent">
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-100/20 backdrop-blur-md border border-red-400/50 text-red-200 px-4 py-3 rounded-lg mb-6"
            >
              <strong>Error: </strong>{error}
              <button 
                onClick={loadEvents}
                className="ml-4 bg-red-600/80 text-white px-3 py-1 rounded text-sm hover:bg-red-700/80 transition-colors"
              >
                Retry
              </button>
            </motion.div>
          )}

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 
              className="text-5xl font-bold mb-4 drop-shadow-2xl animate-gradient-x"
              style={{ 
                background: heroGradient,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent"
              }}
            >
              Events
            </h1>
            <p className="text-gray-200 text-lg max-w-2xl mx-auto backdrop-blur-sm bg-black/10 rounded-xl p-4">
              Discover and participate in exciting alumni events, networking sessions, and professional gatherings.
            </p>
          </motion.div>

          {/* Enhanced Search and Filter Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-black/10 backdrop-blur-md rounded-2xl shadow-2xl p-6 mb-8 border border-black/20"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search events by title, organizer, type, or location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-4 pr-4 py-3 border border-black/30 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300"
                />
              </div>

              <div className="flex gap-4">
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="flex-1 px-4 py-3 border border-black/30 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 bg-black/20 backdrop-blur-sm text-white"
                >
                  <option value="" className="bg-gray-800">All Types</option>
                  {eventTypes.map((t, i) => (
                    <option key={i} value={t} className="bg-gray-800">
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </option>
                  ))}
                </select>
                
                {role === "admin" && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { setForm({}); setEditingId(null); setShowModal(true); }}
                    className="px-4 py-3 text-white rounded-xl hover:opacity-90 transition-colors flex items-center gap-2 backdrop-blur-sm"
                    style={{ background: heroGradient }}
                  >
                    + Add Event
                  </motion.button>
                )}
              </div>
            </div>

            {/* Advanced Filters */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="px-3 py-2 border border-black/30 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent bg-black/20 backdrop-blur-sm text-white"
              >
                <option value="" className="bg-gray-800">All Locations</option>
                {locations.map((location, i) => (
                  <option key={i} value={location} className="bg-gray-800">
                    {location.charAt(0).toUpperCase() + location.slice(1)}
                  </option>
                ))}
              </select>

              <select
                value={selectedDomain}
                onChange={(e) => setSelectedDomain(e.target.value)}
                className="px-3 py-2 border border-black/30 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent bg-black/20 backdrop-blur-sm text-white"
              >
                <option value="" className="bg-gray-800">All Domains</option>
                {domains.map((domain, i) => (
                  <option key={i} value={domain} className="bg-gray-800">
                    {domain.charAt(0).toUpperCase() + domain.slice(1)}
                  </option>
                ))}
              </select>

              <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setSearch("");
                  setSelectedType("");
                  setSelectedLocation("");
                  setSelectedDomain("");
                }}
                className="px-3 py-2 border border-red-400/90 text-white rounded-lg transition hover:opacity-90 backdrop-blur-sm"
                style={{ background: heroGradient }}
              >
                Reset Filters
              </motion.button>
            </div>
          </motion.div>

          {/* Results Count */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-6 bg-black/10 backdrop-blur-sm rounded-xl p-4 inline-block"
          >
            <p className="text-white text-lg font-medium drop-shadow-md">
              Showing {filtered.length} of {events.length} events
            </p>
          </motion.div>

          {/* Events Grid */}
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-8"
          >
            <AnimatePresence>
              {filtered.map((event, index) => (
                <motion.div
                  key={event.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -20 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.2 } }}
                  className="bg-black/20 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden hover:shadow-2xl transition-all duration-300 border border-black/20"
                >
                  {/* Event Thumbnail */}
                  {event.photoUrl && (
                    <img
                      src={event.photoUrl}
                      alt={event.title}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  
                  <div className="p-6">
                    <h3 
                      className="font-bold text-lg text-white drop-shadow-md mb-2"
                      style={{ 
                        background: heroGradient,
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent"
                      }}
                    >
                      {event.title}
                    </h3>
                    
                    <div className="space-y-2 text-gray-200">
                      <div className="flex items-center gap-2">
                        <span className="text-blue-400 font-semibold">Date:</span>
                        <span>{event.date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-blue-400 font-semibold">Type:</span>
                        <span>{event.type}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-blue-400 font-semibold">Domain:</span>
                        <span>{event.domain}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-blue-400 font-semibold">Location:</span>
                        <span>{event.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-blue-400 font-semibold">Organizer:</span>
                        <span>{event.organizer}</span>
                      </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-2 mt-4">
                      <Link
                        to={`/events/${event.id}`}
                        className="flex-1 border border-blue-400/30 text-white px-4 py-2 rounded-lg transition hover:opacity-90 text-center backdrop-blur-sm"
                        style={{ background: heroGradient }}
                      >
                        Read More
                      </Link>

                      {role === "admin" && (
                        <>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => { setForm(event); setEditingId(event.id); setShowModal(true); }}
                            className="bg-yellow-500/80 border border-yellow-400/30 text-white px-3 py-2 rounded-lg transition hover:bg-yellow-500/90 backdrop-blur-sm"
                          >
                            Edit
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDelete(event.id)}
                            className="bg-red-500/80 border border-red-400/30 text-white px-3 py-2 rounded-lg transition hover:bg-red-500/90 backdrop-blur-sm"
                          >
                            Delete
                          </motion.button>
                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {/* Empty State */}
          <AnimatePresence>
            {filtered.length === 0 && !loading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-center py-16 bg-black/10 backdrop-blur-sm rounded-2xl"
              >
                <h3 className="text-2xl font-semibold text-white mb-2 drop-shadow-md">
                  {events.length === 0 ? 'No events created yet' : 'No events found'}
                </h3>
                <p className="text-gray-200 text-lg drop-shadow-md">
                  {events.length === 0 
                    ? 'Be the first to create an event!' 
                    : 'Try adjusting your search or filter criteria'
                  }
                </p>
                {role === "admin" && events.length === 0 && (
                  <button 
                    onClick={() => { setForm({}); setEditingId(null); setShowModal(true); }}
                    className="mt-4 text-white px-6 py-2 rounded-lg hover:opacity-90 transition-colors backdrop-blur-sm"
                    style={{ background: heroGradient }}
                  >
                    Create First Event
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Add/Edit Event Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-black/20 backdrop-blur-lg rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden border border-black/30"
          >
            <div className="p-6 max-h-[80vh] overflow-y-auto">
              <h2 className="text-xl font-bold mb-4 text-white">{editingId ? "Edit Event" : "Add Event"}</h2>
              
              {error && <div className="mb-4 p-3 bg-red-500/20 text-red-200 rounded backdrop-blur-sm">{error}</div>}
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {[
                  { key: "title", placeholder: "Title", type: "text", required: true },
                  { key: "type", placeholder: "Type", type: "text" },
                  { key: "domain", placeholder: "Department", type: "text" },
                  { key: "date", placeholder: "", type: "date", required: true },
                  { key: "location", placeholder: "Location", type: "text" },
                  { key: "organizer", placeholder: "Organizer", type: "text" },
                ].map((field) => (
                  <input
                    key={field.key}
                    type={field.type}
                    placeholder={field.placeholder}
                    value={form[field.key] || ""}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                    className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300"
                    required={field.required}
                  />
                ))}

                {/* Photo URL Field with Helper */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Banner URL"
                    value={form.photoUrl || ""}
                    onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                    className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 pr-10"
                  />
                  <button
                    type="button"
                    onClick={openImageConverter}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-blue-400 hover:text-blue-300 transition"
                    title="Open Image URL Converter"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>

                <textarea
                  placeholder="Description"
                  value={form.description || ""}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300"
                  rows="3"
                />
                
                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-2 border border-black/30 text-white rounded-lg hover:bg-black/10 transition-colors backdrop-blur-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 text-white rounded-lg hover:opacity-90 transition-colors backdrop-blur-sm"
                    style={{ background: heroGradient }}
                  >
                    {editingId ? "Update" : "Add"}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}

      {/* Image Converter Modal */}
      {showImageConverter && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50">
          <div className="backdrop-blur-md bg-gray-900/80 border border-black/20 rounded-2xl shadow-2xl w-full max-w-6xl h-[80vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-black/20">
              <h3 className="text-lg font-semibold text-white">Image to URL Converter</h3>
              <button
                onClick={closeImageConverter}
                className="p-2 hover:bg-black/10 rounded-full transition duration-200"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            {converterLoading && (
              <div className="flex flex-col items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mb-4"></div>
                <p className="text-gray-300">Loading converter...</p>
              </div>
            )}

            <div className="flex-1">
              <iframe
                src="https://www.imagetourl.org/"
                width="100%"
                height="100%"
                style={{ 
                  border: 'none', 
                  borderRadius: '0 0 12px 12px',
                  opacity: converterLoading ? 0 : 1,
                  transition: 'opacity 0.3s ease-in-out'
                }}
                onLoad={() => setConverterLoading(false)}
                title="Image to URL Converter"
                allowFullScreen
                allow="camera *; microphone *"
              />
            </div>

            <div className="p-3 border-t border-black/20 text-center">
              <p className="text-sm text-gray-400">
                Powered by <a href="https://www.imagetourl.org/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">imagetourl.org</a>
              </p>
            </div>
          </div>
        </div>
      )}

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
