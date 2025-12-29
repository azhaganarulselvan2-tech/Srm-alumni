import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

export default function Navbar() {
  const { user, profile, role } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/"); 
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Avatar fallback (first letter of name or email)
  const avatarLetter =
    profile?.name?.charAt(0)?.toUpperCase() ||
    user?.email?.charAt(0)?.toUpperCase() ||
    "?";

  // Navigation links configuration based on role
  let navLinks = [];

  if (role === "alumni" || role === "student") {
    // Links for alumni and students
      navLinks = [
      { path: "/dashboard", label: "Dashboard" },
      { path: "/events", label: "Events" },
      { path: "/mentorship", label: "Mentorship" },
      { path: "/fundraising", label: "Fundraising" },
      { path: "/achievement", label: "Achievement" },
      { path: "/chatbot", label: "Chatbot" },
      { path: "/chat", label: "Chat" },
        { path: "/setting", label: "Settings" },
    ];
  } else if (role === "admin") {
    // Links for admin (includes Directory)
      navLinks = [
      { path: "/directory", label: "Directory" },
      { path: "/dashboard", label: "Dashboard" },
      { path: "/events", label: "Events" },
      { path: "/mentorship", label: "Mentorship" },
      { path: "/fundraising", label: "Fundraising" },
      { path: "/achievement", label: "Achievement" },
      { path: "/chatbot", label: "Chatbot" },
      { path: "/chat", label: "Chat" },
        { path: "/announcements", label: "Announcements" },
        { path: "/setting", label: "Settings" },
    ];
  } else {
    // Default/guest links (if any)
    navLinks = [];
  }

  return (
    <motion.header
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 backdrop-blur-md bg-black/30 shadow-lg p-4 flex justify-between items-center border-b border-white/10"
    >
      {/* Logo */}
      <Link to="/home" className="flex items-center gap-2">
        <img
          src="src/assets/favicon2.png"
          alt="AlumniConnect Logo"
          className="h-10"
        />
        <span className="font-extrabold text-xl text-white hover:text-blue-200 transition">
          AlumniConnect
        </span>
      </Link>

      {/* Navigation Links - Only show if user is logged in */}
      {user && (
        <nav className="hidden md:flex gap-6">
          {navLinks.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `font-medium transition ${
                  isActive
                    ? "text-white border-b-2 border-blue-400 pb-1"
                    : "text-gray-300 hover:text-white"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}

      {/* User Actions */}
      <div className="flex items-center gap-4">
        {!user ? (
          <Link
            to="/"
            className="px-4 py-2 bg-white/20 text-white rounded-lg shadow hover:bg-white/30 transition backdrop-blur-sm border border-white/10"
          >
            Login
          </Link>
        ) : (
          <div className="relative">
            {/* Avatar */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-400 to-indigo-400 text-white flex items-center justify-center cursor-pointer font-bold border border-white/20"
            >
              {avatarLetter}
            </motion.div>

            {/* Dropdown */}
            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-0 mt-2 w-48 backdrop-blur-md bg-black/50 shadow-lg rounded-lg overflow-hidden border border-white/10"
                >
                  <Link
                    to="/userprofile"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 text-white hover:bg-white/10 transition"
                  >
                    Profile
                  </Link>
                  {role === "admin" && (
                    <Link
                      
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2 text-white hover:bg-white/10"
                    >
                      Admin
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-red-300 hover:bg-red-500/20 transition"
                  >
                    Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.header>
  );
}