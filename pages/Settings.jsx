// SettingPage.jsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { motion } from "framer-motion";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { 
  Palette, 
  LogOut, 
  Bell, 
  Moon, 
  Globe, 
  Eye,
  Save,
  X,
  Check,
  Sun,
  Leaf,
  Shield,
  Volume2,
  EyeOff,
  Download,
  Upload,
  Trash2,
  Type,
  Contrast,
  Palette as PaletteIcon,
  Lock,
  Settings as SettingsIcon
} from "lucide-react";
import LiquidChrome from "./LiquidChrome";
import { reload } from "firebase/auth";

export default function SettingPage() {
  const { currentUser, logout } = useAuth();
  const { theme, updateColor, updateColors, resetTheme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [activeTab, setActiveTab] = useState("colors");
  const navigate = useNavigate();
  function ReloadButton(){
    const reloadPage =() =>{
      window.location.reload();
    };
  }

  // Color palettes
  const colorPalettes = [
    { 
      name: "Midnight", 
      colors: {
        bgColor: "#0f172a",
        textColor: "#f8fafc",
        textSecondary: "#94a3b8",
        primaryColor: "#3b82f6",
        secondaryColor: "#8b5cf6"
      } 
    },
    { 
      name: "Ocean", 
      colors: {
        bgColor: "#0c4a6e",
        textColor: "#dbeafe",
        textSecondary: "#93c5fd",
        primaryColor: "#0ea5e9",
        secondaryColor: "#38bdf8"
      } 
    },
    { 
      name: "Forest", 
      colors: {
        bgColor: "#14532d",
        textColor: "#d1fae5",
        textSecondary: "#86efac",
        primaryColor: "#22c55e",
        secondaryColor: "#4ade80"
      } 
    },
    { 
      name: "Sunset", 
      colors: {
        bgColor: "#7c2d12",
        textColor: "#fed7aa",
        textSecondary: "#fdba74",
        primaryColor: "#f97316",
        secondaryColor: "#fb923c"
      } 
    },
    { 
      name: "Purple", 
      colors: {
        bgColor: "#581c87",
        textColor: "#f3e8ff",
        textSecondary: "#d8b4fe",
        primaryColor: "#8b5cf6",
        secondaryColor: "#a78bfa"
      } 
    },
    { 
      name: "Rose", 
      colors: {
        bgColor: "#881337",
        textColor: "#ffe4e6",
        textSecondary: "#fda4af",
        primaryColor: "#f43f5e",
        secondaryColor: "#fb7185"
      } 
    },
  ];

  // Text color presets
  const textColorPresets = [
    { name: "Light", textColor: "#ffffff", textSecondary: "#94a3b8" },
    { name: "Dark", textColor: "#1e293b", textSecondary: "#475569" },
    { name: "Blue", textColor: "#dbeafe", textSecondary: "#93c5fd" },
    { name: "Green", textColor: "#d1fae5", textSecondary: "#86efac" },
    { name: "Amber", textColor: "#fef3c7", textSecondary: "#fde68a" },
    { name: "Purple", textColor: "#f3e8ff", textSecondary: "#d8b4fe" },
  ];

  // Settings states
  const [settings, setSettings] = useState({
    theme: "dark",
    notifications: true,
    autoSave: true,
    fontSize: "medium",
    language: "en",
    showOnlineStatus: true,
    twoFactorAuth: false,
    soundEffects: true,
    darkMode: true,
    compactView: false,
  });

  // Initialize from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem("appSettings");
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem("appSettings", JSON.stringify(settings));
  }, [settings]);

  function showMessage(text, type = "info") {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 3000);
  }

  function handleSettingChange(key, value) {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
    showMessage(`${key.replace(/([A-Z])/g, ' $1').toLowerCase()} updated`, "success");
  }

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/"); 
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

