import React, { useState, useEffect } from 'react';
import { Command } from 'cmdk';
import { useNavigate } from 'react-router-dom';
import { FaHome, FaUsers, FaTasks, FaCog, FaCalendar, FaChartBar, FaEnvelope, FaBell } from 'react-icons/fa';
import './CommandPalette.css';

const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  // Toggle the menu when ⌘K is pressed
  useEffect(() => {
    const down = (e) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const runCommand = (command) => {
    setOpen(false);
    command();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-gray-900/50 backdrop-blur-sm">
      <Command 
        className="w-full max-w-lg bg-white dark:bg-[#1f2028] rounded-xl shadow-2xl border border-gray-100 dark:border-[#2e303a] overflow-hidden"
        onKeyDown={(e) => {
          // Escape goes to previous state
          if (e.key === 'Escape') setOpen(false);
        }}
      >
        <Command.Input 
          autoFocus 
          placeholder="Search commands, pages..." 
          className="w-full px-4 py-4 text-lg bg-transparent border-b border-gray-100 dark:border-[#2e303a] text-gray-900 dark:text-gray-100 outline-none placeholder:text-gray-400"
        />
        <Command.List className="max-h-[300px] overflow-y-auto p-2 scrollbar-hide">
          <Command.Empty className="py-6 text-center text-gray-500 text-sm">No results found.</Command.Empty>
          
          <Command.Group heading="Navigation" className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 py-3">
            <Command.Item onSelect={() => runCommand(() => navigate('/dashboard'))} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#2a2c38] cursor-pointer aria-selected:bg-purple-50 dark:aria-selected:bg-[#2a2c38] aria-selected:text-purple-600 dark:aria-selected:text-purple-400 transition-colors">
              <FaHome className="text-gray-400" /> Dashboard
            </Command.Item>
            <Command.Item onSelect={() => runCommand(() => navigate('/clients'))} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#2a2c38] cursor-pointer aria-selected:bg-purple-50 dark:aria-selected:bg-[#2a2c38] aria-selected:text-purple-600 dark:aria-selected:text-purple-400 transition-colors">
              <FaUsers className="text-gray-400" /> Clients
            </Command.Item>
            <Command.Item onSelect={() => runCommand(() => navigate('/tasks'))} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#2a2c38] cursor-pointer aria-selected:bg-purple-50 dark:aria-selected:bg-[#2a2c38] aria-selected:text-purple-600 dark:aria-selected:text-purple-400 transition-colors">
              <FaTasks className="text-gray-400" /> Tasks
            </Command.Item>
            <Command.Item onSelect={() => runCommand(() => navigate('/calendar'))} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#2a2c38] cursor-pointer aria-selected:bg-purple-50 dark:aria-selected:bg-[#2a2c38] aria-selected:text-purple-600 dark:aria-selected:text-purple-400 transition-colors">
              <FaCalendar className="text-gray-400" /> Calendar
            </Command.Item>
            <Command.Item onSelect={() => runCommand(() => navigate('/reports'))} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#2a2c38] cursor-pointer aria-selected:bg-purple-50 dark:aria-selected:bg-[#2a2c38] aria-selected:text-purple-600 dark:aria-selected:text-purple-400 transition-colors">
              <FaChartBar className="text-gray-400" /> Reports
            </Command.Item>
          </Command.Group>
          
          <Command.Group heading="Settings & Social" className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 py-3 border-t border-gray-100 dark:border-[#2e303a]">
            <Command.Item onSelect={() => runCommand(() => navigate('/messages'))} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#2a2c38] cursor-pointer aria-selected:bg-purple-50 dark:aria-selected:bg-[#2a2c38] aria-selected:text-purple-600 dark:aria-selected:text-purple-400 transition-colors">
              <FaEnvelope className="text-gray-400" /> Messages
            </Command.Item>
            <Command.Item onSelect={() => runCommand(() => navigate('/notifications'))} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#2a2c38] cursor-pointer aria-selected:bg-purple-50 dark:aria-selected:bg-[#2a2c38] aria-selected:text-purple-600 dark:aria-selected:text-purple-400 transition-colors">
              <FaBell className="text-gray-400" /> Notifications
            </Command.Item>
            <Command.Item onSelect={() => runCommand(() => navigate('/settings'))} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#2a2c38] cursor-pointer aria-selected:bg-purple-50 dark:aria-selected:bg-[#2a2c38] aria-selected:text-purple-600 dark:aria-selected:text-purple-400 transition-colors">
              <FaCog className="text-gray-400" /> Settings
            </Command.Item>
          </Command.Group>
          
        </Command.List>
      </Command>
    </div>
  );
};

export default CommandPalette;
