import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const sampleChartData = [
  { month: 'Jan', matches: 400, savings: 2400 },
  { month: 'Feb', matches: 300, savings: 2210 },
  { month: 'Mar', matches: 200, savings: 2290 },
  { month: 'Apr', matches: 278, savings: 2000 },
  { month: 'May', matches: 189, savings: 2181 },
];

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSearches: 1234,
    totalSavings: 45678,
    averageMatch: 78,
    activeUsers: 523
  });

  useEffect(() => {
    // Simulate loading
    setTimeout(() => setIsLoading(false), 1000);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation */}
      <nav className="backdrop-blur-md bg-black/30 border-b border-purple-500/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <motion.h1 
            className="text-3xl font-bold gradient-text cursor-pointer"
            whileHover={{ scale: 1.05 }}
          >
            ProductMatch
          </motion.h1>
          <div className="flex gap-4">
            <button className="px-6 py-2 text-purple-400 hover:text-purple-300 transition font-semibold">Login</button>
            <motion.button 
              className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-600 hover:opacity-90 rounded-lg text-white font-semibold"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Sign Up
            </motion.button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-6xl font-bold text-white mb-6">Smart Product Matching</h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Find the cheapest products across Amazon & Flipkart in real-time with AI-powered matching
          </p>
          <motion.button
            className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-600 hover:opacity-90 rounded-lg text-white font-bold text-lg"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Get Started Free
          </motion.button>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          className="grid md:grid-cols-4 gap-6 mb-16"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {[
            { label: 'Total Searches', value: '1.2K', icon: '🔍' },
            { label: 'Money Saved', value: '₹45.6K', icon: '💰' },
            { label: 'Avg Match %', value: '78%', icon: '⚡' },
            { label: 'Active Users', value: '523', icon: '👥' }
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              className="glass-effect p-6 glow-effect"
              variants={itemVariants}
              whileHover={{ y: -5 }}
            >
              <div className="text-4xl mb-3">{stat.icon}</div>
              <p className="text-gray-400 text-sm mb-2">{stat.label}</p>
              <p className="text-3xl font-bold gradient-text">{stat.value}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Charts */}
        <motion.div
          className="grid md:grid-cols-2 gap-6 mb-16"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div className="glass-effect p-6" variants={itemVariants}>
            <h3 className="text-xl font-bold text-white mb-4">Matches & Savings Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={sampleChartData}>
                <CartesianGrid stroke="rgba(168, 85, 247, 0.1)" />
                <XAxis stroke="rgba(148, 163, 184, 0.5)" />
                <YAxis stroke="rgba(148, 163, 184, 0.5)" />
                <Tooltip contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(168, 85, 247, 0.5)' }} />
                <Legend />
                <Line type="monotone" dataKey="matches" stroke="#a78bfa" />
                <Line type="monotone" dataKey="savings" stroke="#ec4899" />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div className="glass-effect p-6" variants={itemVariants}>
            <h3 className="text-xl font-bold text-white mb-4">Platform Comparison</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[
                { platform: 'Amazon', matches: 120 },
                { platform: 'Flipkart', matches: 95 }
              ]}>
                <CartesianGrid stroke="rgba(168, 85, 247, 0.1)" />
                <XAxis stroke="rgba(148, 163, 184, 0.5)" />
                <YAxis stroke="rgba(148, 163, 184, 0.5)" />
                <Tooltip contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(168, 85, 247, 0.5)' }} />
                <Bar dataKey="matches" fill="#a78bfa" />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </motion.div>

        {/* Features */}
        <motion.div
          className="grid md:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {[
            { title: '🔍 Auto Detection', desc: 'Automatically detect products from Amazon & Flipkart' },
            { title: '⚡ Real-Time Matching', desc: 'AI-powered product matching with confidence scores' },
            { title: '💰 Price Comparison', desc: 'Find cheaper alternatives and save money instantly' },
            { title: '📊 Live Dashboard', desc: 'Real-time analytics and price trends' },
            { title: '🔔 Smart Alerts', desc: 'Get notified about price drops automatically' },
            { title: '📱 Chrome Extension', desc: 'One-click comparison directly on product pages' }
          ].map((feature, idx) => (
            <motion.div
              key={idx}
              className="glass-effect p-6 glow-effect"
              variants={itemVariants}
              whileHover={{ y: -5 }}
            >
              <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
              <p className="text-gray-400">{feature.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-purple-500/20 mt-20 py-10 text-center text-gray-400">
        <p>&copy; 2024 ProductMatch. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