function applyColorPalette(palette) {
  updateColors(palette.colors);
  window.location.reload(); // Immediate reload
}


  function applyTextPreset(preset) {
    updateColor('textColor', preset.textColor);
    updateColor('textSecondary', preset.textSecondary);
    showMessage(`Applied ${preset.name} text colors`, "success");
  }

  function resetToDefaults() {
    resetTheme();
    setSettings({
      theme: "dark",
      notifications: true,
      autoSave: true,
      fontSize: "medium",
      language: "en",
      showOnlineStatus: true,
      twoFactorAuth: false,
      soundEffects: true,
      darkMode: true,
      compactView: false,
    });
    showMessage("Reset to defaults", "success");
  }

  function exportTheme() {
    const exportData = {
      theme,
      settings,
      exportedAt: new Date().toISOString()
      
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'alumni-connect-theme.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showMessage("Theme exported", "success");
  }

  function importTheme(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target.result);
        
        if (importedData.theme) {
          updateColors(importedData.theme);
        }
        
        if (importedData.settings) {
          setSettings(prev => ({ ...prev, ...importedData.settings }));
        }
        
        showMessage("Theme imported successfully", "success");
      } catch (error) {
        showMessage("Failed to import theme", "error");
      }
    };
    reader.readAsText(file);
  }

  function clearAllData() {
    if (window.confirm("Are you sure you want to clear all settings? This cannot be undone.")) {
      localStorage.clear();
      resetToDefaults();
      showMessage("All data cleared", "success");
    }
  }

  // Tabs configuration
  const tabs = [
    { id: "colors", label: "Colors", icon: PaletteIcon },
    { id: "text", label: "Text", icon: Type },
    { id: "appearance", label: "Appearance", icon: Contrast },
    { id: "security", label: "Security", icon: Shield },
  ];

  // Gradient text style
  const gradientTextStyle = {
    background: `linear-gradient(135deg, ${theme.primaryColor} 0%, ${theme.secondaryColor} 100%)`,
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
    color: "transparent",
    display: "inline-block"
  };

  return (
    <div className="min-h-screen transition-colors duration-300" style={{ backgroundColor: theme.bgColor }}>
      {/* Message Toast */}
      {message.text && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`fixed top-4 right-4 p-4 rounded-lg z-50 flex items-center gap-2 shadow-lg ${
            message.type === "error" ? "bg-red-600" :
            message.type === "success" ? "bg-green-600" :
            "bg-blue-600"
          }`}
        >
          {message.type === "success" ? <Check size={20} /> : <X size={20} />}
          <p className="text-white font-medium">{message.text}</p>
        </motion.div>
      )}
      <LiquidChrome/>
      <div className="min-h-screen p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
              <div>
                <h1 
                  className="text-3xl md:text-4xl font-bold mb-2"
                  style={gradientTextStyle}
                >
                  Theme Settings
                </h1>
                <p style={{ color: theme.textSecondary }}>
                  Customize your visual experience
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() =>{ exportTheme()
                    {reloadPage}
                  }}
                  className="px-4 py-2 rounded-lg transition flex items-center gap-2"
                  style={{ 
                    backgroundColor: "rgba(255, 255, 255, 0.1)",
                    color: theme.textColor
                  }}
                >
                  <Download size={18} />
                  Export
                </button>
                <label className="px-4 py-2 rounded-lg transition flex items-center gap-2 cursor-pointer"
                  style={{ 
                    backgroundColor: "rgba(255, 255, 255, 0.1)",
                    color: theme.textColor
                  }}
                >
                  <Upload size={18} />
                  Import
                  <input
                    type="file"
                    accept=".json"
                    onChange={importTheme}
                    className="hidden"
                  />
                </label>
                <button
                  onClick={resetToDefaults}
                  className="px-4 py-2 rounded-lg transition"
                  style={{ 
                    backgroundColor: "rgba(255, 255, 255, 0.1)",
                    color: theme.textColor
                  }}
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b mb-6 overflow-x-auto" style={{ borderColor: theme.borderColor }}>
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-3 flex items-center gap-2 font-medium transition-all whitespace-nowrap ${
                      activeTab === tab.id 
                        ? "border-b-2" 
                        : "opacity-70 hover:opacity-100"
                    }`}
                    style={{
                      color: activeTab === tab.id ? theme.primaryColor : theme.textColor,
                      borderBottomColor: activeTab === tab.id ? theme.primaryColor : "transparent"
                    }}
                  >
                    <Icon size={18} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Tab Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content Area (2/3 width) */}
            <div className="lg:col-span-2 space-y-6">
              {/* Colors Tab */}
              {activeTab === "colors" && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  {/* Color Palettes */}
                  <div className="rounded-2xl p-6 backdrop-blur-sm border"
                    style={{ 
                      backgroundColor: theme.cardBg,
                      borderColor: theme.borderColor
                    }}
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <Palette style={{ color: theme.secondaryColor }} size={24} />
                      <h2 className="text-xl font-bold" style={{ color: theme.textColor }}>Color Palettes</h2>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
                      {colorPalettes.map((palette) => (
                          <motion.button
                            key={palette.name}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {applyColorPalette(palette) 
                              {reloadPage()}}}
                            className="p-3 rounded-xl border transition text-left"
                            style={{ 
                              backgroundColor: "rgba(255, 255, 255, 0.05)",
                              borderColor: theme.borderColor
                            }}
                          >
                            <div className="flex gap-1 mb-2">
                              <div className="h-8 flex-1 rounded" style={{ backgroundColor: palette.colors.bgColor }} />
                              <div className="h-8 flex-1 rounded" style={{ backgroundColor: palette.colors.primaryColor }} />
                              <div className="h-8 flex-1 rounded" style={{ backgroundColor: palette.colors.secondaryColor }} />
                            </div>
                            <p className="text-sm" style={{ color: theme.textColor }}>{palette.name}</p>
                          </motion.button>
                      ))}
                    </div>

                    {/* Custom Color Pickers */}
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold" style={{ color: theme.textColor }}>
                        Custom Colors
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                          { key: 'bgColor', label: 'Background', value: theme.bgColor },
                          { key: 'primaryColor', label: 'Primary', value: theme.primaryColor },
                          { key: 'secondaryColor', label: 'Secondary', value: theme.secondaryColor },
                        ].map((color) => (
                          <div key={color.key}>
                            <label className="block text-sm mb-2" style={{ color: theme.textSecondary }}>
                              {color.label}
                            </label>
                            <div className="flex items-center gap-3">
                              <input
                                type="color"
                                value={color.value}
                                onChange={(e) =>{ {
                                  updateColor(color.key, e.target.value)
                                  window.location.reload()  
                                }  
                                }}
                                className="w-10 h-10 p-0 border-0 cursor-pointer rounded-lg"
                              />
                              <span className="text-sm font-mono" style={{ color: theme.textColor }}>
                                {color.value}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Text Tab */}
              {activeTab === "text" && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  {/* Text Color Presets */}
                  <div className="rounded-2xl p-6 backdrop-blur-sm border"
                    style={{ 
                      backgroundColor: theme.cardBg,
                      borderColor: theme.borderColor
                    }}
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <Type style={{ color: theme.secondaryColor }} size={24} />
                      <h2 className="text-xl font-bold" style={{ color: theme.textColor }}>Text Colors</h2>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
                      {textColorPresets.map((preset) => (
                        <motion.button
                          key={preset.name}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => applyTextPreset(preset)}
                          className="p-3 rounded-xl border transition"
                          style={{ 
                            backgroundColor: "rgba(255, 255, 255, 0.05)",
                            borderColor: theme.borderColor
                          }}
                        >
                          <div className="flex gap-2 mb-2">
                            <div 
                              className="h-8 flex-1 rounded" 
                              style={{ backgroundColor: preset.textColor }}
                            />
                            <div 
                              className="h-8 flex-1 rounded" 
                              style={{ backgroundColor: preset.textSecondary }}
                            />
                          </div>
                          <p className="text-sm" style={{ color: theme.textColor }}>{preset.name}</p>
                        </motion.button>
                      ))}
                    </div>

                    {/* Custom Text Colors */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold" style={{ color: theme.textColor }}>
                        Custom Text Colors
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                          { key: 'textColor', label: 'Primary Text', value: theme.textColor },
                          { key: 'textSecondary', label: 'Secondary Text', value: theme.textSecondary },
                          { key: 'textPrimary', label: 'Primary Accent', value: theme.primaryColor },
                          { key: 'textAccent', label: 'Secondary Accent', value: theme.secondaryColor },
                        ].map((color) => (
                          <div key={color.key}>
                            <label className="block text-sm mb-2" style={{ color: theme.textSecondary }}>
                              {color.label}
                            </label>
                            <div className="flex items-center gap-3">
                              <input
                                type="color"
                                value={color.value}
                                onChange={(e) => {
                                  updateColor(color.key, e.target.value)
                                   {reloadPage()}}}
                                className="w-10 h-10 p-0 border-0 cursor-pointer rounded-lg"
                              />
                              <span className="text-sm font-mono" style={{ color: theme.textColor }}>
                                {color.value}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Appearance Tab */}
              {activeTab === "appearance" && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div className="rounded-2xl p-6 backdrop-blur-sm border"
                    style={{ 
                      backgroundColor: theme.cardBg,
                      borderColor: theme.borderColor
                    }}
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <Contrast style={{ color: theme.secondaryColor }} size={24} />
                      <h2 className="text-xl font-bold" style={{ color: theme.textColor }}>Preferences</h2>
                    </div>

                    <div className="space-y-4">
                      {[
                        { key: 'notifications', label: 'Notifications', icon: Bell },
                        { key: 'autoSave', label: 'Auto Save', icon: Save },
                        { key: 'showOnlineStatus', label: 'Show Online Status', icon: Eye },
                        { key: 'twoFactorAuth', label: 'Two-Factor Authentication', icon: Shield },
                        { key: 'soundEffects', label: 'Sound Effects', icon: Volume2 },
                        { key: 'darkMode', label: 'Dark Mode', icon: Moon },
                        { key: 'compactView', label: 'Compact View', icon: EyeOff },
                      ].map((item) => (
                        <div key={item.key} className="flex items-center justify-between p-3 rounded-lg transition hover:bg-opacity-20"
                          style={{ 
                            backgroundColor: theme.hoverBg,
                          }}
                        >
                          <div className="flex items-center gap-3">
                            <item.icon size={20} style={{ color: theme.textSecondary }} />
                            <div>
                              <span style={{ color: theme.textColor }}>{item.label}</span>
                              <div className="text-xs" style={{ color: theme.textSecondary }}>
                                {settings[item.key] ? "Enabled" : "Disabled"}
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => handleSettingChange(item.key, !settings[item.key])}
                            className={`w-12 h-6 rounded-full transition-all relative`}
                            style={{ 
                              backgroundColor: settings[item.key] ? theme.textSuccess : "rgba(255, 255, 255, 0.2)"
                            }}
                          >
                            <div 
                              className={`w-5 h-5 rounded-full absolute top-0.5 transition-all`}
                              style={{ 
                                backgroundColor: "#ffffff",
                                left: settings[item.key] ? "calc(100% - 1.25rem - 0.125rem)" : "0.125rem"
                              }}
                            />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Security Tab */}
              {activeTab === "security" && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div className="rounded-2xl p-6 backdrop-blur-sm border"
                    style={{ 
                      backgroundColor: theme.cardBg,
                      borderColor: theme.borderColor
                    }}
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <Shield style={{ color: theme.secondaryColor }} size={24} />
                      <h2 className="text-xl font-bold" style={{ color: theme.textColor }}>Security</h2>
                    </div>
                    
                    <div className="space-y-4">
                      {/* Change Password */}
                      <div className="p-4 rounded-lg border"
                        style={{ 
                          backgroundColor: "rgba(255, 255, 255, 0.05)",
                          borderColor: theme.borderColor
                        }}
                      >
                        <h3 className="font-medium mb-3" style={{ color: theme.textColor }}>Change Password</h3>
                        <div className="space-y-3">
                          <input
                            type="password"
                            placeholder="Current Password"
                            className="w-full p-3 rounded-lg border"
                            style={{
                              backgroundColor: "rgba(255, 255, 255, 0.05)",
                              borderColor: theme.borderColor,
                              color: theme.textColor
                            }}
                          />
                          <input
                            type="password"
                            placeholder="New Password"
                            className="w-full p-3 rounded-lg border"
                            style={{
                              backgroundColor: "rgba(255, 255, 255, 0.05)",
                              borderColor: theme.borderColor,
                              color: theme.textColor
                            }}
                          />
                          <input
                            type="password"
                            placeholder="Confirm New Password"
                            className="w-full p-3 rounded-lg border"
                            style={{
                              backgroundColor: "rgba(255, 255, 255, 0.05)",
                              borderColor: theme.borderColor,
                              color: theme.textColor
                            }}
                          />
                          <button className="px-4 py-2 rounded-lg"
                            style={{
                              backgroundColor: theme.primaryColor,
                              color: "#ffffff"
                            }}
                          >
                            Update Password
                          </button>
                        </div>
                      </div>

                      {/* Two-Factor Authentication */}
                      <div className="p-4 rounded-lg border"
                        style={{ 
                          backgroundColor: "rgba(255, 255, 255, 0.05)",
                          borderColor: theme.borderColor
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-medium" style={{ color: theme.textColor }}>Two-Factor Authentication</h3>
                            <p className="text-sm" style={{ color: theme.textSecondary }}>
                              Add an extra layer of security
                            </p>
                          </div>
                          <button
                            onClick={() => handleSettingChange('twoFactorAuth', !settings.twoFactorAuth)}
                            className={`w-12 h-6 rounded-full transition-all relative`}
                            style={{ 
                              backgroundColor: settings.twoFactorAuth ? theme.textSuccess : "rgba(255, 255, 255, 0.2)"
                            }}
                          >
                            <div 
                              className={`w-5 h-5 rounded-full absolute top-0.5 transition-all`}
                              style={{ 
                                backgroundColor: "#ffffff",
                                left: settings.twoFactorAuth ? "calc(100% - 1.25rem - 0.125rem)" : "0.125rem"
                              }}
                            />
                          </button>
                        </div>
                      </div>

                      {/* Login Sessions */}
                      <div className="p-4 rounded-lg border"
                        style={{ 
                          backgroundColor: "rgba(255, 255, 255, 0.05)",
                          borderColor: theme.borderColor
                        }}
                      >
                        <h3 className="font-medium mb-3" style={{ color: theme.textColor }}>Active Sessions</h3>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm" style={{ color: theme.textColor }}>Current Session</p>
                              <p className="text-xs" style={{ color: theme.textSecondary }}>Chrome • Just now</p>
                            </div>
                            <button className="text-sm px-3 py-1 rounded"
                              style={{
                                backgroundColor: "rgba(255, 255, 255, 0.1)",
                                color: theme.textColor
                              }}
                            >
                              Active
                            </button>
                          </div>
                        </div>
                        <button className="w-full mt-4 py-2 rounded-lg border text-sm"
                          style={{
                            borderColor: theme.borderColor,
                            color: theme.textColor
                          }}
                        >
                          Logout All Other Sessions
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Sidebar (1/3 width) */}
            <div className="space-y-6">
              {/* Theme Info Card */}
              <div className="rounded-2xl p-6 backdrop-blur-sm border"
                style={{ 
                  backgroundColor: theme.cardBg,
                  borderColor: theme.borderColor
                }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <SettingsIcon style={{ color: theme.primaryColor }} size={24} />
                  <h2 className="text-xl font-bold" style={{ color: theme.textColor }}>Theme Info</h2>
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span style={{ color: theme.textSecondary }}>Current Theme</span>
                    <span style={{ color: theme.textColor, textTransform: "capitalize" }}>{settings.theme}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span style={{ color: theme.textSecondary }}>Auto Save</span>
                    <span style={{ color: settings.autoSave ? theme.textSuccess : theme.textError }}>
                      {settings.autoSave ? "On" : "Off"}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span style={{ color: theme.textSecondary }}>Last Saved</span>
                    <span style={{ color: theme.textColor }}>Just now</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span style={{ color: theme.textSecondary }}>Version</span>
                    <span style={{ color: theme.textColor }}>2.0.0</span>
                  </div>
                </div>
              </div>

              {/* Color Preview */}
              <div className="rounded-2xl p-6 backdrop-blur-sm border"
                style={{ 
                  backgroundColor: theme.cardBg,
                  borderColor: theme.borderColor
                }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: theme.textColor }}>
                  Color Preview
                </h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="h-8 rounded border" style={{ backgroundColor: theme.bgColor, borderColor: theme.borderColor }} />
                    <div className="text-xs" style={{ color: theme.textSecondary }}>Background</div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-8 rounded border" style={{ backgroundColor: theme.primaryColor, borderColor: theme.borderColor }} />
                    <div className="text-xs" style={{ color: theme.textSecondary }}>Primary</div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-8 rounded border" style={{ backgroundColor: theme.secondaryColor, borderColor: theme.borderColor }} />
                    <div className="text-xs" style={{ color: theme.textSecondary }}>Secondary</div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-8 rounded border flex items-center justify-center" 
                      style={{ 
                        backgroundColor: "transparent",
                        borderColor: theme.borderColor
                      }}
                    >
                      <span style={{ color: theme.textColor }}>Sample Text</span>
                    </div>
                    <div className="text-xs" style={{ color: theme.textSecondary }}>Text Color</div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="rounded-2xl p-6 backdrop-blur-sm border"
                style={{ 
                  backgroundColor: theme.cardBg,
                  borderColor: theme.borderColor
                }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: theme.textColor }}>
                  Quick Actions
                </h3>
                <div className="space-y-3">
                  <button
                    onClick={resetToDefaults}
                    className="w-full p-3 rounded-lg transition flex items-center justify-center gap-2 text-sm"
                    style={{ 
                      backgroundColor: `${theme.primaryColor}20`,
                      color: theme.primaryColor
                    }}
                  >
                    <SettingsIcon size={18} />
                    Reset Defaults
                  </button>
                  <button
                    onClick={exportTheme}
                    className="w-full p-3 rounded-lg transition flex items-center justify-center gap-2 text-sm"
                    style={{ 
                      backgroundColor: `${theme.secondaryColor}20`,
                      color: theme.secondaryColor
                    }}
                  >
                    <Download size={18} />
                    Export Theme
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-center px-4 py-2 text-red-300 hover:bg-red-500/20 transition"
                    style={{ 
                      backgroundColor: "rgba(239, 68, 68, 0.2)",
                      color: theme.textError
                    }}
                  >
                    Signout
                  </button>
                </div>
              </div>

              {/* Danger Zone */}
              <div className="rounded-2xl p-6 backdrop-blur-sm border"
                style={{ 
                  backgroundColor: "rgba(239, 68, 68, 0.1)",
                  borderColor: "rgba(239, 68, 68, 0.3)"
                }}
              >
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"
                  style={{ color: theme.textError }}
                >
                  <Trash2 size={20} />
                  Danger Zone
                </h3>
                <div className="space-y-3">
                  <button
                  onClick={() =>{ {clearAllData}
                    {reloadPage}
                  }}
                  
                    className="w-full p-3 rounded-lg transition flex items-center justify-center gap-2 text-sm border"
                    style={{ 
                      backgroundColor: "rgba(239, 68, 68, 0.2)",
                      color: theme.textError,
                      borderColor: "rgba(239, 68, 68, 0.3)"
                    }}
                  >
                    <Trash2 size={18} />
                    Clear All Data
                  </button>
                  <p className="text-xs text-center" style={{ color: theme.textSecondary }}>
                    These actions are irreversible
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-8 pt-6 text-center text-sm"
            style={{ 
              borderTop: `1px solid ${theme.borderColor}`,
              color: theme.textSecondary
            }}
          >
            <p>All theme changes are saved automatically</p>
            <div className="mt-4 flex flex-wrap justify-center gap-4 text-xs">
              <span>Version 2.0.0</span>
              <span>•</span>
              <span>Theme Settings</span>
              <span>•</span>
              <span>Last updated: Just now</span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}