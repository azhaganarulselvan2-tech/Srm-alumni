// src/App.jsx
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Register from "./pages/Register";
import Directory from "./pages/Directory";
import Events from "./pages/Events";
import Mentorship from "./pages/Mentorship";
import Fundraising from "./pages/Fundraising";
import Newsletter from "./pages/Newsletter";
import AuthPage from "./pages/Auth";
import Payments from "./pages/Payments";
import Announcements from "./pages/Announcement";
import Chatbot from "./pages/Chatbot.jsx";
import Setting from "./pages/Settings.jsx";
import { ThemeProvider } from "./context/ThemeContext";
import ForgotPassword from "./pages/sendPasswordResetEmail";
import Achievement from "./pages/Achievement";
import Chat from "./pages/Chat";
import EventDetails from "./pages/EventDetails";
import UserProfile from "./pages/UserProfile";
import Dashboard from "./pages/Dashboard";

export default function App() {
  return (
    <ThemeProvider>
      <Navbar />
      <main className="container py-6">
        <Routes>
          {/* Landing page → show AuthPage or Home */}
          <Route path="/" element={<AuthPage />} />  

          <Route path="/home" element={<Home />} />
          <Route path="/directory" element={<Directory />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/Dashboard" element={<Dashboard />} />
          <Route path="/mentorship" element={<Mentorship />} />
          <Route path="/fundraising" element={<Fundraising />} />
          <Route path="/achievement" element={<Achievement />} />
          <Route path="/newsletter" element={<Newsletter />} />
          <Route path="/register" element={<Register />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/chatbot" element={<Chatbot />} />
          <Route path="/sendPasswordResetEmail" element={<ForgotPassword />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/setting" element={<Setting />} />
          {/* ✅ Correct UserProfile route */}
          <Route path="/userprofile" element={<UserProfile />} />  
        </Routes>
      </main>

    </ThemeProvider>
  );
}
