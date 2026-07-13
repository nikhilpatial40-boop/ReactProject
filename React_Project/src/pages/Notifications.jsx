import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaInfoCircle } from 'react-icons/fa';
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

function Notifications() {
  const [notifications, setNotifications] = useState([]);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('http://localhost:5000/notifications');
      setNotifications(res.data);
    } catch (error) {
      console.error('Failed to fetch notifications', error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    
    // Parse JWT to get user ID
    let userId = null;
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        userId = payload.id || payload._id;
      } catch (e) {}
    }

    const handleNewNotif = (notif) => {
      if (notif.user === userId) {
        setNotifications((prev) => [notif, ...prev]);
      }
    };

    socket.on("receive_notification", handleNewNotif);
    return () => socket.off("receive_notification", handleNewNotif);
  }, []);

  const markAllRead = async () => {
    try {
      await axios.put('http://localhost:5000/notifications/read-all');
      fetchNotifications();
    } catch (error) {
      console.error('Failed to mark as read', error);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Notifications</h1>
          <p className="text-gray-500 mt-1">Manage your alerts and updates.</p>
        </div>
        {notifications.some(n => !n.read) && (
          <button onClick={markAllRead} className="text-sm font-medium text-purple-600 hover:text-purple-700 bg-purple-50 px-4 py-2 rounded-lg">
            Mark all as read
          </button>
        )}
      </div>
      
      <div className="bg-white dark:bg-[#1f2028] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a] overflow-hidden min-h-[200px]">
        {notifications.length === 0 ? (
          <div className="text-center text-gray-400 py-10">You're all caught up! No notifications.</div>
        ) : (
          notifications.map(notif => (
            <div key={notif._id} className={`p-5 border-b border-gray-50 flex gap-4 transition-colors ${notif.read ? 'bg-white dark:bg-[#1f2028] hover:bg-gray-50 dark:hover:bg-[#2a2c38] dark:bg-[#2a2c38]' : 'bg-purple-50/50 hover:bg-purple-50'}`}>
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0 text-purple-600">
                <FaInfoCircle />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h3 className={`font-semibold ${notif.read ? 'text-gray-800 dark:text-gray-100' : 'text-gray-900 dark:text-gray-100'}`}>{notif.title}</h3>
                  <span className="text-xs text-gray-400 font-medium">{new Date(notif.createdAt).toLocaleDateString()} {new Date(notif.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm mt-1">{notif.message}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Notifications;
