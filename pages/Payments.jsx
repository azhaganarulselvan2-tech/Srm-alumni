import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Heart, 
  CreditCard, 
  User, 
  Mail, 
  Phone, 
  MapPin,
  Shield,
  CheckCircle,
  Gift,
  Repeat,
  Zap,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { db } from "../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import LiquidChrome from "./LiquidChrome";

export default function Payments() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [donationAmount, setDonationAmount] = useState("");
  const [customAmount, setCustomAmount] = useState("");
  const [donationType, setDonationType] = useState("one-time");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [donorInfo, setDonorInfo] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    anonymous: false
  });
  const [step, setStep] = useState(1); // 1: Amount, 2: Info, 3: Payment, 4: Confirmation
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isValidAmount, setIsValidAmount] = useState(true);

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

  // Predefined donation amounts
  const presetAmounts = [25, 50, 100, 250, 500, 1000];

  useEffect(() => {
    if (user) {
      setDonorInfo(prev => ({
        ...prev,
        name: user.displayName || "",
        email: user.email || ""
      }));
    }
  }, [user]);

  const handleAmountSelect = (amount) => {
    setDonationAmount(amount.toString());
    setCustomAmount("");
    setIsValidAmount(true);
  };

  const handleCustomAmountChange = (value) => {
    setCustomAmount(value);
    setDonationAmount("");
    const amount = parseFloat(value);
    setIsValidAmount(value === "" || (amount > 0 && amount <= 10000));
  };

  const handleDonorInfoChange = (field, value) => {
    setDonorInfo(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateStep1 = () => {
    const amount = customAmount || donationAmount;
    if (!amount || parseFloat(amount) <= 0) {
      setError("Please enter a valid donation amount");
      setIsValidAmount(false);
      return false;
    }
    if (parseFloat(amount) > 10000) {
      setError("Maximum donation amount is ₹10,000");
      setIsValidAmount(false);
      return false;
    }
    setError("");
    setIsValidAmount(true);
    return true;
  };

  const validateStep2 = () => {
    if (!donorInfo.anonymous) {
      if (!donorInfo.name.trim()) {
        setError("Please enter your name");
        return false;
      }
      if (!donorInfo.email.trim()) {
        setError("Please enter your email");
        return false;
      }
    }
    setError("");
    return true;
  };

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return;
    if (step === 2 && !validateStep2()) return;
    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
    setError("");
  };

  // Dummy payment processing function
  const processDonation = async () => {
    setLoading(true);
    setError("");

    try {
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simulate random success (90% success rate for demo)
      const isSuccess = Math.random() > 0.1;
      
      if (!isSuccess) {
        throw new Error("Payment processing failed. Please try again.");
      }

      // Save donation to Firestore (for demo purposes)
      const donationData = {
        amount: parseFloat(customAmount || donationAmount),
        type: donationType,
        paymentMethod,
        donorInfo: {
          ...donorInfo,
          userId: user?.uid || null
        },
        status: "completed",
        createdAt: serverTimestamp(),
        anonymous: donorInfo.anonymous,
        isDemo: true // Mark as demo donation
      };

      await addDoc(collection(db, "donations"), donationData);
      
      setStep(4); // Success step
    } catch (err) {
      setError(err.message || "Payment processing failed. Please try again.");
      console.error("Donation error:", err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setDonationAmount("");
    setCustomAmount("");
    setDonationType("one-time");
    setPaymentMethod("card");
    setDonorInfo({
      name: "",
      email: "",
      phone: "",
      address: "",
      anonymous: false
    });
    setStep(1);
    setError("");
    setIsValidAmount(true);
  };

  const getCurrentAmount = () => {
    return parseFloat(customAmount || donationAmount || 0);
  };

  // Demo card details for testing
  const demoCardDetails = {
    card: {
      number: "4242 4242 4242 4242",
      cvc: "123",
      expiry: "12/25",
      zip: "12345"
    },
    paypal: {
      email: "demo@example.com",
      password: "demo123"
    }
  };

  return (
    <div className="min-h-screen relative bg-transparent">
      {/* LiquidChrome Background */}
      <LiquidChrome/>

      {/* Content Container */}
      <div className="relative z-10 min-h-screen bg-transparent">
        <div className="max-w-4xl mx-auto px-4 py-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="inline-flex items-center gap-3 mb-4">
              <Heart className="w-12 h-12 text-red-400 drop-shadow-lg" />
              <h1 
                className="text-5xl font-bold drop-shadow-2xl"
                style={gradientTextStyle}
              >
                Support Our Cause
              </h1>
            </div>
            <p className="text-gray-200 text-lg max-w-2xl mx-auto backdrop-blur-sm bg-black/10 rounded-xl p-4">
              Your generous donation helps us continue our mission and make a difference in our community.
            </p>
          </motion.div>

          {/* Progress Steps */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-black/10 backdrop-blur-md rounded-2xl shadow-2xl p-6 mb-8 border border-black/20"
          >
            <div className="relative mb-6">
              <div className="absolute top-5 left-0 right-0 h-1 bg-gray-400 rounded-full">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: heroGradient }}
                  initial={{ width: "0%" }}
                  animate={{ width: `${(step / 4) * 100}%` }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                />
              </div>
              <div className="flex justify-between items-center">
                {[1, 2, 3, 4].map((stepNumber) => (
                  <div key={stepNumber} className="flex items-center">
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      className={`flex items-center justify-center w-10 h-10 rounded-full border-2 z-10 ${
                        step >= stepNumber 
                          ? 'text-white' 
                          : 'border-gray-400 text-gray-400'
                      } transition-all duration-300`}
                      style={step >= stepNumber ? { background: heroGradient, border: 'none' } : {}}
                    >
                      {step > stepNumber ? (
                        <CheckCircle className="w-6 h-6" />
                      ) : (
                        stepNumber
                      )}
                    </motion.div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4 text-center text-sm text-gray-200">
              <div>Amount</div>
              <div>Your Info</div>
              <div>Payment</div>
              <div>Confirmation</div>
            </div>
          </motion.div>

          {/* Donation Form */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Form */}
            <motion.div
              className="lg:col-span-2"
              whileHover={{ scale: 1.01 }}
              transition={{ duration: 0.2 }}
            >
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-black/10 backdrop-blur-md rounded-2xl shadow-2xl p-6 border border-black/20"
              >
                {/* Step 1: Donation Amount */}
                {step === 1 && (
                  <div className="space-y-6">
                    <h2 
                      className="text-2xl font-bold mb-4"
                      style={gradientTextStyle}
                    >
                      Select Donation Amount
                    </h2>
                    
                    {/* Donation Type */}
                    <div className="space-y-3">
                      <label className="text-gray-200 font-medium">Donation Type</label>
                      <div className="grid grid-cols-2 gap-3">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setDonationType("one-time")}
                          className={`relative p-4 rounded-xl border-2 transition-all duration-300 ${
                            donationType === "one-time" 
                              ? "bg-black/20 border-black/30" 
                              : "border-black/20 hover:border-black/40"
                          }`}
                        >
                          <Zap className="w-6 h-6 mx-auto mb-2" 
                            style={{ 
                              background: heroGradient,
                              WebkitBackgroundClip: "text",
                              WebkitTextFillColor: "transparent"
                            }}
                          />
                          <span 
                            className="font-medium"
                            style={gradientTextStyle}
                          >
                            One-Time
                          </span>
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setDonationType("monthly")}
                          className={`relative p-4 rounded-xl border-2 transition-all duration-300 ${
                            donationType === "monthly" 
                              ? "bg-black/20 border-black/30" 
                              : "border-black/20 hover:border-black/40"
                          }`}
                        >
                          <Repeat className="w-6 h-6 mx-auto mb-2" 
                            style={{ 
                              background: heroGradient,
                              WebkitBackgroundClip: "text",
                              WebkitTextFillColor: "transparent"
                            }}
                          />
                          <span 
                            className="font-medium"
                            style={gradientTextStyle}
                          >
                            Monthly
                          </span>
                        </motion.button>
                      </div>
                    </div>

                    {/* Preset Amounts */}
                    <div className="space-y-3">
                      <label className="text-gray-200 font-medium">Select Amount</label>
                      <div className="grid grid-cols-3 gap-3">
                        {presetAmounts.map((amount) => (
                          <motion.button
                            key={amount}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleAmountSelect(amount)}
                            className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                              donationAmount === amount.toString() 
                                ? "bg-black/20 border-black/30" 
                                : "border-black/20 hover:border-black/40"
                            }`}
                          >
                            <span 
                              className="font-bold text-lg"
                              style={gradientTextStyle}
                            >
                              ₹{amount}
                            </span>
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    {/* Custom Amount */}
                    <div className="space-y-3">
                      <label className="text-gray-200 font-medium">Or Enter Custom Amount</label>
                      <div className="relative">
                        <input
                          type="number"
                          placeholder="Enter amount"
                          value={customAmount}
                          onChange={(e) => handleCustomAmountChange(e.target.value)}
                          className={`w-full px-4 py-3 border rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300 ${
                            isValidAmount ? 'border-black/30' : 'border-red-500'
                          }`}
                          style={{ 
                            borderColor: `rgba(${theme?.primaryColor || '59, 130, 246'}, 0.3)`,
                            focusRingColor: theme?.primaryColor || '#3B82F6'
                          }}
                          min="1"
                          max="10000"
                          step="0.01"
                        />
                      </div>
                    </div>

                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="p-3 bg-red-500/20 text-red-200 rounded-lg backdrop-blur-sm"
                        >
                          {error}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Step 2: Donor Information */}
                {step === 2 && (
                  <div className="space-y-6">
                    <h2 
                      className="text-2xl font-bold mb-4"
                      style={gradientTextStyle}
                    >
                      Your Information
                    </h2>
                    
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id="anonymous"
                          checked={donorInfo.anonymous}
                          onChange={(e) => handleDonorInfoChange("anonymous", e.target.checked)}
                          className="w-5 h-5 rounded border-black/30 bg-black/20"
                        />
                        <label htmlFor="anonymous" className="text-gray-200">
                          Make this donation anonymous
                        </label>
                      </div>

                      {!donorInfo.anonymous && (
                        <>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="relative">
                              <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                              <input
                                type="text"
                                placeholder="Full Name"
                                value={donorInfo.name}
                                onChange={(e) => handleDonorInfoChange("name", e.target.value)}
                                className="w-full pl-12 pr-4 py-3 border border-black/30 rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                                style={{ 
                                  borderColor: `rgba(${theme?.primaryColor || '59, 130, 246'}, 0.3)`,
                                  focusRingColor: theme?.primaryColor || '#3B82F6'
                                }}
                              />
                            </div>
                            <div className="relative">
                              <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                              <input
                                type="email"
                                placeholder="Email Address"
                                value={donorInfo.email}
                                onChange={(e) => handleDonorInfoChange("email", e.target.value)}
                                className="w-full pl-12 pr-4 py-3 border border-black/30 rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                                style={{ 
                                  borderColor: `rgba(${theme?.primaryColor || '59, 130, 246'}, 0.3)`,
                                  focusRingColor: theme?.primaryColor || '#3B82F6'
                                }}
                              />
                            </div>
                          </div>

                          <div className="relative">
                            <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                            <input
                              type="tel"
                              placeholder="Phone Number (Optional)"
                              value={donorInfo.phone}
                              onChange={(e) => handleDonorInfoChange("phone", e.target.value)}
                              className="w-full pl-12 pr-4 py-3 border border-black/30 rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                              style={{ 
                                borderColor: `rgba(${theme?.primaryColor || '59, 130, 246'}, 0.3)`,
                                focusRingColor: theme?.primaryColor || '#3B82F6'
                              }}
                            />
                          </div>

                          <div className="relative">
                            <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" />
                            <input
                              type="text"
                              placeholder="Address (Optional)"
                              value={donorInfo.address}
                              onChange={(e) => handleDonorInfoChange("address", e.target.value)}
                              className="w-full pl-12 pr-4 py-3 border border-black/30 rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                              style={{ 
                                borderColor: `rgba(${theme?.primaryColor || '59, 130, 246'}, 0.3)`,
                                focusRingColor: theme?.primaryColor || '#3B82F6'
                              }}
                            />
                          </div>
                        </>
                      )}
                    </div>

                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="p-3 bg-red-500/20 text-red-200 rounded-lg backdrop-blur-sm"
                        >
                          {error}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Step 3: Payment Method */}
                {step === 3 && (
                  <div className="space-y-6">
                    <h2 
                      className="text-2xl font-bold mb-4"
                      style={gradientTextStyle}
                    >
                      Payment Method (Demo)
                    </h2>
                    
                    {/* Demo Instructions */}
                    <div className="bg-blue-500/20 border border-blue-400/50 rounded-xl p-4 mb-4">
                      <p className="text-blue-200 text-sm">
                        <strong>Demo Instructions:</strong> This is a simulated payment. Use any test values. 
                        Click "Complete Donation" to simulate payment processing.
                      </p>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setPaymentMethod("card")}
                          className={`relative p-4 rounded-xl border-2 transition-all duration-300 ${
                            paymentMethod === "card" 
                              ? "bg-black/20 border-black/30" 
                              : "border-black/20 hover:border-black/40"
                          }`}
                        >
                          <CreditCard 
                            className="w-8 h-8 mx-auto mb-2" 
                            style={gradientTextStyle}
                          />
                          <span 
                            className="font-medium"
                            style={gradientTextStyle}
                          >
                            Credit/Debit Card
                          </span>
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setPaymentMethod("paypal")}
                          className={`relative p-4 rounded-xl border-2 transition-all duration-300 ${
                            paymentMethod === "paypal" 
                              ? "bg-black/20 border-black/30" 
                              : "border-black/20 hover:border-black/40"
                          }`}
                        >
                          <CreditCard 
                            className="w-8 h-8 mx-auto mb-2" 
                            style={gradientTextStyle}
                          />
                          <span 
                            className="font-medium"
                            style={gradientTextStyle}
                          >
                            PayPal
                          </span>
                        </motion.button>
                      </div>

                      {/* Demo Payment Form */}
                      {paymentMethod === "card" && (
                        <div className="space-y-4">
                          <div className="bg-yellow-500/10 border border-yellow-400/30 rounded-lg p-3">
                            <p className="text-yellow-200 text-xs">
                              <strong>Test Card:</strong> {demoCardDetails.card.number} | CVC: {demoCardDetails.card.cvc} | Exp: {demoCardDetails.card.expiry}
                            </p>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <input
                              type="text"
                              placeholder="Card Number"
                              defaultValue={demoCardDetails.card.number}
                              className="w-full px-4 py-3 border border-black/30 rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                              style={{ 
                                borderColor: `rgba(${theme?.primaryColor || '59, 130, 246'}, 0.3)`,
                                focusRingColor: theme?.primaryColor || '#3B82F6'
                              }}
                            />
                            <input
                              type="text"
                              placeholder="CVC"
                              defaultValue={demoCardDetails.card.cvc}
                              className="w-full px-4 py-3 border border-black/30 rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                              style={{ 
                                borderColor: `rgba(${theme?.primaryColor || '59, 130, 246'}, 0.3)`,
                                focusRingColor: theme?.primaryColor || '#3B82F6'
                              }}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <input
                              type="text"
                              placeholder="MM/YY"
                              defaultValue={demoCardDetails.card.expiry}
                              className="w-full px-4 py-3 border border-black/30 rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                              style={{ 
                                borderColor: `rgba(${theme?.primaryColor || '59, 130, 246'}, 0.3)`,
                                focusRingColor: theme?.primaryColor || '#3B82F6'
                              }}
                            />
                            <input
                              type="text"
                              placeholder="ZIP Code"
                              defaultValue={demoCardDetails.card.zip}
                              className="w-full px-4 py-3 border border-black/30 rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                              style={{ 
                                borderColor: `rgba(${theme?.primaryColor || '59, 130, 246'}, 0.3)`,
                                focusRingColor: theme?.primaryColor || '#3B82F6'
                              }}
                            />
                          </div>
                        </div>
                      )}

                      {paymentMethod === "paypal" && (
                        <div className="space-y-4">
                          <div className="bg-yellow-500/10 border border-yellow-400/30 rounded-lg p-3">
                            <p className="text-yellow-200 text-xs">
                              <strong>Test PayPal:</strong> Use any email and password
                            </p>
                          </div>
                          <input
                            type="email"
                            placeholder="PayPal Email"
                            className="w-full px-4 py-3 border border-black/30 rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                            style={{ 
                              borderColor: `rgba(${theme?.primaryColor || '59, 130, 246'}, 0.3)`,
                              focusRingColor: theme?.primaryColor || '#3B82F6'
                            }}
                          />
                          <input
                            type="password"
                            placeholder="PayPal Password"
                            className="w-full px-4 py-3 border border-black/30 rounded-xl focus:ring-2 bg-black/20 backdrop-blur-sm text-white placeholder-gray-300 transition-all duration-300"
                            style={{ 
                              borderColor: `rgba(${theme?.primaryColor || '59, 130, 246'}, 0.3)`,
                              focusRingColor: theme?.primaryColor || '#3B82F6'
                            }}
                          />
                        </div>
                      )}

                      <div className="flex items-center gap-3 p-3 bg-green-500/20 rounded-lg">
                        <Shield className="w-5 h-5 text-green-400" />
                        <span className="text-green-200 text-sm">This is a demo - no real payment information is processed</span>
                      </div>
                    </div>

                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="p-3 bg-red-500/20 text-red-200 rounded-lg backdrop-blur-sm"
                        >
                          {error}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Step 4: Confirmation */}
                {step === 4 && (
                  <div className="text-center space-y-6">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    >
                      <CheckCircle 
                        className="w-20 h-20 mx-auto"
                        style={{ 
                          background: heroGradient,
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent"
                        }}
                      />
                    </motion.div>
                    <h2 
                      className="text-3xl font-bold"
                      style={gradientTextStyle}
                    >
                      Thank You!
                    </h2>
                    <p className="text-gray-200 text-lg">
                      Your demo donation of <span className="font-bold" style={gradientTextStyle}>₹{getCurrentAmount().toFixed(2)}</span> has been processed successfully.
                    </p>
                    <p className="text-gray-300 text-sm">
                      <strong>Note:</strong> This was a simulated transaction. No real payment was processed.
                    </p>
                    <div className="flex gap-4 justify-center">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={resetForm}
                        className="px-6 py-3 text-white rounded-xl hover:opacity-90 transition-colors backdrop-blur-sm"
                        style={{ background: heroGradient }}
                      >
                        Make Another Donation
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-6 py-3 border border-black/30 text-white rounded-xl hover:bg-black/10 transition-colors"
                      >
                        View Receipt
                      </motion.button>
                    </div>
                  </div>
                )}

                {/* Navigation Buttons */}
                {step < 4 && (
                  <div className="flex justify-between pt-6">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleBack}
                      className="px-6 py-3 border border-black/30 text-white rounded-xl hover:bg-black/10 transition-colors"
                    >
                      Back
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={step === 3 ? processDonation : handleNext}
                      disabled={loading}
                      className="px-6 py-3 text-white rounded-xl hover:opacity-90 transition-colors backdrop-blur-sm flex items-center gap-2"
                      style={{ background: heroGradient }}
                    >
                      {loading ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                        />
                      ) : step === 3 ? (
                        <>
                          <CreditCard className="w-4 h-4" />
                          Complete Donation
                        </>
                      ) : (
                        "Continue"
                      )}
                    </motion.button>
                  </div>
                )}
              </motion.div>
            </motion.div>

            {/* Donation Summary */}
            <motion.div
              className="lg:col-span-1"
              whileHover={{ scale: 1.01 }}
              transition={{ duration: 0.2 }}
            >
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-black/10 backdrop-blur-md rounded-2xl shadow-2xl p-6 border border-black/20 sticky top-6"
              >
                <h3 
                  className="text-xl font-bold mb-4"
                  style={gradientTextStyle}
                >
                  Donation Summary
                </h3>
                
                <div className="space-y-3">
                  <div className="flex justify-between text-gray-200">
                    <span>Amount:</span>
                    <span 
                      className="font-bold"
                      style={gradientTextStyle}
                    >
                      ₹{getCurrentAmount().toFixed(2)}
                    </span>
                  </div>
                  
                  <div className="flex justify-between text-gray-200">
                    <span>Type:</span>
                    <span className="capitalize" style={gradientTextStyle}>{donationType}</span>
                  </div>
                  
                  {donationType === "monthly" && (
                    <div className="flex justify-between text-gray-200">
                      <span>Monthly Total:</span>
                      <span 
                        className="font-bold"
                        style={gradientTextStyle}
                      >
                        ₹{getCurrentAmount().toFixed(2)}/month
                      </span>
                    </div>
                  )}
                  
                  <div className="border-t border-black/20 pt-3">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total:</span>
                      <span style={gradientTextStyle}>₹{getCurrentAmount().toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Demo Notice */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="mt-6 p-4 bg-blue-500/20 rounded-xl"
                >
                  <Shield className="w-6 h-6 text-blue-400 mb-2" />
                  <p className="text-blue-200 text-sm">
                    <strong>Demo Mode:</strong> No real money will be transferred.
                  </p>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}