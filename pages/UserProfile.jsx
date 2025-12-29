import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext"; // Add theme context
import { db } from "../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import LiquidChrome from "./LiquidChrome";
import { 
  User, 
  Mail, 
  Calendar,
  MapPin,
  Briefcase,
  BookOpen,
  Award,
  Edit2,
  Check,
  X,
  Loader2,
  Shield,
  Building,
  GraduationCap,
  Target,
  Percent
} from "lucide-react";

export default function UserProfile() {
  const { user } = useAuth();
  const { theme } = useTheme(); // Get theme from context
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: "", type: "" });

  // Generate gradient from theme colors
  const heroGradient = `linear-gradient(135deg, ${theme?.primaryColor || '#3B82F6'} 0%, ${theme?.secondaryColor || '#8B5CF6'} 100%)`;
  
  // Gradient text style
  const gradientTextStyle = {
    background: heroGradient,
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
    color: "transparent"
  };

  useEffect(() => {
    if (user) fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    try {
      const docRef = doc(db, "users", user.uid);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        setFormData(snap.data());
      } else {
        setFormData({});
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const ref = doc(db, "users", user.uid);
      await updateDoc(ref, formData);
      setEditing(false);
      showNotification("Profile updated successfully!", "success");
    } catch (err) {
      console.error("Update failed:", err);
      showNotification("Failed to update profile. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  const showNotification = (message, type) => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: "", type: "" });
    }, 3000);
  };

  // Profile completion calculation
  const profileFields = [
    "name", "email", "dob", "profession", "location", 
    "batch", "collegeName", "company", "role"
  ];
  
  const completedFields = profileFields.filter(field => formData[field]).length;
  const completionPercentage = Math.round((completedFields / profileFields.length) * 100);

  if (!user) {
    return (
      <div className="min-h-screen relative bg-transparent">
        <LiquidChrome/>
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-black/10 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-black/20 text-center"
          >
            <Target 
              className="w-16 h-16 mx-auto mb-4"
              style={gradientTextStyle}
            />
            <h2 className="text-2xl font-bold text-white mb-2">Authentication Required</h2>
            <p className="text-gray-300">Please log in to view your profile.</p>
          </motion.div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen relative bg-transparent">
        <LiquidChrome/>
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 rounded-full"
            style={{ 
              borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
              borderTopColor: theme?.primaryColor || '#3B82F6'
            }}
          />
        </div>
      </div>
    );
  }

  // Field configurations with icons and labels
  const fieldConfigs = [
    { key: "name", label: "Full Name", icon: <User className="w-5 h-5" />, editable: true },
    { key: "email", label: "Email", icon: <Mail className="w-5 h-5" />, editable: false },
    { key: "role", label: "Role", icon: <Award className="w-5 h-5" />, editable: false },
    { key: "dob", label: "Date of Birth", icon: <Calendar className="w-5 h-5" />, editable: true },
    { key: "profession", label: "Profession", icon: <Briefcase className="w-5 h-5" />, editable: true },
    { key: "location", label: "Location", icon: <MapPin className="w-5 h-5" />, editable: true },
    { key: "company", label: "Company", icon: <Building className="w-5 h-5" />, editable: true },
    { key: "collegeName", label: "College Name", icon: <GraduationCap className="w-5 h-5" />, editable: true },
    { key: "batch", label: "Batch", icon: <BookOpen className="w-5 h-5" />, editable: true },
    { key: "graduateYear", label: "Graduation Year", icon: <Calendar className="w-5 h-5" />, editable: true },
    { key: "registrationNo", label: "Registration No", icon: <Shield className="w-5 h-5" />, editable: true },
    { key: "yearToGraduate", label: "Year to Graduate", icon: <GraduationCap className="w-5 h-5" />, editable: true },
  ];

  return (
    <div className="min-h-screen relative bg-transparent">
      {/* LiquidChrome Background */}
      <LiquidChrome/>

      {/* Content Container */}
      <div className="relative z-10 min-h-screen">
        <div className="max-w-6xl mx-auto px-4 py-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="inline-flex items-center gap-4 mb-4">
              <User className="w-12 h-12 drop-shadow-lg"
                style={{ 
                  background: heroGradient,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent"
                }}
              />
              <h1 
                className="text-5xl font-bold drop-shadow-2xl"
                style={gradientTextStyle}
              >
                Your Profile
              </h1>
            </div>
            <p className="text-gray-200 text-lg max-w-2xl mx-auto backdrop-blur-sm bg-black/10 rounded-xl p-4">
              Manage your personal information and profile settings
            </p>
          </motion.div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Profile Info */}
            <div className="lg:col-span-2 space-y-8">
              {/* Profile Header Card */}
              <motion.div
                whileHover={{ scale: 1.01 }}
                className="bg-black/10 backdrop-blur-md rounded-2xl shadow-2xl p-6 border border-black/20"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      className="relative"
                    >
                      <div 
                        className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold text-white"
                        style={{ background: heroGradient }}
                      >
                        {formData.name ? formData.name.charAt(0).toUpperCase() : "U"}
                      </div>
                      <motion.div
                        animate={{ 
                          scale: [1, 1.1, 1],
                          opacity: [0.5, 1, 0.5]
                        }}
                        transition={{ 
                          duration: 2, 
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                        className="absolute inset-0 rounded-full border-2"
                        style={{ borderColor: theme?.primaryColor || '#3B82F6' }}
                      />
                    </motion.div>
                    <div>
                      <h2 
                        className="text-2xl font-bold"
                        style={gradientTextStyle}
                      >
                        {formData.name || "User"}
                      </h2>
                      <p className="text-gray-300">{formData.role || "Member"}</p>
                      <p className="text-gray-400 text-sm">{formData.email || user.email}</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-3">
                    {editing ? (
                      <>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={handleSave}
                          disabled={saving}
                          className="flex items-center gap-2 px-5 py-2.5 text-white rounded-xl font-medium hover:opacity-90 transition-colors backdrop-blur-sm"
                          style={{ background: heroGradient }}
                        >
                          {saving ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Check className="w-4 h-4" />
                              Save Changes
                            </>
                          )}
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setEditing(false)}
                          className="flex items-center gap-2 px-5 py-2.5 border border-black/30 text-white rounded-xl font-medium hover:bg-black/10 transition-colors"
                        >
                          <X className="w-4 h-4" />
                          Cancel
                        </motion.button>
                      </>
                    ) : (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setEditing(true)}
                        className="flex items-center gap-2 px-5 py-2.5 text-white rounded-xl font-medium hover:opacity-90 transition-colors backdrop-blur-sm"
                        style={{ background: heroGradient }}
                      >
                        <Edit2 className="w-4 h-4" />
                        Edit Profile
                      </motion.button>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-200 font-medium">Profile Completion</span>
                    <span className="text-gray-300">{completionPercentage}%</span>
                  </div>
                  <div className="w-full h-2 bg-black/20 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${completionPercentage}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{ background: heroGradient }}
                    />
                  </div>
                  <p className="text-gray-400 text-sm mt-2">
                    Complete your profile to unlock all features
                  </p>
                </div>
              </motion.div>

              {/* Profile Details Card */}
              <motion.div
                whileHover={{ scale: 1.01 }}
                className="bg-black/10 backdrop-blur-md rounded-2xl shadow-2xl p-6 border border-black/20"
              >
                <h3 
                  className="text-xl font-bold mb-6"
                  style={gradientTextStyle}
                >
                  Personal Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {fieldConfigs.map((field, index) => (
                    <motion.div
                      key={field.key}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <div 
                          className="text-gray-300"
                          style={{ 
                            background: heroGradient,
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent"
                          }}
                        >
                          {field.icon}
                        </div>
                        <label className="text-gray-200 text-sm font-medium">
                          {field.label}
                        </label>
                      </div>
                      
                      {editing && field.editable ? (
                        <input
                          type={field.key === "dob" ? "date" : "text"}
                          name={field.key}
                          value={formData[field.key] || ""}
                          onChange={handleChange}
                          className="w-full px-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                          style={{ 
                            borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                            focusRingColor: theme?.primaryColor || '#3B82F6'
                          }}
                          placeholder={`Enter ${field.label.toLowerCase()}`}
                        />
                      ) : (
                        <div className="px-4 py-3 bg-black/20 backdrop-blur-sm rounded-xl border border-black/30">
                          <p className="text-white">
                            {formData[field.key] || (
                              <span className="text-gray-400">Not provided</span>
                            )}
                          </p>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Right Column - Stats & Actions */}
            <div className="space-y-8">
              {/* Stats Card */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-black/10 backdrop-blur-md rounded-2xl shadow-2xl p-6 border border-black/20 sticky top-6"
              >
                <h3 
                  className="text-xl font-bold mb-6"
                  style={gradientTextStyle}
                >
                  Profile Stats
                </h3>
                
                <div className="space-y-6">
                  <div className="p-4 bg-black/20 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-200">Completion</span>
                      <Percent className="w-4 h-4 text-green-400" />
                    </div>
                    <div className="text-3xl font-bold mb-2" style={gradientTextStyle}>
                      {completionPercentage}%
                    </div>
                    <div className="w-full h-1 bg-black/30 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full"
                        style={{ 
                          background: heroGradient,
                          width: `${completionPercentage}%`
                        }}
                      />
                    </div>
                  </div>
                  
                  <div className="p-4 bg-black/20 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-200">Fields Completed</span>
                      <Check className="w-4 h-4 text-green-400" />
                    </div>
                    <div className="text-3xl font-bold mb-1" style={gradientTextStyle}>
                      {completedFields}/{profileFields.length}
                    </div>
                    <p className="text-gray-400 text-sm">
                      {profileFields.length - completedFields} fields remaining
                    </p>
                  </div>
                  
                  <div className="p-4 bg-black/20 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-200">Account Type</span>
                      <Shield className="w-4 h-4 text-blue-400" />
                    </div>
                    <div className="text-xl font-bold mb-1" style={gradientTextStyle}>
                      {formData.role || "Standard"}
                    </div>
                    <p className="text-gray-400 text-sm">
                      {formData.role === "admin" ? "Administrator access" : 
                       formData.role === "student" ? "Student account" :
                       formData.role === "alumni" ? "Alumni account" : "Member account"}
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Quick Actions Card */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-black/10 backdrop-blur-md rounded-2xl shadow-2xl p-6 border border-black/20"
              >
                <h3 
                  className="text-xl font-bold mb-6"
                  style={gradientTextStyle}
                >
                  Quick Actions
                </h3>
                
                <div className="space-y-3">
                  <motion.button
                    whileHover={{ scale: 1.02, x: 5 }}
                    className="w-full text-left p-3 bg-black/20 hover:bg-black/30 rounded-xl transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-black/30 flex items-center justify-center group-hover:bg-black/40 transition-colors">
                        <Shield className="w-5 h-5 text-gray-300" />
                      </div>
                      <div>
                        <p className="text-white font-medium">Privacy Settings</p>
                        <p className="text-gray-400 text-sm">Control your data visibility</p>
                      </div>
                    </div>
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.02, x: 5 }}
                    className="w-full text-left p-3 bg-black/20 hover:bg-black/30 rounded-xl transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-black/30 flex items-center justify-center group-hover:bg-black/40 transition-colors">
                        <Mail className="w-5 h-5 text-gray-300" />
                      </div>
                      <div>
                        <p className="text-white font-medium">Notification Preferences</p>
                        <p className="text-gray-400 text-sm">Manage email notifications</p>
                      </div>
                    </div>
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.02, x: 5 }}
                    className="w-full text-left p-3 bg-black/20 hover:bg-black/30 rounded-xl transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-black/30 flex items-center justify-center group-hover:bg-black/40 transition-colors">
                        <Target className="w-5 h-5 text-gray-300" />
                      </div>
                      <div>
                        <p className="text-white font-medium">View Activity</p>
                        <p className="text-gray-400 text-sm">See your recent activity</p>
                      </div>
                    </div>
                  </motion.button>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Notification */}
      <AnimatePresence>
        {notification.show && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.9 }}
            className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-xl shadow-2xl backdrop-blur-md ${
              notification.type === 'success' 
                ? 'bg-green-500/20 border border-green-500/30' 
                : 'bg-red-500/20 border border-red-500/30'
            }`}
          >
            <div className="flex items-center gap-3">
              {notification.type === 'success' ? (
                <Check className="w-5 h-5 text-green-400" />
              ) : (
                <X className="w-5 h-5 text-red-400" />
              )}
              <div>
                <p className="font-medium text-white">{notification.message}</p>
                <p className="text-sm text-gray-300">
                  {notification.type === 'success' ? 'Profile updated successfully' : 'Please try again'}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
} 