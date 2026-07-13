import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000');

function Messages() {
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    // Fetch users and current user profile
    const initData = async () => {
      try {
        const token = localStorage.getItem('token');
        const [usersRes, profileRes] = await Promise.all([
          axios.get('http://localhost:5000/users', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('http://localhost:5000/profile', { headers: { Authorization: `Bearer ${token}` } })
        ]);
        
        const otherUsers = usersRes.data.filter(u => u._id !== profileRes.data._id);
        setUsers(otherUsers);
        setCurrentUser(profileRes.data);
        if (otherUsers.length > 0) setSelectedUser(otherUsers[0]);
      } catch (err) {
        console.error(err);
      }
    };
    initData();
  }, []);

  const fetchMessages = async () => {
    if (!selectedUser) return;
    try {
      const res = await axios.get(`http://localhost:5000/messages/${selectedUser._id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setMessages(res.data.reverse());
      setTimeout(scrollToBottom, 100);
    } catch (error) {
      console.error('Failed to fetch messages', error);
    }
  };

  useEffect(() => {
    if (selectedUser) fetchMessages();
  }, [selectedUser]);

  useEffect(() => {
    const handleReceive = (newMessage) => {
      const senderId = newMessage.sender._id || newMessage.sender;
      const receiverId = newMessage.receiver;
      
      const isRelevant = 
        (selectedUser && senderId === selectedUser._id) || 
        (selectedUser && receiverId === selectedUser._id);

      if (isRelevant) {
        setMessages((prev) => {
          if (prev.some(m => m._id === newMessage._id)) return prev;
          return [...prev, newMessage];
        });
        setTimeout(scrollToBottom, 100);
      }
    };

    socket.on("receive_message", handleReceive);
    return () => socket.off("receive_message", handleReceive);
  }, [selectedUser]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!content.trim() || !selectedUser) return;
    try {
      await axios.post('http://localhost:5000/messages', { 
        receiverId: selectedUser._id, 
        content 
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setContent("");
    } catch (error) {
      console.error("Failed to send message", error);
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Messages</h1>
        <p className="text-gray-500 mt-1">Communicate with your team and clients.</p>
      </div>
      
      <div className="bg-white dark:bg-[#1f2028] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a] flex-1 flex overflow-hidden min-h-[500px]">
        
        {/* Users Sidebar */}
        <div className="w-1/3 max-w-[300px] border-r border-gray-100 dark:border-[#2e303a] bg-white dark:bg-[#1f2028] flex flex-col">
          <div className="p-4 border-b border-gray-100 dark:border-[#2e303a]">
            <h2 className="font-bold text-gray-800 dark:text-gray-100">Chats</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {users.map(user => (
              <div 
                key={user._id} 
                onClick={() => setSelectedUser(user)}
                className={`p-4 border-b border-gray-50 dark:border-[#2e303a]/50 flex items-center gap-3 cursor-pointer transition-colors ${selectedUser?._id === user._id ? 'bg-purple-50 dark:bg-[#2a2c38]' : 'hover:bg-gray-50 dark:hover:bg-[#2a2c38]/50'}`}
              >
                <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center text-purple-600 dark:text-purple-400 font-bold shrink-0">
                  {user.fullName ? user.fullName[0].toUpperCase() : user.email[0].toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <p className="font-medium text-gray-800 dark:text-gray-100 truncate">{user.fullName || user.email}</p>
                </div>
              </div>
            ))}
            {users.length === 0 && (
              <p className="text-center text-gray-400 mt-10 text-sm">No other users found.</p>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-gray-50 dark:bg-[#2a2c38]/30">
          {selectedUser ? (
            <>
              <div className="p-4 border-b border-gray-100 dark:border-[#2e303a] bg-white dark:bg-[#1f2028] flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center text-purple-600 dark:text-purple-400 font-bold">
                  {selectedUser.fullName ? selectedUser.fullName[0].toUpperCase() : selectedUser.email[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-100">{selectedUser.fullName || selectedUser.email}</p>
                  <p className="text-xs text-green-500">Online</p>
                </div>
              </div>
              <div className="flex-1 p-6 overflow-y-auto flex flex-col gap-4">
                {messages.length === 0 ? (
                   <p className="text-center text-gray-400 mt-10">No messages yet.</p>
                ) : (
                  messages.map(msg => {
                    const senderId = msg.sender._id || msg.sender;
                    const isSelf = senderId === currentUser?._id;
                    return (
                      <div key={msg._id} className={`max-w-[70%] ${isSelf ? 'self-end' : 'self-start'}`}>
                        <div className={`p-3 text-sm shadow-sm ${isSelf ? 'bg-purple-600 text-white rounded-2xl rounded-tr-none' : 'bg-white dark:bg-[#1f2028] text-gray-800 dark:text-gray-100 rounded-2xl rounded-tl-none border border-gray-100 dark:border-[#2e303a]'}`}>
                          {msg.content}
                        </div>
                        <p className={`text-xs text-gray-400 mt-1 ${isSelf ? 'text-right mr-1' : 'ml-1'}`}>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>
              <form onSubmit={handleSend} className="p-4 bg-white dark:bg-[#1f2028] border-t border-gray-100 dark:border-[#2e303a]">
                <div className="flex gap-2">
                  <input value={content} onChange={e=>setContent(e.target.value)} type="text" placeholder="Type a message..." className="flex-1 bg-gray-50 dark:bg-[#2a2c38] rounded-lg px-4 py-2 text-sm border-none focus:ring-2 focus:ring-purple-100 outline-none text-gray-800 dark:text-gray-100" />
                  <button type="submit" className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors">Send</button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-gray-400">Select a user to start chatting.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Messages;
