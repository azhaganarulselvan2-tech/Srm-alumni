// Dashboard.jsx
import React, { useEffect, useState } from "react";
import { 
  collection, 
  getDocs, 
  query, 
  orderBy, 
  limit, 
  where,
  getCountFromServer 
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Calendar, 
  TrendingUp, 
  MessageSquare, 
  Users, 
  Bell,
  ExternalLink,
  Clock,
  MapPin,
  Building,
  Target,
  BarChart3,
  Activity,
  Briefcase,
  DollarSign,
  ChevronRight,
  TrendingDown,
  TrendingUp as TrendingUpIcon,
  Eye
} from "lucide-react";
import LiquidChrome from "./LiquidChrome";

export default function Dashboard() {
  const { user, role } = useAuth();
  const { theme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalCampaigns: 0,
    totalOpportunities: 0,
    totalAnnouncements: 0,
    activeUsers: 0,
    totalDonations: 0
  });
  const [recentData, setRecentData] = useState({
    events: [],
    fundraising: [],
    announcements: [],
    opportunities: []
  });
  const [activeTab, setActiveTab] = useState("all");

  // Generate gradient from theme colors
  const heroGradient = `linear-gradient(135deg, ${theme?.primaryColor || '#EF4444'} 0%, ${theme?.secondaryColor || '#3B82F6'} 100%)`;
  const statGradients = {
    event: `linear-gradient(135deg, ${theme?.primaryColor || '#3B82F6'} 0%, ${theme?.secondaryColor || '#06B6D4'} 100%)`,
    fundraising: `linear-gradient(135deg, ${theme?.primaryColor || '#10B981'} 0%, ${theme?.secondaryColor || '#059669'} 100%)`,
    announcement: `linear-gradient(135deg, ${theme?.primaryColor || '#8B5CF6'} 0%, ${theme?.secondaryColor || '#EC4899'} 100%)`,
    opportunity: `linear-gradient(135deg, ${theme?.primaryColor || '#F59E0B'} 0%, ${theme?.secondaryColor || '#EF4444'} 100%)`
  };

  useEffect(() => {
    if (user && (role === "student" || role === "alumni" || role === "admin")) {
      fetchDashboardData();
    }
  }, [user, role]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch counts
      const [eventsCount, campaignsCount, opportunitiesCount, announcementsCount] = await Promise.all([
        getCountFromServer(collection(db, "events")),
        getCountFromServer(collection(db, "fundraising")),
        getCountFromServer(collection(db, "internships")),
        getCountFromServer(collection(db, "notifications"))
      ]);

      // Fetch latest data
      const [eventsSnapshot, fundraisingSnapshot, announcementsSnapshot, opportunitiesSnapshot] = await Promise.all([
        getDocs(query(collection(db, "events"), orderBy("date", "desc"), limit(5))),
        getDocs(query(collection(db, "fundraising"), orderBy("createdAt", "desc"), limit(5))),
        getDocs(query(collection(db, "notifications"), orderBy("createdAt", "desc"), limit(5))),
        getDocs(query(collection(db, "internships"), orderBy("createdAt", "desc"), limit(5)))
      ]);

      // Process data
      const events = eventsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        type: 'event'
      }));

      const fundraising = fundraisingSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        type: 'fundraising'
      }));

      const announcements = announcementsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        type: 'announcement'
      }));

      const opportunities = opportunitiesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        type: 'opportunity'
      }));

      // Calculate total donations (example calculation)
      const totalDonations = fundraising.reduce((sum, campaign) => {
        return sum + (parseFloat(campaign.raised || 0));
      }, 0);

      setStats({
        totalEvents: eventsCount.data().count,
        totalCampaigns: campaignsCount.data().count,
        totalOpportunities: opportunitiesCount.data().count,
        totalAnnouncements: announcementsCount.data().count,
        activeUsers: Math.floor(Math.random() * 100) + 50, // Mock data
        totalDonations: totalDonations
      });

      setRecentData({
        events,
        fundraising,
        announcements,
        opportunities
      });

    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'event': return <Calendar className="w-5 h-5" />;
      case 'fundraising': return <TrendingUp className="w-5 h-5" />;
      case 'announcement': return <Bell className="w-5 h-5" />;
      case 'opportunity': return <Briefcase className="w-5 h-5" />;
      default: return <Bell className="w-5 h-5" />;
    }
  };

  const getGradient = (type) => {
    return statGradients[type] || `linear-gradient(135deg, ${theme?.primaryColor || '#6B7280'} 0%, ${theme?.secondaryColor || '#374151'} 100%)`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getTimeAgo = (timestamp) => {
    if (!timestamp) return 'Recently';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return formatDate(timestamp);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getFilteredActivities = () => {
    const allActivities = [
      ...recentData.events.map(item => ({ ...item, category: 'Events' })),
      ...recentData.fundraising.map(item => ({ ...item, category: 'Fundraising' })),
      ...recentData.announcements.map(item => ({ ...item, category: 'Announcements' })),
      ...recentData.opportunities.map(item => ({ ...item, category: 'Opportunities' }))
    ];

    if (activeTab === 'all') {
      return allActivities.sort((a, b) => {
        const dateA = a.createdAt || a.date;
        const dateB = b.createdAt || b.date;
        return new Date(dateB) - new Date(dateA);
      });
    }

    return allActivities
      .filter(item => item.type === activeTab)
      .sort((a, b) => {
        const dateA = a.createdAt || a.date;
        const dateB = b.createdAt || b.date;
        return new Date(dateB) - new Date(dateA);
      });
  };

  const getStatColor = (index) => {
    const colors = [
      `text-${theme?.primaryColor?.replace('#', '') || 'blue'}-400`,
      `text-${theme?.secondaryColor?.replace('#', '') || 'purple'}-400`,
      `text-${theme?.accentColor?.replace('#', '') || 'green'}-400`,
      `text-${theme?.primaryColor?.replace('#', '') || 'red'}-400`,
      `text-${theme?.secondaryColor?.replace('#', '') || 'indigo'}-400`,
      `text-${theme?.accentColor?.replace('#', '') || 'pink'}-400`
    ];
    return colors[index % colors.length];
  };

  if (!user || (role !== "student" && role !== "alumni" && role !== "admin")) {
    return (
      <div className="min-h-screen relative bg-transparent">
        <LiquidChrome />
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <div className="text-center bg-black/20 backdrop-blur-md p-8 rounded-2xl border border-black/20">
            <p className="text-white text-lg">Access denied. This page is for students and alumni only.</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen relative bg-transparent">
        <LiquidChrome />
        <div className="relative z-10 min-h-screen flex flex-col items-center justify-center">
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
          <p className="ml-4 text-white mt-4">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const filteredActivities = getFilteredActivities();

  return (
    <div className="min-h-screen relative bg-transparent">
      {/* LiquidChrome Background */}
      <LiquidChrome />

      {/* Content Container */}
      <div className="relative z-10 min-h-screen bg-transparent">
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 
                  className="text-4xl font-bold mb-2 drop-shadow-2xl animate-gradient-x"
                  style={{ 
                    background: heroGradient,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent"
                  }}
                >
                  Welcome back, {user.displayName?.split(' ')[0] || 'User'}!
                </h1>
                <p className="text-gray-200">
                  Here's what's happening in your alumni community today.
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-300">Last updated</div>
                <div className="text-white">{new Date().toLocaleDateString()}</div>
              </div>
            </div>

            {/* Stats Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8"
            >
              {[
                { 
                  label: 'Total Events', 
                  value: stats.totalEvents, 
                  icon: Calendar, 
                  change: '+12%',
                  trending: 'up'
                },
                { 
                  label: 'Active Campaigns', 
                  value: stats.totalCampaigns, 
                  icon: TrendingUp, 
                  change: '+8%',
                  trending: 'up'
                },
                { 
                  label: 'Opportunities', 
                  value: stats.totalOpportunities, 
                  icon: Briefcase, 
                  change: '+15%',
                  trending: 'up'
                },
                { 
                  label: 'Active Users', 
                  value: stats.activeUsers, 
                  icon: Users, 
                  change: '+5%',
                  trending: 'up'
                },
                { 
                  label: 'Total Donations', 
                  value: formatCurrency(stats.totalDonations), 
                  icon: DollarSign, 
                  change: '+23%',
                  trending: 'up'
                },
                { 
                  label: 'Announcements', 
                  value: stats.totalAnnouncements, 
                  icon: Bell, 
                  change: '+3%',
                  trending: 'up'
                },
              ].map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="bg-black/20 backdrop-blur-md rounded-xl p-4 border border-black/20 hover:shadow-xl transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ background: heroGradient }}
                    >
                      <stat.icon className="w-5 h-5 text-white" />
                    </div>
                    <div className={`flex items-center text-xs ${stat.trending === 'up' ? 'text-green-400' : 'text-red-400'}`}>
                      {stat.trending === 'up' ? <TrendingUpIcon className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                      {stat.change}
                    </div>
                  </div>
                  <div 
                    className="text-2xl font-bold mb-1"
                    style={{ 
                      background: heroGradient,
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent"
                    }}
                  >
                    {stat.value}
                  </div>
                  <div className="text-gray-300 text-xs">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Activity Feed */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-2"
            >
              <div className="bg-black/20 backdrop-blur-md rounded-2xl shadow-2xl p-6 border border-black/20">
                <div className="flex justify-between items-center mb-6">
                  <h2 
                    className="text-2xl font-bold flex items-center gap-2"
                    style={{ 
                      background: heroGradient,
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent"
                    }}
                  >
                    <Activity className="w-6 h-6" />
                    Recent Activity
                  </h2>
                  
                  {/* Filter Tabs */}
                  <div className="flex gap-1 bg-black/30 backdrop-blur-sm rounded-lg p-1">
                    {[
                      { id: 'all', label: 'All', icon: BarChart3 },
                      { id: 'event', label: 'Events', icon: Calendar },
                      { id: 'fundraising', label: 'Campaigns', icon: TrendingUp },
                      { id: 'opportunity', label: 'Jobs', icon: Briefcase },
                      { id: 'announcement', label: 'News', icon: Bell },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${
                          activeTab === tab.id
                            ? 'text-white'
                            : 'text-gray-300 hover:text-white hover:bg-white/10'
                        }`}
                        style={activeTab === tab.id ? { 
                          background: heroGradient,
                          backgroundSize: '200% 100%',
                          animation: 'gradient-x 3s ease infinite'
                        } : {}}
                      >
                        <tab.icon className="w-4 h-4" />
                        <span className="hidden sm:inline">{tab.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <AnimatePresence>
                    {filteredActivities.length > 0 ? (
                      filteredActivities.map((activity, index) => (
                        <motion.div
                          key={`${activity.type}-${activity.id}`}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ delay: index * 0.05 }}
                          whileHover={{ x: 5 }}
                          onClick={() => window.location.href = `/${activity.type}s`}
                          className="bg-black/10 backdrop-blur-sm rounded-xl p-4 border border-black/20 hover:border-white/20 transition-all duration-300 cursor-pointer group"
                        >
                          <div className="flex items-start gap-4">
                            <div 
                              className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                              style={{ background: getGradient(activity.type) }}
                            >
                              {getIcon(activity.type)}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span 
                                  className="font-medium truncate transition-colors"
                                  style={{ 
                                    background: getGradient(activity.type),
                                    WebkitBackgroundClip: "text",
                                    WebkitTextFillColor: "transparent"
                                  }}
                                >
                                  {activity.title || activity.subject || 'Untitled'}
                                </span>
                                <span 
                                  className="px-2 py-1 rounded-full text-xs font-medium text-white"
                                  style={{ background: getGradient(activity.type) }}
                                >
                                  {activity.category}
                                </span>
                              </div>
                              
                              <p className="text-gray-200 text-sm mb-2 line-clamp-2">
                                {activity.description || activity.body || activity.purpose || 'No description available'}
                              </p>
                              
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4 text-xs text-gray-300">
                                  <div className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {getTimeAgo(activity.createdAt || activity.date)}
                                  </div>
                                  
                                  {activity.location && (
                                    <div className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3" />
                                      <span className="truncate max-w-[100px]">{activity.location}</span>
                                    </div>
                                  )}
                                  
                                  {activity.company && (
                                    <div className="flex items-center gap-1">
                                      <Building className="w-3 h-3" />
                                      <span className="truncate max-w-[100px]">{activity.company}</span>
                                    </div>
                                  )}
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  {activity.views && (
                                    <div className="flex items-center gap-1 text-xs text-gray-400">
                                      <Eye className="w-3 h-3" />
                                      {activity.views}
                                    </div>
                                  )}
                                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors" />
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-12"
                      >
                        <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                        <p className="text-gray-300 mb-2">No {activeTab === 'all' ? '' : activeTab} activities found</p>
                        <p className="text-sm text-gray-400">Check back later for updates!</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>

            {/* Sidebar */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="space-y-6"
            >
              {/* Upcoming Events */}
              <div className="bg-black/20 backdrop-blur-md rounded-2xl shadow-2xl p-6 border border-black/20">
                <h3 
                  className="text-xl font-bold mb-4 flex items-center gap-2"
                  style={{ 
                    background: heroGradient,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent"
                  }}
                >
                  <Calendar className="w-5 h-5" />
                  Upcoming Events
                </h3>
                <div className="space-y-3">
                  {recentData.events.slice(0, 3).map((event) => (
                    <div 
                      key={event.id} 
                      onClick={() => window.location.href = `/events/${event.id}`}
                      className="bg-black/10 rounded-lg p-3 border border-black/20 hover:border-white/30 cursor-pointer transition-all group"
                    >
                      <div className="flex justify-between items-start">
                        <div 
                          className="font-medium text-sm mb-1 transition-colors"
                          style={{ 
                            background: getGradient('event'),
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent"
                          }}
                        >
                          {event.title}
                        </div>
                        <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors" />
                      </div>
                      <div className="text-gray-200 text-xs flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(event.date)}
                      </div>
                      {event.location && (
                        <div className="text-gray-200 text-xs flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3" />
                          {event.location}
                        </div>
                      )}
                    </div>
                  ))}
                  {recentData.events.length === 0 && (
                    <p className="text-gray-200 text-sm text-center py-2">No upcoming events</p>
                  )}
                  {recentData.events.length > 0 && (
                    <button 
                      onClick={() => window.location.href = '/events'}
                      className="w-full mt-2 p-2 text-sm rounded-lg transition-colors"
                      style={{ 
                        background: heroGradient,
                        color: 'white'
                      }}
                    >
                      View all events
                    </button>
                  )}
                </div>
              </div>

              {/* Active Fundraising */}
              <div className="bg-black/20 backdrop-blur-md rounded-2xl shadow-2xl p-6 border border-black/20">
                <h3 
                  className="text-xl font-bold mb-4 flex items-center gap-2"
                  style={{ 
                    background: heroGradient,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent"
                  }}
                >
                  <TrendingUp className="w-5 h-5" />
                  Active Campaigns
                </h3>
                <div className="space-y-3">
                  {recentData.fundraising.slice(0, 3).map((campaign) => {
                    const progress = campaign.goal ? Math.min(100, (campaign.raised / campaign.goal) * 100) : 0;
                    return (
                      <div 
                        key={campaign.id}
                        onClick={() => window.location.href = `/fundraising/${campaign.id}`}
                        className="bg-black/10 rounded-lg p-3 border border-black/20 hover:border-white/30 cursor-pointer transition-all group"
                      >
                        <div className="flex justify-between items-start">
                          <div 
                            className="font-medium text-sm mb-1 transition-colors"
                            style={{ 
                              background: getGradient('fundraising'),
                              WebkitBackgroundClip: "text",
                              WebkitTextFillColor: "transparent"
                            }}
                          >
                            {campaign.title}
                          </div>
                          <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors" />
                        </div>
                        <div className="text-gray-200 text-xs mb-2">
                          Goal: {formatCurrency(campaign.goal || 0)}
                        </div>
                        {campaign.raised !== undefined && (
                          <>
                            <div className="w-full bg-gray-700/50 rounded-full h-1.5 mb-1">
                              <div 
                                className="h-1.5 rounded-full transition-all duration-500"
                                style={{ 
                                  background: getGradient('fundraising'),
                                  width: `${progress}%` 
                                }}
                              />
                            </div>
                            <div className="flex justify-between text-xs">
                              <span 
                                style={{ 
                                  background: getGradient('fundraising'),
                                  WebkitBackgroundClip: "text",
                                  WebkitTextFillColor: "transparent"
                                }}
                              >
                                {formatCurrency(campaign.raised)} raised
                              </span>
                              <span className="text-gray-300">{progress.toFixed(0)}%</span>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                  {recentData.fundraising.length === 0 && (
                    <p className="text-gray-200 text-sm text-center py-2">No active campaigns</p>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-black/20 backdrop-blur-md rounded-2xl shadow-2xl p-6 border border-black/20">
                <h3 
                  className="text-xl font-bold mb-4"
                  style={{ 
                    background: heroGradient,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent"
                  }}
                >
                  Quick Actions
                </h3>
                <div className="space-y-2">
                  <button 
                    onClick={() => window.location.href = '/events'}
                    className="w-full text-left p-3 rounded-lg transition-all text-white text-sm flex items-center justify-between group hover:scale-[1.02]"
                    style={{ background: heroGradient }}
                  >
                    <span>View All Events</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button 
                    onClick={() => window.location.href = '/opportunities'}
                    className="w-full text-left p-3 rounded-lg transition-all text-white text-sm flex items-center justify-between group hover:scale-[1.02]"
                    style={{ background: heroGradient }}
                  >
                    <span>Explore Opportunities</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button
                    onClick={() => window.location.href = '/announcements'}
                    className="w-full text-left p-3 rounded-lg transition-all text-white text-sm flex items-center justify-between group hover:scale-[1.02]"
                    style={{ background: heroGradient }}
                  >
                    <span>Check Announcements</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button
                    onClick={() => window.location.href = '/chat'}
                    className="w-full text-left p-3 rounded-lg transition-all text-white text-sm flex items-center justify-between group hover:scale-[1.02]"
                    style={{ background: heroGradient }}
                  >
                    <span>Join Community Chat</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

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