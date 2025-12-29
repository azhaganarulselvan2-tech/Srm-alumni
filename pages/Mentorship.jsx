// src/pages/Internship.jsx
import React, { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  setDoc,
  deleteDoc,
  doc,
  query,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Briefcase, Building, User, Mail, Calendar, Tag } from "lucide-react";
import LiquidChrome from "./LiquidChrome";

export default function Internship() {
  const { user, role, loading } = useAuth();
  const { theme } = useTheme();
  const [posts, setPosts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: "",
    company: "",
    description: "",
    postedBy: "",
    contact: "",
    domain: "",
    type: "",
    category: "",
    date: "",
  });
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [domainFilter, setDomainFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  // Generate gradient from theme colors
  const heroGradient = `linear-gradient(135deg, ${theme?.primaryColor || '#EF4444'} 0%, ${theme?.secondaryColor || '#3B82F6'} 100%)`;
  
  // Create inline style for gradient text
  const gradientTextStyle = {
    background: heroGradient,
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
    color: "transparent"
  };

  // Get type color based on type
  const getTypeColor = (type) => {
    switch(type?.toLowerCase()) {
      case 'internship': return 'from-blue-500 to-cyan-500';
      case 'job': return 'from-green-500 to-emerald-500';
      case 'hackathon': return 'from-purple-500 to-pink-500';
      case 'fellowship': return 'from-orange-500 to-red-500';
      case 'scholarship': return 'from-yellow-500 to-amber-500';
      default: return 'from-gray-500 to-gray-700';
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [search, posts, domainFilter, typeFilter]);

  async function fetchPosts() {
    try {
      const q = query(collection(db, "internships"));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setPosts(list);
      setFiltered(list);
    } catch (err) {
      console.error("Error fetching internships:", err);
      setError("Failed to fetch opportunities.");
    }
  }

  function applyFilters() {
    let data = [...posts];

    if (search.trim()) {
      const s = search.toLowerCase();
      data = data.filter(
        (p) =>
          (p.title || "").toLowerCase().includes(s) ||
          (p.company || "").toLowerCase().includes(s) ||
          (p.description || "").toLowerCase().includes(s) ||
          (p.postedBy || "").toLowerCase().includes(s) ||
          (p.contact || "").toLowerCase().includes(s) ||
          (p.domain || "").toLowerCase().includes(s) ||
          (p.type || "").toLowerCase().includes(s) ||
          (p.category || "").toLowerCase().includes(s)
      );
    }

    if (domainFilter !== "All") {
      data = data.filter(
        (p) => (p.domain || "").toLowerCase() === domainFilter.toLowerCase()
      );
    }

    if (typeFilter !== "All") {
      data = data.filter(
        (p) => (p.type || "").toLowerCase() === typeFilter.toLowerCase()
      );
    }

    setFiltered(data);
  }

  function handleFormChange(e) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function handleSavePost(e) {
    e.preventDefault();
    setError("");

    if (!user || (role !== "admin" && role !== "alumni")) {
      setError("Only admins and alumni can manage opportunities.");
      return;
    }

    if (
      !form.title ||
      !form.company ||
      !form.description ||
      !form.postedBy ||
      !form.contact ||
      !form.domain ||
      !form.type ||
      !form.category ||
      (form.category === "Alumni Lecture Class" && !form.date)
    ) {
      setError("All fields are required.");
      return;
    }

    try {
      if (editingId) {
        await updateDoc(doc(db, "internships", editingId), form);
      } else {
        const id = Date.now().toString();
        await setDoc(doc(db, "internships", id), {
          ...form,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
        });
      }
      await fetchPosts();
      setShowModal(false);
      setForm({
        title: "",
        company: "",
        description: "",
        postedBy: "",
        contact: "",
        domain: "",
        type: "",
        category: "",
        date: "",
      });
      setEditingId(null);
    } catch (err) {
      console.error(err);
      setError("Failed to save opportunity.");
    }
  }

  async function handleDeletePost(id) {
    if (!window.confirm("Delete this opportunity?")) return;
    try {
      await deleteDoc(doc(db, "internships", id));
      await fetchPosts();
    } catch (err) {
      console.error(err);
      setError("Failed to delete opportunity.");
    }
  }

  function openEdit(post) {
    setForm(post);
    setEditingId(post.id);
    setShowModal(true);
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
          <p className="ml-4 text-white">Loading opportunities...</p>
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
                onClick={fetchPosts}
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
              className="text-5xl font-bold mb-4 drop-shadow-2xl"
              style={gradientTextStyle}
            >
              Mentorship, Internship & Opportunities
            </h1>
            <p className="text-gray-200 text-lg max-w-2xl mx-auto backdrop-blur-sm bg-black/10 rounded-xl p-4">
              Explore internships, jobs, and other opportunities posted by alumni and admins.
            </p>
          </motion.div>

          {/* Filters + Search */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-black/10 backdrop-blur-md rounded-2xl shadow-2xl p-6 mb-8 border border-black/20"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search opportunities..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-black/30 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300"
                />
              </div>

              <select
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
                className="px-4 py-3 border border-black/30 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 bg-black/20 backdrop-blur-sm text-white"
              >
                <option value="All" className="bg-gray-800">All Domains</option>
                <option value="Technology" className="bg-gray-800">Technology</option>
                <option value="Finance" className="bg-gray-800">Finance</option>
                <option value="Healthcare" className="bg-gray-800">Healthcare</option>
                <option value="Research" className="bg-gray-800">Research</option>
                <option value="Education" className="bg-gray-800">Education</option>
                <option value="Design" className="bg-gray-800">Design</option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-4 py-3 border border-black/30 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 bg-black/20 backdrop-blur-sm text-white"
              >
                <option value="All" className="bg-gray-800">All Types</option>
                <option value="Internship" className="bg-gray-800">Internship</option>
                <option value="Job" className="bg-gray-800">Job</option>
                <option value="Hackathon" className="bg-gray-800">Hackathon</option>
                <option value="Fellowship" className="bg-gray-800">Fellowship</option>
                <option value="Scholarship" className="bg-gray-800">Scholarship</option>
                <option value="Other" className="bg-gray-800">Other</option>
              </select>
            </div>

            {(role === "admin" || role === "alumni") && (
              <div className="flex justify-end">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-3 text-white rounded-xl hover:opacity-90 transition-colors flex items-center gap-2 backdrop-blur-sm"
                  style={{ background: heroGradient }}
                  onClick={() => {
                    setForm({
                      title: "",
                      company: "",
                      description: "",
                      postedBy: "",
                      contact: "",
                      domain: "",
                      type: "",
                      category: "",
                      date: "",
                    });
                    setEditingId(null);
                    setShowModal(true);
                  }}
                >
                  <Briefcase className="w-4 h-4" />
                  Add Opportunity
                </motion.button>
              </div>
            )}
          </motion.div>

          {/* Results Count */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-6 bg-black/10 backdrop-blur-sm rounded-xl p-4 inline-block"
          >
            <p className="text-white text-lg font-medium drop-shadow-md">
              Showing {filtered.length} of {posts.length} opportunities
            </p>
          </motion.div>

          {/* Posts List */}
          {filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center py-16 bg-black/10 backdrop-blur-sm rounded-2xl"
            >
              <Briefcase className="w-24 h-24 text-black/50 mx-auto mb-4 drop-shadow-lg" />
              <h3 className="text-2xl font-semibold text-white mb-2 drop-shadow-md">
                No opportunities found
              </h3>
              <p className="text-gray-200 text-lg drop-shadow-md">
                Try adjusting your search or filter criteria
              </p>
              <button
                onClick={fetchPosts}
                className="mt-4 text-white px-6 py-2 rounded-lg hover:opacity-90 transition-colors backdrop-blur-sm"
                style={{ background: heroGradient }}
              >
                Refresh Data
              </button>
            </motion.div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-8"
            >
              <AnimatePresence>
                {filtered.map((p, i) => (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: -20 }}
                    transition={{ duration: 0.3, delay: i * 0.05 }}
                    whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.2 } }}
                    className="bg-black/20 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden hover:shadow-2xl transition-all duration-300 border border-black/20"
                  >
                    <div 
                      className="h-2"
                      style={{ background: `linear-gradient(135deg, ${getTypeColor(p.type)}` }}
                    />
                    <div className="p-6">
                      <h2 
                        className="text-lg font-bold drop-shadow-md mb-2"
                        style={gradientTextStyle}
                      >
                        {p.title}
                      </h2>
                      <div className="space-y-3 mt-3">
                        <div className="flex items-center gap-3 text-gray-200">
                          <Building className="w-4 h-4 flex-shrink-0 text-gray-300" />
                          <span className="text-sm">{p.company || "Not specified"}</span>
                        </div>
                        <div className="flex items-center gap-3 text-gray-200">
                          <Tag className="w-4 h-4 flex-shrink-0 text-gray-300" />
                          <span className="text-sm">{p.domain || "Not specified"}</span>
                        </div>
                        <div className="flex items-center gap-3 text-gray-200">
                          <Briefcase className="w-4 h-4 flex-shrink-0 text-gray-300" />
                          <span className="text-sm">{p.type || "Not specified"}</span>
                        </div>
                        <div className="flex items-center gap-3 text-gray-200">
                          <Tag className="w-4 h-4 flex-shrink-0 text-gray-300" />
                          <span className="text-sm">{p.category || "Not specified"}</span>
                        </div>
                        {p.category === "Alumni Lecture Class" && (
                          <div className="flex items-center gap-3 text-gray-200">
                            <Calendar className="w-4 h-4 flex-shrink-0 text-gray-300" />
                            <span className="text-sm">{p.date || "Not specified"}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-3 text-gray-200">
                          <User className="w-4 h-4 flex-shrink-0 text-gray-300" />
                          <span className="text-sm">{p.postedBy || "Not specified"}</span>
                        </div>
                        <div className="flex items-center gap-3 text-gray-200">
                          <Mail className="w-4 h-4 flex-shrink-0 text-gray-300" />
                          <span className="text-sm">{p.contact || "Not specified"}</span>
                        </div>
                        <p className="text-sm text-gray-200 line-clamp-3">{p.description || "No description available"}</p>
                      </div>

                      {(role === "admin" || role === "alumni") && (
                        <div className="flex gap-2 mt-6">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="flex-1 bg-yellow-500/80 text-white py-2 rounded-lg text-sm font-medium hover:bg-yellow-600/80 transition-colors backdrop-blur-sm"
                            onClick={() => openEdit(p)}
                          >
                            Edit
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="flex-1 bg-red-600/80 text-white py-2 rounded-lg text-sm font-medium hover:bg-red-700/80 transition-colors backdrop-blur-sm"
                            onClick={() => handleDeletePost(p.id)}
                          >
                            Delete
                          </motion.button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {/* Modal (Add/Edit) */}
          <AnimatePresence>
            {showModal && (
              <motion.div
                className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50 p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <motion.div
                  className="bg-black/20 backdrop-blur-lg rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden border border-black/30"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="p-6 max-h-[80vh] overflow-y-auto">
                    <h2 
                      className="text-xl font-bold mb-4 text-white drop-shadow-md"
                      style={gradientTextStyle}
                    >
                      {editingId ? "Edit Opportunity" : "Add Opportunity"}
                    </h2>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-1 text-gray-200">Category *</label>
                        <select
                          name="category"
                          value={form.category || ""}
                          onChange={handleFormChange}
                          className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white"
                          required
                        >
                          <option value="" className="bg-gray-800">Select Category</option>
                          <option value="Opportunity" className="bg-gray-800">Opportunity</option>
                          <option value="Internship" className="bg-gray-800">Internship</option>
                          <option value="Alumni Lecture Class" className="bg-gray-800">Alumni Lecture Class</option>
                        </select>
                      </div>

                      {form.category === "Alumni Lecture Class" && (
                        <div>
                          <label className="block text-sm font-medium mb-1 text-gray-200">Date *</label>
                          <input
                            type="date"
                            name="date"
                            value={form.date || ""}
                            onChange={handleFormChange}
                            className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white"
                            required
                          />
                        </div>
                      )}

                      <div>
                        <label className="block text-sm font-medium mb-1 text-gray-200">Title *</label>
                        <input
                          name="title"
                          placeholder="Enter title"
                          value={form.title || ""}
                          onChange={handleFormChange}
                          className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-1 text-gray-200">Company *</label>
                        <input
                          name="company"
                          placeholder="Enter company"
                          value={form.company || ""}
                          onChange={handleFormChange}
                          className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-1 text-gray-200">Point of Contact *</label>
                        <input
                          name="postedBy"
                          placeholder="Enter POC"
                          value={form.postedBy || ""}
                          onChange={handleFormChange}
                          className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-1 text-gray-200">Contact Info *</label>
                        <input
                          name="contact"
                          placeholder="Enter contact info"
                          value={form.contact || ""}
                          onChange={handleFormChange}
                          className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-1 text-gray-200">Domain *</label>
                        <select
                          name="domain"
                          value={form.domain || ""}
                          onChange={handleFormChange}
                          className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white"
                          required
                        >
                          <option value="" className="bg-gray-800">Select Domain</option>
                          <option value="Technology" className="bg-gray-800">Technology</option>
                          <option value="Finance" className="bg-gray-800">Finance</option>
                          <option value="Healthcare" className="bg-gray-800">Healthcare</option>
                          <option value="Research" className="bg-gray-800">Research</option>
                          <option value="Education" className="bg-gray-800">Education</option>
                          <option value="Design" className="bg-gray-800">Design</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-1 text-gray-200">Type *</label>
                        <select
                          name="type"
                          value={form.type || ""}
                          onChange={handleFormChange}
                          className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white"
                          required
                        >
                          <option value="" className="bg-gray-800">Select Type</option>
                          <option value="Internship" className="bg-gray-800">Internship</option>
                          <option value="Job" className="bg-gray-800">Job</option>
                          <option value="Hackathon" className="bg-gray-800">Hackathon</option>
                          <option value="Fellowship" className="bg-gray-800">Fellowship</option>
                          <option value="Scholarship" className="bg-gray-800">Scholarship</option>
                          <option value="Other" className="bg-gray-800">Other</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-1 text-gray-200">Description *</label>
                        <textarea
                          name="description"
                          placeholder="Enter description"
                          value={form.description || ""}
                          onChange={handleFormChange}
                          className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300"
                          rows={4}
                          required
                        />
                      </div>
                    </div>

                    {error && (
                      <div className="mt-4 p-3 bg-red-500/20 text-red-200 rounded backdrop-blur-sm">
                        {error}
                      </div>
                    )}

                    <div className="flex gap-3 mt-6">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex-1 py-2 border border-black/30 text-white rounded-lg hover:bg-black/10 transition-colors backdrop-blur-sm"
                        onClick={() => setShowModal(false)}
                      >
                        Cancel
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex-1 py-2 text-white rounded-lg hover:opacity-90 transition-colors backdrop-blur-sm"
                        style={{ background: heroGradient }}
                        onClick={handleSavePost}
                      >
                        {editingId ? "Update" : "Create"}
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}