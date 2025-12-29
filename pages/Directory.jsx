
// Directory.jsx
import React, { useEffect, useState } from "react";
import { collection, getDocs, query, where, setDoc, doc, deleteDoc, updateDoc, writeBatch } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Filter, User, Mail, MapPin, Briefcase, GraduationCap, Upload, Download, X, Check, AlertCircle, FileSpreadsheet } from "lucide-react";
import LiquidChrome from "./LiquidChrome";
import * as XLSX from "xlsx";

export default function Directory() {
  const { role, user: currentUser } = useAuth();
  const { theme } = useTheme();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState("all");
  const [selectedProfession, setSelectedProfession] = useState("");
  const [selectedCollege, setSelectedCollege] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("");
  const [sortBy, setSortBy] = useState({ field: "name", dir: "asc" });
  const [viewMode, setViewMode] = useState("grid");

  const [showModal, setShowModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [importData, setImportData] = useState([]);
  const [importStatus, setImportStatus] = useState({ success: 0, failed: 0, total: 0 });
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);

  // Generate gradient from theme colors
  const heroGradient = `linear-gradient(135deg, ${theme?.primaryColor || '#EF4444'} 0%, ${theme?.secondaryColor || '#3B82F6'} 100%)`;

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, searchTerm, selectedRole, selectedProfession, selectedCollege, selectedLocation, selectedCompany, sortBy]);

  const fetchUsers = async () => {
    try {
      setError("");
      console.log("Fetching users...");
      
      const usersCollection = collection(db, "users");
      const querySnapshot = await getDocs(usersCollection);
      
      console.log("Total users in collection:", querySnapshot.size);
      
      if (querySnapshot.size === 0) {
        setError("No users found in the database");
        setUsers([]);
        return;
      }

      const allUsers = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          name: data.displayName || data.name || data.fullName || "Unknown User",
          email: data.email || "No email",
          role: data.role || "alumni",
          profession: data.profession || data.position || data.job || data.occupation || "Not specified",
          college: data.college || data.collegeName || data.university || "Not specified",
          batch: data.batch || data.class || "-",
          gradYear: data.gradYear || data.graduateYear || data.yearToGraduate || data.yearOfGraduation || "-",
          location: data.location || data.city || data.country || "Not specified",
          company: data.company || data.organization || "Not specified",
          phone: data.phone || data.phoneNumber || data.mobile || "",
          skills: data.skills || data.expertise || [],
          linkedin: data.linkedin || data.linkedInUrl || "",
        };
      });

      // Filter out current user
      const filteredUsers = allUsers.filter(u => u.uid !== currentUser?.uid && u.id !== currentUser?.uid);
      console.log("Filtered users (excluding current user):", filteredUsers.length);
      
      setUsers(filteredUsers);
      
    } catch (err) {
      console.error("Error fetching users:", err);
      setError(`Failed to fetch users: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = users.filter(user => {
      const searchLower = searchTerm.toLowerCase();
      return (
        user.name?.toLowerCase().includes(searchLower) ||
        user.email?.toLowerCase().includes(searchLower) ||
        user.profession?.toLowerCase().includes(searchLower) ||
        user.college?.toLowerCase().includes(searchLower) ||
        user.company?.toLowerCase().includes(searchLower) ||
        user.location?.toLowerCase().includes(searchLower) ||
        user.skills?.some(skill => skill.toLowerCase().includes(searchLower))
      );
    });

    if (selectedRole !== "all") {
      filtered = filtered.filter(user => user.role === selectedRole);
    }
    if (selectedProfession) filtered = filtered.filter(user => user.profession === selectedProfession);
    if (selectedCollege) filtered = filtered.filter(user => user.college === selectedCollege);
    if (selectedLocation) filtered = filtered.filter(user => user.location === selectedLocation);
    if (selectedCompany) filtered = filtered.filter(user => user.company === selectedCompany);

    // Apply sorting
    if (sortBy.field) {
      filtered.sort((a, b) => {
        const aVal = a[sortBy.field]?.toString().toLowerCase() || "";
        const bVal = b[sortBy.field]?.toString().toLowerCase() || "";
        
        if (sortBy.dir === "asc") {
          return aVal.localeCompare(bVal);
        } else {
          return bVal.localeCompare(aVal);
        }
      });
    }

    setFilteredUsers(filtered);
  };

  const handleSort = (field) => {
    setSortBy(prev => ({
      field,
      dir: prev.field === field && prev.dir === "asc" ? "desc" : "asc"
    }));
  };

  const handleFormChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setError("");
    
    if (!currentUser || role !== "admin") {
      setError("Only admins can manage users.");
      return;
    }
    
    if (!form.name || !form.email || !form.role) {
      setError("Name, Email, and Role are required.");
      return;
    }

    try {
      if (editingUser) {
        await updateDoc(doc(db, "users", editingUser.id), {
          ...form,
          updatedAt: new Date().toISOString(),
        });
      } else {
        const id = Date.now().toString();
        await setDoc(doc(db, "users", id), {
          ...form,
          createdAt: new Date().toISOString(),
          uid: id,
        });
      }
      
      await fetchUsers();
      setShowModal(false);
      setForm({});
      setEditingUser(null);
    } catch (err) {
      console.error(err);
      setError("Failed to save user. Please try again.");
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    
    try {
      await deleteDoc(doc(db, "users", id));
      await fetchUsers();
    } catch (err) {
      console.error(err);
      alert("Failed to delete user. Please try again.");
    }
  };

  // Excel/CSV Import Functions
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        // Map column names to our data structure
        const mappedData = jsonData.map((row, index) => {
          // Handle different column naming conventions
          const user = {
            id: `import_${Date.now()}_${index}`,
            name: row.name || row.fullName || row['Full Name'] || row.Name || '',
            email: row.email || row.Email || row['Email Address'] || '',
            role: (row.role || row.Role || row.Type || 'alumni').toLowerCase(),
            profession: row.profession || row.Profession || row.Position || row.Job || '',
            college: row.college || row.College || row.University || row['College Name'] || '',
            batch: row.batch || row.Batch || row.Class || row['Batch Year'] || '',
            gradYear: row.gradYear || row['Grad Year'] || row['Graduation Year'] || row['Year of Graduation'] || '',
            location: row.location || row.Location || row.City || row.Country || '',
            company: row.company || row.Company || row.Organization || row['Company Name'] || '',
            phone: row.phone || row.Phone || row['Phone Number'] || row.Mobile || '',
            skills: row.skills ? (typeof row.skills === 'string' ? row.skills.split(',').map(s => s.trim()) : row.skills) : [],
            linkedin: row.linkedin || row.LinkedIn || row['LinkedIn URL'] || '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          // Validation
          user.valid = !!(user.name && user.email && user.role);
          user.validationErrors = [];
          
          if (!user.name) user.validationErrors.push('Name is required');
          if (!user.email) user.validationErrors.push('Email is required');
          if (!user.role) user.validationErrors.push('Role is required');
          if (!validateEmail(user.email)) user.validationErrors.push('Invalid email format');

          return user;
        });

        setImportData(mappedData);
        setShowImportModal(true);
        e.target.value = ''; // Reset file input
      } catch (error) {
        console.error('Error parsing file:', error);
        setError('Error parsing file. Please make sure it\'s a valid Excel/CSV file.');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleImportUsers = async () => {
    if (!importData.length) return;
    
    setIsImporting(true);
    setImportProgress(0);
    setImportStatus({ success: 0, failed: 0, total: importData.length });

    const validUsers = importData.filter(user => user.valid);
    const batch = writeBatch(db);
    const results = { success: 0, failed: 0 };

    try {
      for (let i = 0; i < validUsers.length; i++) {
        const user = validUsers[i];
        try {
          // Use email as document ID or generate one
          const docId = user.email.replace(/[^a-zA-Z0-9]/g, '_') + '_' + Date.now();
          const userRef = doc(db, "users", docId);
          
          batch.set(userRef, {
            name: user.name,
            email: user.email,
            role: user.role,
            profession: user.profession,
            college: user.college,
            batch: user.batch,
            gradYear: user.gradYear,
            location: user.location,
            company: user.company,
            phone: user.phone,
            skills: user.skills,
            linkedin: user.linkedin,
            uid: docId,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
          });

          results.success++;
        } catch (error) {
          console.error(`Failed to import user ${user.email}:`, error);
          results.failed++;
        }

        // Update progress
        const progress = Math.round(((i + 1) / validUsers.length) * 100);
        setImportProgress(progress);
        setImportStatus({ ...results, total: validUsers.length });
      }

      // Commit batch
      await batch.commit();
      
      // Refresh user list
      await fetchUsers();
      
      // Show success message
      alert(`Import completed: ${results.success} users imported successfully, ${results.failed} failed.`);
      
      // Close modal and reset
      setShowImportModal(false);
      setImportData([]);
      
    } catch (error) {
      console.error('Batch import error:', error);
      setError('Failed to import users. Please try again.');
    } finally {
      setIsImporting(false);
    }
  };

  const downloadTemplate = () => {
    // Create template data
    const templateData = [
      {
        'Name': 'John Doe',
        'Email': 'john@example.com',
        'Role': 'alumni',
        'Profession': 'Software Engineer',
        'College': 'MIT',
        'Batch': '2020',
        'GradYear': '2020',
        'Location': 'New York',
        'Company': 'Tech Corp',
        'Phone': '+1234567890',
        'Skills': 'JavaScript,React,Node.js',
        'LinkedIn': 'https://linkedin.com/in/johndoe'
      },
      {
        'Name': 'Jane Smith',
        'Email': 'jane@example.com',
        'Role': 'student',
        'Profession': 'Student',
        'College': 'Stanford',
        'Batch': '2023',
        'GradYear': '2023',
        'Location': 'California',
        'Company': 'University',
        'Phone': '+0987654321',
        'Skills': 'Python,Data Science',
        'LinkedIn': 'https://linkedin.com/in/janesmith'
      }
    ];

    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(templateData);
    
    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    
    // Generate and download file
    XLSX.writeFile(wb, "AlumniConnect_Template.xlsx");
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedRole("all");
    setSelectedProfession("");
    setSelectedCollege("");
    setSelectedLocation("");
    setSelectedCompany("");
    setSortBy({ field: "name", dir: "asc" });
  };

  // Get unique values for filters
  const professions = [...new Set(users.map(u => u.profession).filter(Boolean))];
  const colleges = [...new Set(users.map(u => u.college).filter(Boolean))];
  const locations = [...new Set(users.map(u => u.location).filter(Boolean))];
  const companies = [...new Set(users.map(u => u.company).filter(Boolean))];

  const roleColors = {
    alumni: `linear-gradient(135deg, ${theme?.primaryColor || '#8B5CF6'} 0%, ${theme?.secondaryColor || '#3B82F6'} 100%)`,
    student: `linear-gradient(135deg, ${theme?.primaryColor || '#10B981'} 0%, ${theme?.secondaryColor || '#059669'} 100%)`,
    admin: `linear-gradient(135deg, ${theme?.primaryColor || '#EF4444'} 0%, ${theme?.secondaryColor || '#F43F5E'} 100%)`
  };

  const roleIcons = {
    alumni: <GraduationCap className="w-4 h-4" />,
    student: <User className="w-4 h-4" />,
    admin: <Briefcase className="w-4 h-4" />
  };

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
          <p className="ml-4 text-white">Loading users...</p>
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
                onClick={fetchUsers}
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
              Alumni Directory
            </h1>
            <p className="text-gray-200 text-lg max-w-2xl mx-auto backdrop-blur-sm bg-black/10 rounded-xl p-4">
              Connect with fellow alumni and students. Find professionals in your field and expand your network.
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
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by name, email, company, or position..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-black/30 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300"
                />
              </div>

              <div className="flex gap-4">
                <select
                  value={sortBy.field}
                  onChange={(e) => handleSort(e.target.value)}
                  className="flex-1 px-4 py-3 border border-black/30 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 bg-black/20 backdrop-blur-sm text-white"
                >
                  <option value="" className="bg-gray-800">Sort By</option>
                  <option value="name" className="bg-gray-800">Name</option>
                  <option value="email" className="bg-gray-800">Email</option>
                  <option value="role" className="bg-gray-800">Role</option>
                  <option value="profession" className="bg-gray-800">Profession</option>
                  <option value="college" className="bg-gray-800">College</option>
                  <option value="location" className="bg-gray-800">Location</option>
                  <option value="company" className="bg-gray-800">Company</option>
                </select>
                
                <div className="flex items-center gap-2">
                  {role === "admin" && (
                    <>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setShowImportModal(true)}
                        className="px-3 py-2 text-white rounded-xl hover:opacity-90 transition-colors flex items-center gap-2 backdrop-blur-sm"
                        style={{ background: heroGradient }}
                      >
                        <Upload className="w-4 h-4" />
                        Import
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={downloadTemplate}
                        className="px-3 py-2 text-white rounded-xl hover:opacity-90 transition-colors flex items-center gap-2 backdrop-blur-sm"
                        style={{ background: heroGradient }}
                      >
                        <Download className="w-4 h-4" />
                        Template
                      </motion.button>
                       <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => { setEditingUser(null); setForm({}); setShowModal(true); }}
                        className="px-4 py-3 text-white rounded-xl hover:opacity-90 transition-colors flex items-center gap-2 backdrop-blur-sm"
                        style={{ background: heroGradient }}
                      >
                        <User className="w-4 h-4" />
                        Add Member
                      </motion.button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Advanced Filters */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="px-3 py-2 border border-black/30 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent bg-black/20 backdrop-blur-sm text-white"
              >
                <option value="all" className="bg-gray-800">All Roles</option>
                <option value="alumni" className="bg-gray-800">Alumni</option>
                <option value="student" className="bg-gray-800">Students</option>
                <option value="admin" className="bg-gray-800">Admins</option>
              </select>

              <select
                value={selectedProfession}
                onChange={(e) => setSelectedProfession(e.target.value)}
                className="px-3 py-2 border border-black/30 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent bg-black/20 backdrop-blur-sm text-white"
              >
                <option value="" className="bg-gray-800">All Professions</option>
                {professions.map((prof, idx) => (
                  <option key={idx} value={prof} className="bg-gray-800">{prof}</option>
                ))}
              </select>

              <select
                value={selectedCollege}
                onChange={(e) => setSelectedCollege(e.target.value)}
                className="px-3 py-2 border border-black/30 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent bg-black/20 backdrop-blur-sm text-white"
              >
                <option value="" className="bg-gray-800">All Colleges</option>
                {colleges.map((college, idx) => (
                  <option key={idx} value={college} className="bg-gray-800">{college}</option>
                ))}
              </select>

              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="px-3 py-2 border border-black/30 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent bg-black/20 backdrop-blur-sm text-white"
              >
                <option value="" className="bg-gray-800">All Locations</option>
                {locations.map((location, idx) => (
                  <option key={idx} value={location} className="bg-gray-800">{location}</option>
                ))}
              </select>

              <select
                value={selectedCompany}
                onChange={(e) => setSelectedCompany(e.target.value)}
                className="px-3 py-2 border border-black/30 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent bg-black/20 backdrop-blur-sm text-white"
              >
                <option value="" className="bg-gray-800">All Companies</option>
                {companies.map((company, idx) => (
                  <option key={idx} value={company} className="bg-gray-800">{company}</option>
                ))}
              </select>
            </div>

            <div className="flex justify-between items-center mt-4">
              <button
                onClick={clearFilters}
                className="text-sm text-blue-300 hover:text-blue-100 flex items-center gap-1 transition-colors"
              >
                Clear all filters
              </button>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-black/10 backdrop-blur-sm rounded-lg p-1">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 rounded-lg transition-all duration-200 ${
                      viewMode === "grid" ? "text-white shadow-md" : "text-gray-300 hover:text-white"
                    }`}
                    style={viewMode === "grid" ? { background: heroGradient } : {}}
                  >
                    Grid
                  </button>
                  <button
                    onClick={() => setViewMode("table")}
                    className={`p-2 rounded-lg transition-all duration-200 ${
                      viewMode === "table" ? "text-white shadow-md" : "text-gray-300 hover:text-white"
                    }`}
                    style={viewMode === "table" ? { background: heroGradient } : {}}
                  >
                    Table
                  </button>
                </div>
              </div>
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
              Showing {filteredUsers.length} of {users.length} members
              {users.length > 0 && ` (Database has ${users.length + 1} total including you)`}
            </p>
          </motion.div>

          {/* Content based on view mode */}
          {viewMode === "grid" ? (
            <GridView 
              users={filteredUsers} 
              role={role}
              roleColors={roleColors}
              roleIcons={roleIcons}
              heroGradient={heroGradient}
              onEdit={(user) => { setEditingUser(user); setForm(user); setShowModal(true); }}
              onDelete={handleDeleteUser}
            />
          ) : (
            <TableView 
              users={filteredUsers} 
              role={role}
              sortBy={sortBy}
              onSort={handleSort}
              onEdit={(user) => { setEditingUser(user); setForm(user); setShowModal(true); }}
              onDelete={handleDeleteUser}
              roleColors={roleColors}
              heroGradient={heroGradient}
            />
          )}

          {/* Empty State */}
          <AnimatePresence>
            {filteredUsers.length === 0 && !loading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-center py-16 bg-black/10 backdrop-blur-sm rounded-2xl"
              >
                <User className="w-24 h-24 text-black/50 mx-auto mb-4 drop-shadow-lg" />
                <h3 className="text-2xl font-semibold text-white mb-2 drop-shadow-md">
                  {users.length === 0 ? 'No users in database' : 'No members found'}
                </h3>
                <p className="text-gray-200 text-lg drop-shadow-md">
                  {users.length === 0 
                    ? 'The users collection appears to be empty.' 
                    : 'Try adjusting your search or filter criteria'
                  }
                </p>
                {role === "admin" && users.length === 0 && (
                  <div className="mt-6 space-y-3">
                    <p className="text-gray-300">You can import users from an Excel/CSV file:</p>
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="fileUpload"
                    />
                    <label
                      htmlFor="fileUpload"
                      className="inline-flex items-center gap-2 text-white px-6 py-3 rounded-lg hover:opacity-90 transition-colors cursor-pointer backdrop-blur-sm"
                      style={{ background: heroGradient }}
                    >
                      <Upload className="w-4 h-4" />
                      Upload Excel/CSV File
                    </label>
                    <button
                      onClick={downloadTemplate}
                      className="ml-4 inline-flex items-center gap-2 text-white px-6 py-3 rounded-lg hover:opacity-90 transition-colors backdrop-blur-sm"
                      style={{ background: heroGradient }}
                    >
                      <Download className="w-4 h-4" />
                      Download Template
                    </button>
                  </div>
                )}
                <button 
                  onClick={fetchUsers}
                  className="mt-4 text-white px-6 py-2 rounded-lg hover:opacity-90 transition-colors backdrop-blur-sm"
                  style={{ background: heroGradient }}
                >
                  Refresh Data
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Add/Edit User Modal */}
      {showModal && (
        <UserModal
          editingUser={editingUser}
          form={form}
          error={error}
          onFormChange={handleFormChange}
          onSave={handleSaveUser}
          onClose={() => { setShowModal(false); setEditingUser(null); setForm({}); setError(""); }}
          heroGradient={heroGradient}
        />
      )}

      {/* Import Modal */}
      {showImportModal && (
        <ImportModal
          importData={importData}
          importStatus={importStatus}
          importProgress={importProgress}
          isImporting={isImporting}
          onFileUpload={handleFileUpload}
          onImport={handleImportUsers}
          onDownloadTemplate={downloadTemplate}
          onClose={() => { setShowImportModal(false); setImportData([]); }}
          heroGradient={heroGradient}
        />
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

// Grid View Component
function GridView({ users, role, roleColors, roleIcons, heroGradient, onEdit, onDelete }) {
  return (
    <motion.div
      layout
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-8"
    >
      <AnimatePresence>
        {users.map((user, index) => (
          <motion.div
            key={user.uid || user.id}
            layout
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -20 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.2 } }}
            className="bg-black/20 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden hover:shadow-2xl transition-all duration-300 border border-black/20"
          >
            <div 
              className="h-2"
              style={{ background: roleColors[user.role] || heroGradient }}
            />
            
            <div className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div 
                  className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg"
                  style={{ background: heroGradient }}
                >
                  {user.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-white drop-shadow-md">
                    {user.name || user.email?.split('@')[0] || 'User'}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span 
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium text-white shadow-lg"
                      style={{ background: roleColors[user.role] || heroGradient }}
                    >
                      {roleIcons[user.role]}
                      {user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'No Role'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 text-gray-200">
                  <Mail className="w-4 h-4 flex-shrink-0 text-gray-300" />
                  <span className="text-sm truncate">{user.email || 'No email'}</span>
                </div>
                
                {user.company && (
                  <div className="flex items-center gap-3 text-gray-200">
                    <Briefcase className="w-4 h-4 flex-shrink-0 text-gray-300" />
                    <span className="text-sm">{user.company}</span>
                  </div>
                )}
                
                {user.profession && (
                  <div className="flex items-center gap-3 text-gray-200">
                    <User className="w-4 h-4 flex-shrink-0 text-gray-300" />
                    <span className="text-sm">{user.profession}</span>
                  </div>
                )}
                
                {user.location && (
                  <div className="flex items-center gap-3 text-gray-200">
                    <MapPin className="w-4 h-4 flex-shrink-0 text-gray-300" />
                    <span className="text-sm">{user.location}</span>
                  </div>
                )}
              </div>

              {role === "admin" && (
                <div className="flex gap-2 mt-6">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onEdit(user)}
                    className="flex-1 bg-yellow-500/80 text-white py-2 rounded-lg text-sm font-medium hover:bg-yellow-600/80 transition-colors duration-200 backdrop-blur-sm"
                  >
                    Edit
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onDelete(user.id)}
                    className="flex-1 bg-red-600/80 text-white py-2 rounded-lg text-sm font-medium hover:bg-red-700/80 transition-colors duration-200 backdrop-blur-sm"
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
  );
}

// Table View Component
function TableView({ users, role, sortBy, onSort, onEdit, onDelete, roleColors, heroGradient }) {
  const SortIcon = ({ field }) => (
    <span className="ml-1">
      {sortBy.field === field ? (sortBy.dir === "asc" ? "↑" : "↓") : "↕"}
    </span>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-black/20 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden border border-black/20"
    >
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-black/30 backdrop-blur-md">
            <tr>
              {["Name", "Email", "Role", "Profession", "College", "Location", "Company"].map((header) => (
                <th 
                  key={header}
                  className="p-4 text-left cursor-pointer hover:bg-black/40 transition-colors text-white font-semibold"
                  onClick={() => onSort(header.toLowerCase())}
                >
                  <div className="flex items-center gap-1">
                    {header}
                    <SortIcon field={header.toLowerCase()} />
                  </div>
                </th>
              ))}
              {role === "admin" && <th className="p-4 text-left text-white font-semibold">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <motion.tr
                key={user.uid || user.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.05 }}
                className="border-b border-black/10 hover:bg-black/10 transition-colors"
              >
                <td className="p-4 text-white">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shadow-md"
                      style={{ background: heroGradient }}
                    >
                      {user.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <span className="font-medium">{user.name}</span>
                  </div>
                </td>
                <td className="p-4 text-gray-200">{user.email}</td>
                <td className="p-4">
                  <span 
                    className="px-2 py-1 rounded-full text-xs font-medium text-white shadow-md"
                    style={{ background: roleColors[user.role] || heroGradient }}
                  >
                    {user.role}
                  </span>
                </td>
                <td className="p-4 text-gray-200">{user.profession || "-"}</td>
                <td className="p-4 text-gray-200">{user.college || "-"}</td>
                <td className="p-4 text-gray-200">{user.location || "-"}</td>
                <td className="p-4 text-gray-200">{user.company || "-"}</td>
                {role === "admin" && (
                  <td className="p-4">
                    <div className="flex gap-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onEdit(user)}
                        className="bg-yellow-500/80 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600/80 backdrop-blur-sm"
                      >
                        Edit
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onDelete(user.id)}
                        className="bg-red-600/80 text-white px-3 py-1 rounded text-sm hover:bg-red-700/80 backdrop-blur-sm"
                      >
                        Delete
                      </motion.button>
                    </div>
                  </td>
                )}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

// Import Modal Component
function ImportModal({ importData, importStatus, importProgress, isImporting, onFileUpload, onImport, onDownloadTemplate, onClose, heroGradient }) {
  const validUsers = importData.filter(user => user.valid);
  const invalidUsers = importData.filter(user => !user.valid);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-black/20 backdrop-blur-lg rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden border border-black/30"
      >
        <div className="p-6 max-h-[80vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white">Import Users from Excel/CSV</h2>
            <button
              onClick={onClose}
              className="text-gray-300 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {importData.length === 0 ? (
            // File Upload Section
            <div className="space-y-6">
              <div className="text-center">
                <FileSpreadsheet className="w-16 h-16 text-blue-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">Upload Excel or CSV File</h3>
                <p className="text-gray-300 mb-6">
                  Upload a spreadsheet file (.xlsx, .xls, .csv) containing user data. The system will automatically map columns.
                </p>
                
                <div className="border-2 border-dashed border-gray-600 rounded-2xl p-8 hover:border-blue-500 transition-colors">
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={onFileUpload}
                    className="hidden"
                    id="importFileUpload"
                  />
                  <label
                    htmlFor="importFileUpload"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    <Upload className="w-12 h-12 text-gray-400 mb-4" />
                    <span className="text-lg font-medium text-white mb-2">
                      Click to upload or drag and drop
                    </span>
                    <span className="text-sm text-gray-400">
                      Supports .xlsx, .xls, .csv files
                    </span>
                  </label>
                </div>
              </div>

              <div className="bg-black/10 backdrop-blur-sm rounded-xl p-6">
                <h4 className="font-semibold text-white mb-3">Required Columns:</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-4">
                  {['Name', 'Email', 'Role'].map(col => (
                    <div key={col} className="bg-red-500/20 text-red-200 px-3 py-1 rounded text-sm">
                      {col} *
                    </div>
                  ))}
                  {['Profession', 'College', 'Batch', 'GradYear', 'Location', 'Company', 'Phone', 'Skills', 'LinkedIn'].map(col => (
                    <div key={col} className="bg-blue-500/20 text-blue-200 px-3 py-1 rounded text-sm">
                      {col}
                    </div>
                  ))}
                </div>
                
                <div className="flex items-center gap-4">
                  <button
                    onClick={onDownloadTemplate}
                    className="flex items-center gap-2 text-white px-4 py-2 rounded-lg hover:opacity-90 transition-colors"
                    style={{ background: heroGradient }}
                  >
                    <Download className="w-4 h-4" />
                    Download Template
                  </button>
                  <span className="text-sm text-gray-400">
                    Download our template to ensure proper formatting
                  </span>
                </div>
              </div>
            </div>
          ) : (
            // Preview Section
            <div className="space-y-6">
              <div className="bg-black/10 backdrop-blur-sm rounded-xl p-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-3 bg-green-500/10 rounded-lg">
                    <div className="text-2xl font-bold text-green-400">{validUsers.length}</div>
                    <div className="text-sm text-gray-300">Valid Users</div>
                  </div>
                  <div className="text-center p-3 bg-red-500/10 rounded-lg">
                    <div className="text-2xl font-bold text-red-400">{invalidUsers.length}</div>
                    <div className="text-sm text-gray-300">Invalid Users</div>
                  </div>
                  <div className="text-center p-3 bg-blue-500/10 rounded-lg">
                    <div className="text-2xl font-bold text-blue-400">{importData.length}</div>
                    <div className="text-sm text-gray-300">Total Rows</div>
                  </div>
                  <div className="text-center p-3 bg-yellow-500/10 rounded-lg">
                    <div className="text-2xl font-bold text-yellow-400">
                      {validUsers.length > 0 ? Math.round((validUsers.length / importData.length) * 100) : 0}%
                    </div>
                    <div className="text-sm text-gray-300">Success Rate</div>
                  </div>
                </div>
              </div>

              {invalidUsers.length > 0 && (
                <div className="bg-red-500/10 backdrop-blur-sm rounded-xl p-4">
                  <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    Validation Errors ({invalidUsers.length} rows)
                  </h4>
                  <div className="max-h-40 overflow-y-auto">
                    {invalidUsers.slice(0, 5).map((user, index) => (
                      <div key={index} className="text-sm text-red-300 mb-2 p-2 bg-red-500/5 rounded">
                        Row {index + 1}: {user.name || 'No name'} - {user.validationErrors?.join(', ')}
                      </div>
                    ))}
                    {invalidUsers.length > 5 && (
                      <div className="text-sm text-gray-400 text-center">
                        ... and {invalidUsers.length - 5} more rows with errors
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Import Progress */}
              {isImporting && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-white font-medium">Importing...</span>
                    <span className="text-blue-400">{importProgress}%</span>
                  </div>
                  <div className="w-full bg-black/30 rounded-full h-2">
                    <motion.div
                      className="h-2 rounded-full"
                      style={{ 
                        background: heroGradient,
                        width: `${importProgress}%` 
                      }}
                      initial={{ width: 0 }}
                      animate={{ width: `${importProgress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <div className="text-center text-sm text-gray-300">
                    Imported {importStatus.success} of {importStatus.total} users
                  </div>
                </div>
              )}

              {/* Preview Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-black/30">
                    <tr>
                      <th className="p-2 text-left text-white">Status</th>
                      <th className="p-2 text-left text-white">Name</th>
                      <th className="p-2 text-left text-white">Email</th>
                      <th className="p-2 text-left text-white">Role</th>
                      <th className="p-2 text-left text-white">College</th>
                    </tr>
                  </thead>
                  <tbody>
                    {importData.slice(0, 10).map((user, index) => (
                      <tr key={index} className="border-b border-black/10">
                        <td className="p-2">
                          {user.valid ? (
                            <Check className="w-4 h-4 text-green-500" />
                          ) : (
                            <X className="w-4 h-4 text-red-500" />
                          )}
                        </td>
                        <td className="p-2 text-gray-200">{user.name}</td>
                        <td className="p-2 text-gray-200">{user.email}</td>
                        <td className="p-2 text-gray-200">{user.role}</td>
                        <td className="p-2 text-gray-200">{user.college}</td>
                      </tr>
                    ))}
                    {importData.length > 10 && (
                      <tr>
                        <td colSpan="5" className="p-2 text-center text-gray-400">
                          ... and {importData.length - 10} more rows
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between pt-4">
                <div className="flex gap-3">
                  <label className="cursor-pointer flex items-center gap-2 text-white px-4 py-2 rounded-lg hover:opacity-90 transition-colors"
                    style={{ background: heroGradient }}
                  >
                    <Upload className="w-4 h-4" />
                    Upload Different File
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={onFileUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    onClick={onDownloadTemplate}
                    className="flex items-center gap-2 text-white px-4 py-2 rounded-lg hover:opacity-90 transition-colors"
                    style={{ background: heroGradient }}
                  >
                    <Download className="w-4 h-4" />
                    Template
                  </button>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={onClose}
                    className="px-6 py-2 border border-black/30 text-white rounded-lg hover:bg-black/10 transition-colors"
                    disabled={isImporting}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={onImport}
                    disabled={isImporting || validUsers.length === 0}
                    className="px-6 py-2 text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                    style={{ background: heroGradient }}
                  >
                    {isImporting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Importing...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        Import {validUsers.length} Valid Users
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// User Modal Component
function UserModal({ editingUser, form, error, onFormChange, onSave, onClose, heroGradient }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-black/20 backdrop-blur-lg rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden border border-black/30"
      >
        <div className="p-6 max-h-[80vh] overflow-y-auto">
          <h2 className="text-xl font-bold mb-4 text-white">{editingUser ? "Edit User" : "Add User"}</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-200">Name *</label>
              <input
                name="name"
                value={form.name || ""}
                onChange={onFormChange}
                className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300"
                placeholder="Enter name"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-200">Email *</label>
              <input
                name="email"
                type="email"
                value={form.email || ""}
                onChange={onFormChange}
                className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300"
                placeholder="Enter email"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-200">Role *</label>
              <select
                name="role"
                value={form.role || ""}
                onChange={onFormChange}
                className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white"
                required
              >
                <option value="" className="bg-gray-800">Select Role</option>
                <option value="student" className="bg-gray-800">Student</option>
                <option value="alumni" className="bg-gray-800">Alumni</option>
                <option value="admin" className="bg-gray-800">Admin</option>
              </select>
            </div>

            {["profession", "college", "location", "company", "batch", "gradYear"].map((field) => (
              <div key={field}>
                <label className="block text-sm font-medium mb-1 text-gray-200">
                  {field.charAt(0).toUpperCase() + field.slice(1)}
                </label>
                <input
                  name={field}
                  value={form[field] || ""}
                  onChange={onFormChange}
                  className="w-full p-3 border border-black/30 rounded-lg bg-black/20 backdrop-blur-sm text-white placeholder-gray-300"
                  placeholder={`Enter ${field}`}
                />
              </div>
            ))}
          </div>

          {error && <div className="mt-4 p-3 bg-red-500/20 text-red-200 rounded backdrop-blur-sm">{error}</div>}

          <div className="flex gap-3 mt-6">
            <button
              onClick={onClose}
              className="flex-1 py-2 border border-black/30 text-white rounded-lg hover:bg-black/10 transition-colors backdrop-blur-sm"
            >
              Cancel
            </button>
            <button
              onClick={onSave}
              className="flex-1 py-2 text-white rounded-lg hover:opacity-90 transition-colors backdrop-blur-sm"
              style={{ background: heroGradient }}
            >
              {editingUser ? "Update" : "Add"}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
