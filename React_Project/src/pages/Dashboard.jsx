import { useState, useEffect, useRef } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { formatDistanceToNow, startOfWeek, endOfWeek, subWeeks, format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";

import {
  FaUsers,
  FaTasks,
  FaCheckCircle,
  FaClock,
  FaAngleDown,
  FaRegFileAlt
} from "react-icons/fa";

function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    totalClients: 0,
    completedTasks: 0,
    totalTasks: 0,
    pendingTasks: 0,
    chartData: [],
    recentActivity: []
  });

  const [dateRange, setDateRange] = useState("this_week");
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:5000/dashboard/stats?range=${dateRange}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        });
        setDashboardData(res.data);
      } catch (error) {
        toast.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardStats();
  }, [dateRange]);

  const getWeekLabel = () => {
    let start = startOfWeek(new Date(), { weekStartsOn: 1 });
    let end = endOfWeek(new Date(), { weekStartsOn: 1 });
    
    if (dateRange === "last_week") {
      start = subWeeks(start, 1);
      end = subWeeks(end, 1);
    }
    
    return `${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')}`;
  };

  const stats = [
    {
      title: "Total Clients",
      value: dashboardData.totalClients,
      icon: <FaUsers />,
      iconColor: "text-[#8b5cf6]",
      iconBg: "bg-[#f3e8ff]",
      trend: "+ 12% from last week",
      trendColor: "text-emerald-500"
    },
    {
      title: "Total Tasks",
      value: dashboardData.totalTasks,
      icon: <FaTasks />,
      iconColor: "text-[#8b5cf6]",
      iconBg: "bg-[#f3e8ff]",
      trend: "+ 8% from last week",
      trendColor: "text-emerald-500"
    },
    {
      title: "Completed Tasks",
      value: dashboardData.completedTasks,
      icon: <FaCheckCircle />,
      iconColor: "text-emerald-500",
      iconBg: "bg-emerald-50",
      trend: "+ 18% from last week",
      trendColor: "text-emerald-500"
    },
    {
      title: "Pending Tasks",
      value: dashboardData.pendingTasks,
      icon: <FaClock />,
      iconColor: "text-amber-500",
      iconBg: "bg-amber-50",
      trend: "- 5% from last week",
      trendColor: "text-red-500"
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 border-4 border-[#8b5cf6] border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-500 font-medium text-sm">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="pb-10"
    >
      <div className="flex justify-between items-end mb-6">
        <div>
          <p className="text-gray-400 text-sm mb-1 font-medium">Home &gt; Dashboard</p>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Dashboard
          </h1>
        </div>
        
        {/* Date Filter Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 bg-white dark:bg-[#1f2028] border border-gray-200 dark:border-[#2e303a] px-4 py-2.5 rounded-lg text-sm font-semibold text-gray-700 dark:text-gray-200 shadow-sm hover:bg-gray-50 dark:hover:bg-[#2a2c38] transition-colors"
          >
            {getWeekLabel()} <FaAngleDown className={`text-gray-400 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
          </button>
          
          <AnimatePresence>
            {showDropdown && (
              <motion.div 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#1f2028] rounded-xl shadow-lg border border-gray-100 dark:border-[#2e303a] py-1 z-10"
              >
                <button 
                  onClick={() => { setDateRange("this_week"); setShowDropdown(false); }}
                  className={`w-full text-left px-4 py-2.5 text-sm font-medium hover:bg-gray-50 dark:hover:bg-[#2a2c38] transition-colors ${dateRange === 'this_week' ? 'text-[#8b5cf6]' : 'text-gray-700 dark:text-gray-300'}`}
                >
                  This Week
                </button>
                <button 
                  onClick={() => { setDateRange("last_week"); setShowDropdown(false); }}
                  className={`w-full text-left px-4 py-2.5 text-sm font-medium hover:bg-gray-50 dark:hover:bg-[#2a2c38] transition-colors ${dateRange === 'last_week' ? 'text-[#8b5cf6]' : 'text-gray-700 dark:text-gray-300'}`}
                >
                  Last Week
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Top Cards */}
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
        }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6"
      >
        {stats.map((item, index) => (
          <motion.div
            key={index}
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 }
            }}
            className="bg-white dark:bg-[#1f2028] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a] transition-all hover:shadow-md"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-sm font-semibold text-gray-500 mb-1">
                  {item.title}
                </p>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                  {item.value}
                </h2>
              </div>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl ${item.iconBg} ${item.iconColor}`}>
                {item.icon}
              </div>
            </div>
            <p className={`text-xs font-bold ${item.trendColor}`}>
              {item.trend}
            </p>
          </motion.div>
        ))}
      </motion.div>

      {/* Main Grid for Chart and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Graph Section */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="lg:col-span-2 bg-white dark:bg-[#1f2028] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a]"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
              Tasks Overview
            </h2>
            <div className="flex items-center gap-4 text-sm font-bold text-gray-600 dark:text-gray-300">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#8b5cf6]"></span> Completed
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ec4899]"></span> Pending
              </div>
            </div>
          </div>
          
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={dashboardData.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorPending" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ec4899" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="day" 
                tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 600 }}
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              <YAxis 
                tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 600 }}
                tickLine={false}
                axisLine={false}
                dx={-10}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }}
              />
              <Area
                type="monotone"
                dataKey="completed"
                stroke="#8b5cf6"
                fillOpacity={1}
                fill="url(#colorCompleted)"
                strokeWidth={3}
                activeDot={{ r: 6, strokeWidth: 0, fill: '#8b5cf6' }}
              />
              <Area
                type="monotone"
                dataKey="pending"
                stroke="#ec4899"
                fillOpacity={1}
                fill="url(#colorPending)"
                strokeWidth={3}
                activeDot={{ r: 6, strokeWidth: 0, fill: '#ec4899' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Recent Activity Section */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white dark:bg-[#1f2028] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a] flex flex-col"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
              Recent Activity
            </h2>
            <button className="text-sm font-bold text-[#8b5cf6] hover:text-purple-700">
              View all
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-2">
            {dashboardData.recentActivity.length > 0 ? (
              <div className="space-y-6">
                {dashboardData.recentActivity.map((activity, index) => (
                  <div key={activity.id || index} className="flex items-start gap-4">
                    <div className="mt-1 w-8 h-8 rounded-full bg-[#f3e8ff] text-[#8b5cf6] flex items-center justify-center shrink-0">
                      <FaRegFileAlt className="text-sm" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 leading-snug">
                        {activity.text}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-gray-400 shrink-0">
                      {formatDistanceToNow(new Date(activity.time), { addSuffix: true })}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 text-sm font-semibold text-center pb-10">
                No recent activity to display.
              </div>
            )}
          </div>
        </motion.div>

      </div>
    </motion.div>
  );
}

export default Dashboard;