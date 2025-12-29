import { motion } from "framer-motion";
import LiquidChrome from "./LiquidChrome";
import { useTheme } from "../context/ThemeContext";

export default function Home() {
  const { theme } = useTheme();
  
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

  return (
    <div className="min-h-screen relative bg-transparent">
      {/* LiquidChrome Background */}
      <LiquidChrome/>

      {/* Content */}
      <div className="relative z-10 ">
        {/* Hero Section */}
        <section className="text-center py-16 px-6 ">
          <motion.h1
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-5xl font-extrabold drop-shadow-2xl"
            style={gradientTextStyle}
          >
            Welcome to <span style={gradientTextStyle}>AlumniConnect</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="mt-4 text-lg text-gray-200 max-w-3xl mx-auto drop-shadow-md"
          >
            A modern platform built to strengthen the bond between graduates, students, 
            and institutions. Stay connected, network, and support the next generation 
            with ease.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.6 }}
            className="mt-6"
          >
            <a
              href="/directory"
              className="backdrop-blur-md text-white px-6 py-3 rounded-lg shadow-lg hover:opacity-90 transition duration-300"
              style={{ background: heroGradient }}
            >
              Get Started
            </a>
          </motion.div>
        </section>

        {/* Features Section */}
        <section className="max-w-6xl mx-auto px-6 py-12 bg-black/10 rounded-2xl border border-black/20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
            style={heroGradient/10}
          >
            <h2 
              className="text-3xl font-bold mb-4 drop-shadow-md"
              style={gradientTextStyle}
            >
              Why Choose AlumniConnect?
            </h2>
            <p className="text-gray-200 max-w-2xl mx-auto">
              Discover the features that make us the preferred platform for alumni communities
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: "Seamless Networking",
                description: "Connect with fellow alumni, mentors, and industry professionals effortlessly.",
                icon: "👥"
              },
              {
                title: "Career Opportunities",
                description: "Find job postings, internships, and career guidance from experienced alumni.",
                icon: "💼"
              },
              {
                title: "Event Management",
                description: "Stay updated with alumni events, reunions, and networking sessions.",
                icon: "📅"
              },
              {
                title: "Mentorship Programs",
                description: "Give back by mentoring current students and recent graduates.",
                icon: "🎯"
              },
              {
                title: "Knowledge Sharing",
                description: "Share experiences, insights, and industry knowledge with the community.",
                icon: "📚"
              },
              {
                title: "Fundraising Support",
                description: "Contribute to student scholarships and institutional development.",
                icon: "💰"
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                whileHover={{ y: -10, scale: 1.02 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="backdrop-blur-md bg-black/10 border border-black/20 rounded-2xl shadow-xl p-6 hover:shadow-2xl transition-all duration-300"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 
                  className="text-xl font-semibold mb-3"
                  style={gradientTextStyle}
                >
                  {feature.title}
                </h3>
                <p className="text-gray-200 text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Stats Section */}
        <section className="max-w-6xl mx-auto px-6 py-12">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="backdrop-blur-md bg-black/10 border border-black/20 rounded-2xl shadow-2xl p-8"
          >
            <h2 
              className="text-2xl font-bold text-center mb-8"
              style={gradientTextStyle}
            >
              Why AlumniConnect?
            </h2>
            <p className="text-gray-200 leading-relaxed text-center">
              AlumniConnect provides a vibrant space for networking, mentorship, 
              and collaboration, making it easier for alumni to stay engaged with 
              their alma mater while empowering students with valuable insights. 
              From career opportunities and knowledge sharing to event updates and 
              community building, AlumniConnect ensures that meaningful connections 
              last well beyond graduation.
            </p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10">
              {[
                { number: "1000+", label: "Active Alumni" },
                { number: "500+", label: "Job Postings" },
                { number: "200+", label: "Events Hosted" },
                { number: "50+", label: "Mentorships" }
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="text-center"
                >
                  <div 
                    className="text-3xl font-bold mb-2"
                    style={gradientTextStyle}
                  >
                    {stat.number}
                  </div>
                  <div className="text-gray-300 text-sm">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* CTA Section */}
        <section className="max-w-4xl mx-auto px-6 py-12 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="backdrop-blur-md bg-black/10 border border-black/20 rounded-2xl shadow-2xl p-10"
          >
            <h2 
              className="text-2xl font-bold mb-4"
              style={gradientTextStyle}
            >
              Ready to Join Our Community?
            </h2>
            <p className="text-gray-200 mb-8 max-w-2xl mx-auto">
              Join thousands of alumni who are already connecting, sharing, and growing together.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.a
                href="/register"
                className="backdrop-blur-md text-white px-8 py-3 rounded-lg shadow-lg hover:opacity-90 transition duration-300"
                style={{ background: heroGradient }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Sign Up Now
              </motion.a>
              <motion.a
                href="/about"
                className="backdrop-blur-md bg-black/20 border border-black/30 text-white px-8 py-3 rounded-lg shadow-lg hover:bg-black/30 transition duration-300"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Learn More
              </motion.a>
            </div>
          </motion.div>
        </section>
      </div>
    </div>
  );
}