// Achievement.jsx
import { motion } from "framer-motion";
import { Card } from "../components/ui/card";
import LiquidChrome from "./LiquidChrome";
import { useTheme } from "../context/ThemeContext";

const Achievement = () => {
  const { theme } = useTheme();
  
  // Generate gradient based on theme colors (darker versions)
  const heroGradient = `linear-gradient(135deg, ${theme.primaryColor} 0%, ${theme.secondaryColor} 100%)`;
  const heroGradientDarker = `linear-gradient(135deg, ${adjustColor(theme.primaryColor, -30)} 0%, ${adjustColor(theme.secondaryColor, -30)} 100%)`;
  const titleGradient = `linear-gradient(135deg, ${adjustColor(theme.primaryColor, -20)} 20%, ${adjustColor(theme.textAccent, -20)} 80%)`;
  const cardGradient = `linear-gradient(135deg, ${adjustColor(theme.primaryColor, -40)}20 0%, ${adjustColor(theme.secondaryColor, -40)}20 100%)`;
  
  // Helper function to darken colors
  function adjustColor(color, amount) {
    const hex = color.replace('#', '');
    const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 5), 16) + amount));
    const g = Math.max(0, Math.min(255, parseInt(hex.substr(5, 6), 16) + amount));
    const b = Math.max(0, Math.min(255, parseInt(hex.substr(6, 12), 16) + amount));
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  const alumniAchievements = [
    {
      name: "Rahul Sharma",
      achievement: "Contributed to large-scale cloud solutions at Amazon",
      src: "src/assets/amazon.png",
      quote: "My education here prepared me for the challenges of working at a top tech company.",
      year: "2018",
    },
    {
      name: "Priya Verma",
      achievement: "Pursuing MS in AI at Stanford University",
      src: "src/assets/tcs.jpeg",
      quote: "The research opportunities I got were invaluable for my academic journey.",
      year: "2019",
    },
    {
      name: "Arjun Nair",
      achievement: "Founded a Robotics Startup (AI Innovators Pvt Ltd.)",
      src: "src/assets/oracle.png",
      quote: "The entrepreneurial ecosystem here helped me turn my ideas into reality.",
      year: "2017",
    },
    {
      name: "Sneha Patel",
      achievement: "Awarded 'Best Innovator 2024' at TCS",
      src: "src/assets/tcs.jpeg",
      quote: "The industry connections I made during my studies were crucial for my career.",
      year: "2020",
    },
  ];

  const companies = [
    { name: "TCS", src: "src/assets/tcs.jpeg" },
    { name: "Amazon", src: "src/assets/amazon.png" },
    { name: "Autodesk", src: "src/assets/autodesk.png" },
    { name: "Oracle", src: "src/assets/oracle.png" },
    { name: "State Street Corporation", src: "src/assets/state street.png" },
    { name: "Larsen & Toubro", src: "src/assets/L&T.png" },
  ];

  const testimonials = [
    {
      name: "Vikram Mehta",
      role: "Class of 2016, Senior Engineer at Google",
      quote: "The alumni network has been instrumental in my career growth. The connections I made here opened doors I never imagined possible.",
    },
    {
      name: "Ananya Reddy",
      role: "Class of 2019, Data Scientist at Microsoft",
      quote: "The practical exposure and industry collaborations during my studies gave me a competitive edge in the job market.",
    },
    {
      name: "Rajiv Kapoor",
      role: "Class of 2015, Founder of TechVentures",
      quote: "The mentorship and resources available to students are exceptional. They truly prepare you for real-world challenges.",
    },
  ];

  const stats = [
    { number: "5000+", label: "Alumni Network" },
    { number: "200+", label: "Company Partners" },
    { number: "95%", label: "Placement Rate" },
    { number: "50+", label: "Countries" },
  ];

  return (
    <div className="min-h-screen relative bg-transparent">
      {/* LiquidChrome Background */}
      <LiquidChrome/>

      {/* Content Container */}
      <motion.section
        className="relative z-10 min-h-screen bg-transparent py-16 px-4 md:px-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <motion.div
            className="text-center mb-16"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <h1 
              className="text-4xl md:text-5xl font-bold mb-4 drop-shadow-2xl"
              style={{ color: theme.textColor }}
            >
              Celebrating{" "}
              <span 
                style={{ 
                  background: heroGradient,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  color: "transparent",
                  display: "inline-block"
                }}
                className="animate-gradient-x"
              >
                Alumni Success
              </span>
            </h1>
            <p 
              className="text-lg max-w-3xl mx-auto backdrop-blur-sm rounded-xl p-4"
              style={{ 
                color: theme.textSecondary,
                backgroundColor: `${theme.cardBg}`,
                borderColor: theme.borderColor
              }}
            >
              Discover the remarkable achievements of our alumni who are making a difference across the globe
            </p>
          </motion.div>

          {/* Stats Section */}
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
          >
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                className="backdrop-blur-md rounded-xl p-6 shadow-2xl text-center border"
                style={{ 
                  background: `${theme.cardBg}`,
                  borderColor: theme.borderColor
                }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                whileHover={{ 
                  y: -5,
                  boxShadow: `0 10px 25px -5px ${theme.primaryColor}40`
                }}
              >
                <div 
                  className="text-3xl font-bold mb-2"
                  style={{ 
                    background: heroGradientDarker,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    color: "transparent"
                  }}
                >
                  {stat.number}
                </div>
                <div style={{ color: theme.textSecondary }}>{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>

          {/* Alumni Achievements */}
          <motion.div
            className="mb-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            <motion.div
              className="text-center mb-12"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6 }}
            >
              <h2 
                className="text-3xl md:text-4xl font-bold mb-4 drop-shadow-md"
                style={{ color: theme.textColor }}
              >
                Notable{" "}
                <span 
                  style={{ 
                    background: titleGradient,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    color: "transparent",
                    display: "inline-block"
                  }}
                >
                  Alumni Achievements
                </span>
              </h2>
              <div 
                className="w-24 h-1 mx-auto"
                style={{ background: heroGradientDarker }}
              ></div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {alumniAchievements.map((alum, index) => (
                <motion.div
                  key={alum.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  whileHover={{ 
                    y: -10,
                    boxShadow: `0 20px 40px -15px ${theme.primaryColor}30`
                  }}
                  className="h-full"
                >
                  <Card 
                    className="p-6 h-full shadow-lg rounded-2xl hover:shadow-2xl transition-all duration-300 flex flex-col"
                    style={{ 
                      background: `${theme.cardBg}`,
                      borderColor: theme.borderColor
                    }}
                  >
                    <div className="flex flex-col items-center mb-4">
                      <div 
                        className="w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-md"
                        style={{ background: heroGradientDarker }}
                      >
                        <img
                          src={alum.src}
                          alt={alum.name}
                          className="h-10 w-10 object-contain"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "src/assets/fallback.png";
                          }}
                        />
                      </div>
                      <h3 
                        className="text-xl font-bold"
                        style={{ color: theme.textColor }}
                      >
                        {alum.name}
                      </h3>
                      <div 
                        className="text-sm font-medium"
                        style={{ 
                          color: theme.primaryColor,
                          textShadow: `0 0 10px ${theme.primaryColor}40`
                        }}
                      >
                        Class of {alum.year}
                      </div>
                    </div>
                    <p 
                      className="mb-4 flex-grow"
                      style={{ color: theme.textSecondary }}
                    >
                      {alum.achievement}
                    </p>
                    <div 
                      className="mt-auto pt-4"
                      style={{ borderTop: `1px solid ${theme.borderColor}` }}
                    >
                      <p 
                        className="text-sm italic"
                        style={{ color: theme.textSecondary }}
                      >
                        "{alum.quote}"
                      </p>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Alumni Placements */}
          <motion.div
            className="mb-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
          >
            <motion.div
              className="text-center mb-12"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6 }}
            >
              <h2 
                className="text-3xl md:text-4xl font-bold mb-4 drop-shadow-md"
                style={{ color: theme.textColor }}
              >
                Our Alumni Are{" "}
                <span 
                  style={{ 
                    background: `linear-gradient(135deg, ${adjustColor(theme.primaryColor, -20)} 20%, ${adjustColor(theme.textAccent, -20)} 50%, ${adjustColor(theme.secondaryColor, -20)} 80%)`,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    color: "transparent",
                    display: "inline-block"
                  }}
                >
                  Placed At
                </span>
              </h2>
              <div 
                className="w-24 h-1 mx-auto"
                style={{ background: heroGradientDarker }}
              ></div>
            </motion.div>

            <div 
              className="backdrop-blur-md rounded-2xl shadow-2xl p-8 border"
              style={{ 
                background: `${theme.cardBg}`,
                borderColor: theme.borderColor
              }}
            >
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-6 gap-8">
                {companies.map((company, index) => (
                  <motion.div
                    key={company.name}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1, duration: 0.5 }}
                    whileHover={{ 
                      scale: 1.1,
                      rotate: 2
                    }}
                    className="flex items-center justify-center h-24"
                  >
                    <div className="relative group">
                      <img
                        src={company.src}
                        alt={company.name}
                        className="max-h-16 max-w-full object-contain transition-all duration-300 grayscale group-hover:grayscale-0"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "src/assets/amazon.png";
                        }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center rounded-lg transition-all duration-300 group-hover:bg-black/20">
                        <span 
                          className="font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                          style={{ 
                            color: theme.textColor,
                            textShadow: `0 0 10px ${theme.bgColor}`
                          }}
                        >
                          {company.name}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Testimonials Section */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            <motion.div
              className="text-center mb-12"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6 }}
            >
              <h2 
                className="text-3xl md:text-4xl font-bold mb-4 drop-shadow-md"
                style={{ color: theme.textColor }}
              >
                Alumni{" "}
                <span 
                  style={{ 
                    background: `linear-gradient(135deg, ${adjustColor(theme.primaryColor, -20)} 0%, ${adjustColor(theme.textAccent, -20)} 50%, ${adjustColor(theme.secondaryColor, -20)} 100%)`,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    color: "transparent",
                    display: "inline-block"
                  }}
                >
                  Testimonials
                </span>
              </h2>
              <div 
                className="w-24 h-1 mx-auto"
                style={{ background: heroGradientDarker }}
              ></div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  whileHover={{ 
                    y: -10,
                    boxShadow: `0 20px 40px -15px ${theme.primaryColor}30`
                  }}
                >
                  <Card 
                    className="p-6 h-full shadow-lg rounded-2xl hover:shadow-2xl transition-all duration-300"
                    style={{ 
                      background: `${theme.cardBg}`,
                      borderColor: theme.borderColor
                    }}
                  >
                    <div className="flex items-center mb-4">
                      <div 
                        className="w-12 h-12 rounded-full flex items-center justify-center mr-4 shadow-md"
                        style={{ background: heroGradientDarker }}
                      >
                        <span 
                          className="font-bold"
                          style={{ color: "#ffffff" }}
                        >
                          {testimonial.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div>
                        <h3 
                          className="font-bold"
                          style={{ color: theme.textColor }}
                        >
                          {testimonial.name}
                        </h3>
                        <p 
                          className="text-sm"
                          style={{ color: theme.textSecondary }}
                        >
                          {testimonial.role}
                        </p>
                      </div>
                    </div>
                    <p 
                      className="italic"
                      style={{ color: theme.textSecondary }}
                    >
                      "{testimonial.quote}"
                    </p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Call to Action */}
          <motion.div
            className="mt-20 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
          >
            <div 
              className="backdrop-blur-md rounded-xl p-6 shadow-2xl text-center border"
              style={{ 
                background: `${theme.cardBg}`,
                borderColor: theme.borderColor
              }}
            >
              <h2 
                className="text-2xl md:text-3xl font-bold mb-4"
                style={{ color: theme.textColor }}
              >
                Join Our Alumni Network
              </h2>
              <p 
                className="max-w-2xl mx-auto mb-8"
                style={{ color: theme.textSecondary }}
              >
                Connect with fellow alumni, mentor current students, and help shape the future of our institution.
              </p>
              <motion.button
                whileHover={{ 
                  scale: 1.05,
                  boxShadow: `0 10px 25px -5px ${theme.primaryColor}40`
                }}
                whileTap={{ scale: 0.95 }}
                className="font-bold py-3 px-8 rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
                style={{ 
                  background: heroGradientDarker,
                  color: "#ffffff"
                }}
              >
                Get Involved
              </motion.button>
            </div>
          </motion.div>
        </div>
      </motion.section>
    </div>
  );
};

export default Achievement;