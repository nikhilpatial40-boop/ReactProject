import { useState, useEffect, useRef } from "react";
import { FaBell, FaCommentAlt, FaEllipsisV, FaSignOutAlt, FaCog, FaMoon, FaSun, FaSearch, FaTimes, FaUser, FaCheckCircle, FaSpinner } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { io } from "socket.io-client";
import axios from "axios";

const socket = io("http://localhost:5000");

function Topbar() {
  const [user, setUser] = useState({
    fullName: "",
    email: "",
    profilePicture: ""
  });
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [messages, setMessages] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Search state
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState({ clients: [], tasks: [] });
  const [isSearching, setIsSearching] = useState(false);

  const topbarRef = useRef(null);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("theme") === "dark") {
      setIsDarkMode(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleDarkMode = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setIsDarkMode(true);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (topbarRef.current && !topbarRef.current.contains(event.target)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen]);

  // Focus search input when opened
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current.focus(), 100);
    }
    if (!isSearchOpen) {
      setSearchQuery("");
      setSearchResults({ clients: [], tasks: [] });
    }
  }, [isSearchOpen]);

  // Debounced search fetch
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults({ clients: [], tasks: [] });
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const delayDebounceFn = setTimeout(async () => {
      try {
        const res = await axios.get(`http://localhost:5000/search?q=${searchQuery}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        setSearchResults(res.data);
      } catch (err) {
        console.error("Search failed", err);
      } finally {
        setIsSearching(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get("http://localhost:5000/profile", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        });
        setUser(res.data);
      } catch (error) {
        console.error("Failed to fetch user profile for Topbar", error);
      }
    };
    
    const fetchNotifications = async () => {
      try {
        const res = await axios.get("http://localhost:5000/notifications", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        });
        setNotifications(res.data);
      } catch (err) {}
    };

    const fetchMessages = async () => {
      try {
        const res = await axios.get("http://localhost:5000/messages", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        });
        setMessages(res.data);
      } catch (err) {}
    };

    // Only fetch if we have a token
    if (localStorage.getItem("token")) {
      fetchProfile();
      fetchNotifications();
      fetchMessages();
    }
  }, []);

  // Listen for real-time notifications
  useEffect(() => {
    if (!user._id) return;

    const handleNewNotification = (newNotif) => {
      if (newNotif.user === user._id) {
        setNotifications((prev) => [newNotif, ...prev]);
        toast.success(newNotif.title, { icon: '🔔' }); // Optional: Show toast
      }
    };

    socket.on("receive_notification", handleNewNotification);
    
    return () => {
      socket.off("receive_notification", handleNewNotification);
    };
  }, [user._id]);

  const markNotificationsRead = async () => {
    try {
      await axios.put("http://localhost:5000/notifications/read-all", {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      setNotifications(notifications.map(n => ({ ...n, read: true })));
    } catch (err) {}
  };

  const displayName = user.fullName || user.email || "Loading...";
  const avatarUrl = user.profilePicture || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=8b5cf6&color=fff`;

  return (
    <div className="h-20 bg-white dark:bg-[#16171d] flex items-center justify-between px-8 shadow-sm z-10 transition-colors">
      
      {/* Command Palette Trigger */}
      <div className="flex-1 flex items-center">
        <button 
          className="flex items-center gap-3 px-4 py-2 bg-gray-50 dark:bg-[#1f2028] border border-gray-200 dark:border-[#2e303a] rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#2a2c38] transition-colors w-64"
          onClick={() => setIsSearchOpen(true)}
        >
          <FaSearch />
          <span className="text-sm font-medium">Search...</span>
          <span className="ml-auto text-xs font-bold bg-white dark:bg-[#16171d] px-2 py-0.5 rounded shadow-sm border border-gray-200 dark:border-[#2e303a]">
            ⌘K
          </span>
        </button>
      </div>

      {/* Right side icons & profile */}
      <div className="flex items-center gap-6 text-gray-500 dark:text-gray-400" ref={topbarRef}>
        
        {/* Dark Mode Toggle */}
        <button 
          className="hover:text-purple-600 transition-colors"
          onClick={toggleDarkMode}
          title="Toggle Dark Mode"
        >
          {isDarkMode ? <FaSun className="text-xl text-yellow-400" /> : <FaMoon className="text-xl" />}
        </button>
        
        {/* Notifications Dropdown */}
        <div className="relative">
          <button 
            className={`relative hover:text-purple-600 transition-colors ${activeDropdown === 'notif' ? 'text-purple-600' : ''}`}
            onClick={() => setActiveDropdown(activeDropdown === 'notif' ? null : 'notif')}
          >
            <FaBell className="text-xl" />
            {notifications.some(n => !n.read) && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
            )}
          </button>
          
          {activeDropdown === 'notif' && (
            <div className="absolute right-0 mt-4 w-72 bg-white rounded-lg shadow-lg py-2 border border-gray-100 z-50">
              <div className="px-4 py-2 border-b border-gray-50 flex justify-between items-center">
                <p className="font-semibold text-gray-800">Notifications</p>
                {notifications.some(n => !n.read) && (
                  <span onClick={markNotificationsRead} className="text-xs text-purple-600 cursor-pointer hover:underline">Mark all read</span>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center text-gray-500 text-sm">No notifications</div>
                ) : (
                  notifications.slice(0, 5).map(notif => (
                    <div key={notif._id} className={`px-4 py-3 text-sm border-b border-gray-50 cursor-pointer transition-colors ${notif.read ? 'hover:bg-gray-50' : 'bg-purple-50/30 hover:bg-purple-50/50'}`}>
                      <p className={`font-medium ${notif.read ? 'text-gray-800' : 'text-gray-900'}`}>{notif.title}</p>
                      <p className="text-gray-500 text-xs mt-1 truncate">{notif.message}</p>
                      <p className="text-gray-400 text-xs mt-1">{new Date(notif.createdAt).toLocaleDateString()}</p>
                    </div>
                  ))
                )}
              </div>
              <div className="px-4 py-2 border-t border-gray-50 text-center">
                <button onClick={() => { setActiveDropdown(null); navigate('/notifications'); }} className="text-xs text-purple-600 font-medium hover:underline">View all notifications</button>
              </div>
            </div>
          )}
        </div>
        
        {/* Messages Dropdown */}
        <div className="relative">
          <button 
            className={`relative hover:text-purple-600 transition-colors ${activeDropdown === 'msg' ? 'text-purple-600' : ''}`}
            onClick={() => setActiveDropdown(activeDropdown === 'msg' ? null : 'msg')}
          >
            <FaCommentAlt className="text-xl" />
            {messages.some(m => !m.read) && (
              <span className="absolute -top-1 -right-2 w-2.5 h-2.5 bg-purple-500 rounded-full border-2 border-white"></span>
            )}
          </button>
          
          {activeDropdown === 'msg' && (
            <div className="absolute right-0 mt-4 w-72 bg-white rounded-lg shadow-lg py-2 border border-gray-100 z-50">
              <div className="px-4 py-2 border-b border-gray-50 flex justify-between items-center">
                <p className="font-semibold text-gray-800">Messages</p>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {messages.length === 0 ? (
                  <div className="px-4 py-6 text-center text-gray-500 text-sm">No messages</div>
                ) : (
                  messages.slice(0, 5).map(msg => (
                    <div key={msg._id} className={`px-4 py-3 text-sm border-b border-gray-50 cursor-pointer flex gap-3 transition-colors ${msg.read ? 'hover:bg-gray-50' : 'bg-purple-50/30 hover:bg-purple-50/50'}`}>
                      <div className="w-8 h-8 rounded-full bg-purple-100 flex-shrink-0 flex items-center justify-center text-purple-600 font-bold">
                        {msg.senderName.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={`font-medium ${msg.read ? 'text-gray-800' : 'text-gray-900'}`}>{msg.senderName}</p>
                        <p className="text-gray-500 text-xs mt-1 truncate">{msg.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="px-4 py-2 border-t border-gray-50 text-center">
                <button onClick={() => { setActiveDropdown(null); navigate('/messages'); }} className="text-xs text-purple-600 font-medium hover:underline">View all messages</button>
              </div>
            </div>
          )}
        </div>

        <div className="h-8 w-[1px] bg-gray-200 mx-2"></div>

        {/* Profile Dropdown */}
        <div className="relative">
          <div 
            className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
            onClick={() => setActiveDropdown(activeDropdown === 'profile' ? null : 'profile')}
          >
            <img 
              src={avatarUrl}
              alt="User profile" 
              className="w-10 h-10 rounded-full border-2 border-white shadow-sm object-cover"
            />
            <div className="hidden md:block text-left">
              <p className="text-sm font-semibold text-gray-800">{displayName}</p>
              <p className="text-xs text-gray-400">Admin</p>
            </div>
            <FaEllipsisV className={`text-gray-400 ml-2 transition-transform ${activeDropdown === 'profile' ? 'rotate-90' : ''}`} />
          </div>

          {/* Dropdown Menu */}
          {activeDropdown === 'profile' && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 border border-gray-100 z-50">
              <div className="px-4 py-2 border-b border-gray-50 text-sm mb-1">
                <p className="font-semibold text-gray-800 truncate">{displayName}</p>
                <p className="text-xs text-gray-500 truncate">{user.email || "admin@example.com"}</p>
              </div>
              
              <button 
                onClick={() => { setActiveDropdown(null); navigate("/settings"); }}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-purple-50 hover:text-purple-600 flex items-center gap-2 transition-colors"
              >
                <FaCog /> Settings
              </button>
              
              <button 
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors mt-1 border-t border-gray-50 pt-2"
              >
                <FaSignOutAlt /> Logout
              </button>
            </div>
          )}
        </div>

      </div>

      {/* Global Search Modal */}
      <AnimatePresence>
        {isSearchOpen && (
          <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh]">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
              onClick={() => setIsSearchOpen(false)}
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ duration: 0.15 }}
              className="relative w-full max-w-2xl bg-white dark:bg-[#1f2028] rounded-2xl shadow-2xl overflow-hidden border border-gray-100 dark:border-[#2e303a]"
            >
              <div className="flex items-center px-4 py-4 border-b border-gray-100 dark:border-[#2e303a]">
                <FaSearch className="text-gray-400 text-lg mr-3" />
                <input 
                  ref={searchInputRef}
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search clients, tasks, etc..." 
                  className="flex-1 bg-transparent border-none outline-none text-lg text-gray-800 dark:text-gray-100 placeholder-gray-400"
                />
                {isSearching ? (
                  <FaSpinner className="animate-spin text-purple-600 text-lg" />
                ) : (
                  <button onClick={() => setIsSearchOpen(false)} className="text-gray-400 hover:text-gray-600 bg-gray-100 dark:bg-[#2a2c38] p-1.5 rounded-lg text-xs font-bold transition-colors">
                    ESC
                  </button>
                )}
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-2">
                {!searchQuery.trim() ? (
                  <div className="px-4 py-12 text-center text-gray-500 text-sm">
                    Type to start searching...
                  </div>
                ) : (
                  <>
                    {/* Clients Results */}
                    {searchResults.clients.length > 0 && (
                      <div className="mb-4">
                        <p className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Clients</p>
                        {searchResults.clients.map(client => (
                          <div 
                            key={client._id}
                            onClick={() => { setIsSearchOpen(false); navigate('/clients'); }}
                            className="flex items-center gap-3 px-4 py-3 hover:bg-purple-50 dark:hover:bg-[#2a2c38] cursor-pointer rounded-xl transition-colors"
                          >
                            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-lg shrink-0">
                              <FaUser />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-gray-800 dark:text-gray-100 truncate">{client.name}</p>
                              <p className="text-xs text-gray-500 truncate">{client.email} • {client.company}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Tasks Results */}
                    {searchResults.tasks.length > 0 && (
                      <div>
                        <p className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Tasks</p>
                        {searchResults.tasks.map(task => (
                          <div 
                            key={task._id}
                            onClick={() => { setIsSearchOpen(false); navigate('/tasks'); }}
                            className="flex items-center gap-3 px-4 py-3 hover:bg-purple-50 dark:hover:bg-[#2a2c38] cursor-pointer rounded-xl transition-colors"
                          >
                            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-lg shrink-0">
                              <FaCheckCircle />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-gray-800 dark:text-gray-100 truncate">{task.taskName}</p>
                              <p className="text-xs text-gray-500 truncate">Status: {task.status}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* No Results */}
                    {searchResults.clients.length === 0 && searchResults.tasks.length === 0 && !isSearching && (
                      <div className="px-4 py-12 text-center text-gray-500 text-sm">
                        No results found for "{searchQuery}"
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

export default Topbar;
