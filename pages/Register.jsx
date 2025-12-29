import React, { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext"; // Add theme context
import LiquidChrome from "./LiquidChrome";
import { 
  User, 
  Mail, 
  Lock, 
  Calendar,
  GraduationCap,
  Building,
  Briefcase,
  MapPin,
  IdCard,
  BookOpen,
  ChevronLeft,
  Shield,
  Users,
  Briefcase as BriefcaseIcon,
  Target
} from "lucide-react";

export default function Register() {
  const [role, setRole] = useState("");
  const [formData, setFormData] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  
  // Get theme from context
  const { theme } = useTheme();

  // Generate gradient from theme colors
  const heroGradient = `linear-gradient(135deg, ${theme?.primaryColor || '#EF4444'} 0%, ${theme?.secondaryColor || '#3B82F6'} 100%)`;
  
  // Role-specific gradients using theme colors
  const getRoleGradient = () => {
    const primary = theme?.primaryColor || '#EF4444';
    const secondary = theme?.secondaryColor || '#3B82F6';
    
    // Create variations based on role
    switch(role) {
      case "admin": 
        return `linear-gradient(135deg, ${primary} 0%, #F97316 100%)`;
      case "alumni": 
        return `linear-gradient(135deg, #8B5CF6 0%, ${secondary} 100%)`;
      case "student": 
        return `linear-gradient(135deg, #10B981 0%, ${secondary} 100%)`;
      case "recruiter": 
        return `linear-gradient(135deg, ${secondary} 0%, #8B5CF6 100%)`;
      default: 
        return heroGradient;
    }
  };

  // Create inline style for gradient text
  const gradientTextStyle = (customGradient) => ({
    background: customGradient || heroGradient,
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
    color: "transparent"
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    try {
      const { email, password, ...extra } = formData;
      
      // Handle role-specific field defaults
      if (role !== "alumni" && role !== "recruiter") {
        extra.company = "-";
        extra.batch = "-";
      }
      if (role !== "student") {
        extra.location = extra.location || "-";
        extra.profession = extra.profession || "Professional";
      }
      
      // Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Store user data in Firestore
      await setDoc(doc(db, "users", user.uid), {
        role,
        email,
        ...extra,
        createdAt: new Date().toISOString(),
        themePreference: theme || "default" // Save user's theme preference
      });
      
      navigate("/directory");
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
      console.error("Registration error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Role configurations with icons and descriptions
  const roleConfigs = {
    admin: {
      icon: <Shield className="w-8 h-8" />,
      description: "College administrators manage the platform and verify user identities.",
      benefits: [
        "Manage platform users",
        "Verify alumni and student identities",
        "Generate reports and analytics",
        "Moderate content and opportunities"
      ],
      gradient: `linear-gradient(135deg, ${theme?.primaryColor || '#EF4444'} 0%, #F97316 100%)`
    },
    recruiter: {
      icon: <BriefcaseIcon className="w-8 h-8" />,
      description: "Recruiters can post jobs, find talent, and connect with students.",
      benefits: [
        "Post job openings",
        "Search student profiles",
        "Connect with alumni network",
        "Schedule campus events"
      ],
      gradient: `linear-gradient(135deg, ${theme?.secondaryColor || '#3B82F6'} 0%, #8B5CF6 100%)`
    },
    student: {
      icon: <GraduationCap className="w-8 h-8" />,
      description: "Students can connect with alumni, find mentors, and explore opportunities.",
      benefits: [
        "Find alumni mentors",
        "Explore career opportunities",
        "Access exclusive resources",
        "Join student-alumni events"
      ],
      gradient: `linear-gradient(135deg, #10B981 0%, ${theme?.secondaryColor || '#3B82F6'} 100%)`
    },
    alumni: {
      icon: <Users className="w-8 h-8" />,
      description: "Alumni can network, mentor students, and share opportunities.",
      benefits: [
        "Connect with current students",
        "Post job opportunities",
        "Share professional experiences",
        "Access networking events"
      ],
      gradient: `linear-gradient(135deg, #8B5CF6 0%, ${theme?.secondaryColor || '#3B82F6'} 100%)`
    }
  };

  // Role selection buttons with theme-consistent styling
  const roleButtons = [
    { id: "admin", label: "College Admin", config: roleConfigs.admin },
    { id: "recruiter", label: "Recruiter", config: roleConfigs.recruiter },
    { id: "student", label: "Student", config: roleConfigs.student },
    { id: "alumni", label: "Alumni", config: roleConfigs.alumni }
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
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-4 mb-4">
              <Target className="w-12 h-12 drop-shadow-lg"
                style={{ 
                  background: heroGradient,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent"
                }}
              />
              <h1 
                className="text-5xl font-bold drop-shadow-2xl"
                style={gradientTextStyle()}
              >
                Join Our Community
              </h1>
            </div>
            <p className="text-gray-200 text-lg max-w-2xl mx-auto backdrop-blur-sm bg-black/10 rounded-xl p-4">
              Connect with peers, mentors, and opportunities in our vibrant network
            </p>
          </motion.div>

          {/* Role Selection or Registration Form */}
          <AnimatePresence mode="wait">
            {!role ? (
              // Role Selection Screen
              <motion.div
                key="role-selection"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-black/10 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-black/20"
              >
                <h2 
                  className="text-2xl font-bold text-center mb-8"
                  style={gradientTextStyle()}
                >
                  Choose Your Role
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                  {roleButtons.map(({ id, label, config }) => (
                    <motion.button
                      key={id}
                      whileHover={{ scale: 1.05, y: -5 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setRole(id)}
                      className="group relative overflow-hidden rounded-xl transition-all duration-300"
                    >
                      <div 
                        className="absolute inset-0 opacity-80 group-hover:opacity-100 transition-opacity duration-300"
                        style={{ background: config.gradient }}
                      />
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors duration-300" />
                      
                      <div className="relative z-10 p-6 text-center">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-black/30 mb-4 group-hover:bg-black/40 transition-colors">
                          <div 
                            style={{ 
                              background: config.gradient,
                              WebkitBackgroundClip: "text",
                              WebkitTextFillColor: "transparent"
                            }}
                          >
                            {config.icon}
                          </div>
                        </div>
                        
                        <h3 className="font-bold text-white text-lg mb-2">{label}</h3>
                        <p className="text-white/80 text-sm">{config.description}</p>
                        
                        <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <div className="h-1 w-8 mx-auto rounded-full bg-white/50"></div>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>

                <div className="text-center pt-6 border-t border-black/20">
                  <a 
                    href="/" 
                    className="inline-flex items-center gap-2 text-gray-300 hover:text-white transition-colors px-4 py-2 rounded-lg hover:bg-black/20"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back to Home
                  </a>
                </div>
              </motion.div>
            ) : (
              // Registration Form
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Form */}
                <motion.div
                  className="lg:col-span-2"
                  whileHover={{ scale: 1.01 }}
                  transition={{ duration: 0.2 }}
                >
                  <motion.div
                    key={`form-${role}`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="bg-black/10 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-black/20"
                  >
                    {/* Form Header */}
                    <div className="flex items-start justify-between mb-8">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-black/20 flex items-center justify-center">
                          <div style={gradientTextStyle(roleConfigs[role]?.gradient)}>
                            {roleConfigs[role]?.icon}
                          </div>
                        </div>
                        <div>
                          <h2 
                            className="text-2xl font-bold"
                            style={gradientTextStyle(roleConfigs[role]?.gradient)}
                          >
                            {role.charAt(0).toUpperCase() + role.slice(1)} Registration
                          </h2>
                          <p className="text-gray-300 text-sm mt-1">{roleConfigs[role]?.description}</p>
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setRole("")}
                        className="flex items-center gap-2 px-4 py-2 text-gray-300 hover:text-white transition-colors rounded-lg hover:bg-black/20"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Change Role
                      </motion.button>
                    </div>

                    <form onSubmit={handleRegister} className="space-y-6">
                      {/* Common Fields */}
                      <div className="space-y-2">
                        <h3 className="text-lg font-semibold text-gray-200 mb-4">Basic Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="relative">
                            <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                            <input
                              type="text"
                              name="name"
                              placeholder="Full Name *"
                              onChange={handleChange}
                              required
                              className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                              style={{ 
                                borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                focusRingColor: theme?.primaryColor || '#3B82F6'
                              }}
                            />
                          </div>
                          
                          <div className="relative">
                            <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                            <input
                              type="date"
                              name="dob"
                              onChange={handleChange}
                              required
                              className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                              style={{ 
                                borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                focusRingColor: theme?.primaryColor || '#3B82F6'
                              }}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="relative">
                            <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                            <input
                              type="email"
                              name="email"
                              placeholder="Email Address *"
                              onChange={handleChange}
                              required
                              className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                              style={{ 
                                borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                focusRingColor: theme?.primaryColor || '#3B82F6'
                              }}
                            />
                          </div>
                          
                          <div className="relative">
                            <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                            <input
                              type="password"
                              name="password"
                              placeholder="Password *"
                              onChange={handleChange}
                              required
                              className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                              style={{ 
                                borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                focusRingColor: theme?.primaryColor || '#3B82F6'
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Role-specific Fields */}
                      <AnimatePresence>
                        {(role === "alumni" || role === "admin" || role === "student" || role === "recruiter") && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="space-y-6 pt-4"
                          >
                            <h3 
                              className="text-lg font-semibold mb-4"
                              style={gradientTextStyle(roleConfigs[role]?.gradient)}
                            >
                              {role.charAt(0).toUpperCase() + role.slice(1)} Details
                            </h3>
                            
                            {/* Alumni Fields */}
                            {role === "alumni" && (
                              <>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="relative">
                                    <GraduationCap className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                                    <input
                                      type="text"
                                      name="graduateYear"
                                      placeholder="Graduation Year *"
                                      onChange={handleChange}
                                      required
                                      className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                                      style={{ 
                                        borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                        focusRingColor: theme?.primaryColor || '#3B82F6'
                                      }}
                                    />
                                  </div>
                                  
                                  <div className="relative">
                                    <BookOpen className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                                    <input
                                      type="text"
                                      name="batch"
                                      placeholder="Batch (e.g., CSE-2018) *"
                                      onChange={handleChange}
                                      required
                                      className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                                      style={{ 
                                        borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                        focusRingColor: theme?.primaryColor || '#3B82F6'
                                      }}
                                    />
                                  </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="relative">
                                    <Briefcase className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                                    <input
                                      type="text"
                                      name="profession"
                                      placeholder="Profession *"
                                      onChange={handleChange}
                                      required
                                      className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                                      style={{ 
                                        borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                        focusRingColor: theme?.primaryColor || '#3B82F6'
                                      }}
                                    />
                                  </div>
                                  
                                  <div className="relative">
                                    <Building className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                                    <input
                                      type="text"
                                      name="company"
                                      placeholder="Company *"
                                      onChange={handleChange}
                                      required
                                      className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                                      style={{ 
                                        borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                        focusRingColor: theme?.primaryColor || '#3B82F6'
                                      }}
                                    />
                                  </div>
                                </div>
                                
                                <div className="relative">
                                  <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                                  <input
                                    type="text"
                                    name="location"
                                    placeholder="Location *"
                                    onChange={handleChange}
                                    required
                                    className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                                    style={{ 
                                      borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                      focusRingColor: theme?.primaryColor || '#3B82F6'
                                    }}
                                  />
                                </div>
                              </>
                            )}

                            {/* Admin Fields */}
                            {role === "admin" && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="relative">
                                  <IdCard className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                                  <input
                                    type="text"
                                    name="employeeId"
                                    placeholder="Employee ID *"
                                    onChange={handleChange}
                                    required
                                    className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                                    style={{ 
                                      borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                      focusRingColor: theme?.primaryColor || '#3B82F6'
                                    }}
                                  />
                                </div>
                                
                                <div className="relative">
                                  <Briefcase className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                                  <input
                                    type="text"
                                    name="profession"
                                    placeholder="Position/Role *"
                                    onChange={handleChange}
                                    required
                                    className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                                    style={{ 
                                      borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                      focusRingColor: theme?.primaryColor || '#3B82F6'
                                    }}
                                  />
                                </div>
                              </div>
                            )}

                            {/* Student Fields */}
                            {role === "student" && (
                              <>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="relative">
                                    <IdCard className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                                    <input
                                      type="text"
                                      name="registrationNo"
                                      placeholder="Registration No *"
                                      onChange={handleChange}
                                      required
                                      className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                                      style={{ 
                                        borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                        focusRingColor: theme?.primaryColor || '#3B82F6'
                                      }}
                                    />
                                  </div>
                                  
                                  <div className="relative">
                                    <BookOpen className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                                    <input
                                      type="text"
                                      name="batch"
                                      placeholder="Batch (e.g., CSE-2022) *"
                                      onChange={handleChange}
                                      required
                                      className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                                      style={{ 
                                        borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                        focusRingColor: theme?.primaryColor || '#3B82F6'
                                      }}
                                    />
                                  </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="relative">
                                    <GraduationCap className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                                    <input
                                      type="text"
                                      name="yearToGraduate"
                                      placeholder="Year to Graduate *"
                                      onChange={handleChange}
                                      required
                                      className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                                      style={{ 
                                        borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                        focusRingColor: theme?.primaryColor || '#3B82F6'
                                      }}
                                    />
                                  </div>
                                  
                                  <div className="relative">
                                    <Briefcase className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                                    <input
                                      type="text"
                                      name="profession"
                                      value="Student"
                                      readOnly
                                      className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-gray-500/20 backdrop-blur-sm text-white transition-all duration-300"
                                      style={{ 
                                        borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                        focusRingColor: theme?.primaryColor || '#3B82F6'
                                      }}
                                    />
                                  </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="relative">
                                    <Building className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                                    <input
                                      type="text"
                                      name="collegeName"
                                      placeholder="College Name *"
                                      onChange={handleChange}
                                      required
                                      className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                                      style={{ 
                                        borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                        focusRingColor: theme?.primaryColor || '#3B82F6'
                                      }}
                                    />
                                  </div>
                                  
                                  <div className="relative">
                                    <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                                    <input
                                      type="text"
                                      name="location"
                                      placeholder="Location *"
                                      onChange={handleChange}
                                      required
                                      className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                                      style={{ 
                                        borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                        focusRingColor: theme?.primaryColor || '#3B82F6'
                                      }}
                                    />
                                  </div>
                                </div>
                              </>
                            )}

                            {/* Recruiter Fields */}
                            {role === "recruiter" && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="relative">
                                  <Building className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                                  <input
                                    type="text"
                                    name="company"
                                    placeholder="Company *"
                                    onChange={handleChange}
                                    required
                                    className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                                    style={{ 
                                      borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                      focusRingColor: theme?.primaryColor || '#3B82F6'
                                    }}
                                  />
                                </div>
                                
                                <div className="relative">
                                  <Briefcase className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                                  <input
                                    type="text"
                                    name="profession"
                                    placeholder="Position *"
                                    onChange={handleChange}
                                    required
                                    className="w-full pl-12 pr-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                                    style={{ 
                                      borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.3)`,
                                      focusRingColor: theme?.primaryColor || '#3B82F6'
                                    }}
                                  />
                                </div>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Error Message */}
                      <AnimatePresence>
                        {error && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="p-4 bg-red-500/20 text-red-200 rounded-xl backdrop-blur-sm border border-red-500/30"
                          >
                            <div className="flex items-center gap-2">
                              <Shield className="w-4 h-4" />
                              <span className="font-medium">Registration Error:</span>
                            </div>
                            <p className="mt-1 text-sm">{error}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Submit Button */}
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 text-white rounded-xl hover:opacity-90 transition-colors backdrop-blur-sm text-lg font-semibold shadow-lg"
                        style={{ background: getRoleGradient() }}
                      >
                        {loading ? (
                          <div className="flex items-center justify-center gap-3">
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                              className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                            />
                            Creating Account...
                          </div>
                        ) : (
                          `Register as ${role.charAt(0).toUpperCase() + role.slice(1)}`
                        )}
                      </motion.button>

                      <div className="text-center pt-4 border-t border-black/20">
                        <a 
                          href="/login" 
                          className="inline-flex items-center gap-2 text-blue-300 hover:text-blue-100 transition-colors text-sm px-4 py-2 rounded-lg hover:bg-black/20"
                        >
                          Already have an account? Sign in
                        </a>
                      </div>
                    </form>
                  </motion.div>
                </motion.div>

                {/* Side Panel - Role Info */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="lg:col-span-1"
                >
                  <div className="bg-black/10 backdrop-blur-md rounded-2xl shadow-2xl p-6 border border-black/20 sticky top-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-full bg-black/20 flex items-center justify-center">
                        <div style={gradientTextStyle(roleConfigs[role]?.gradient)}>
                          {roleConfigs[role]?.icon}
                        </div>
                      </div>
                      <h3 
                        className="text-xl font-bold"
                        style={gradientTextStyle(roleConfigs[role]?.gradient)}
                      >
                        {role.charAt(0).toUpperCase() + role.slice(1)} Benefits
                      </h3>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="p-4 bg-black/20 rounded-xl border border-black/30">
                        <ul className="text-gray-200 text-sm space-y-3">
                          {roleConfigs[role]?.benefits.map((item, idx) => (
                            <motion.li 
                              key={idx}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.1 }}
                              className="flex items-start gap-3"
                            >
                              <div 
                                className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                                style={{ background: roleConfigs[role]?.gradient }}
                              ></div>
                              <span>{item}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                      
                      <div className="p-4 rounded-xl border"
                        style={{ 
                          background: `linear-gradient(135deg, ${theme?.primaryColor || '#EF4444'}15 0%, ${theme?.secondaryColor || '#3B82F6'}15 100%)`,
                          borderColor: `rgba(${theme?.primaryColor?.replace('#', '') || '59, 130, 246'}, 0.2)`
                        }}
                      >
                        <div className="flex items-start gap-3">
                          <Shield className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-blue-200 text-sm font-medium">Secure Registration</p>
                            <p className="text-blue-200/80 text-xs mt-1">
                              Your information is encrypted and securely stored. Verification may take 24-48 hours.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="p-3 bg-gradient-to-r from-black/10 to-transparent rounded-lg">
                        <p className="text-gray-300 text-xs">
                          <strong>Theme:</strong> Using {theme?.primaryColor || 'default'} theme colors
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}