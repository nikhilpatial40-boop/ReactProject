import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaSpinner, FaPlus, FaTrash } from 'react-icons/fa';

function Calendar() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");

  const fetchEvents = async () => {
    try {
      const res = await axios.get('http://localhost:5000/events');
      setEvents(res.data);
    } catch (error) {
      console.error('Failed to fetch events', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleAddEvent = async (e) => {
    e.preventDefault();
    if (!title || !date) return;
    try {
      await axios.post('http://localhost:5000/events', { title, date });
      setTitle("");
      setDate("");
      fetchEvents();
    } catch (error) {
      console.error("Failed to add event", error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/events/${id}`);
      fetchEvents();
    } catch (error) {
      console.error("Failed to delete event", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Calendar</h1>
          <p className="text-gray-500 mt-1">Manage your schedule and upcoming meetings.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-[#1f2028] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a] p-6 min-h-[500px]">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-6">Upcoming Events</h2>
          {loading ? (
            <div className="flex justify-center py-20"><FaSpinner className="animate-spin text-4xl text-purple-600" /></div>
          ) : events.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">No events scheduled</h3>
              <p className="text-gray-500 mt-2 max-w-sm mx-auto">Your calendar is empty. Start adding events to see your schedule here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {events.map(event => (
                <div key={event._id} className="flex justify-between items-center p-4 border border-gray-100 dark:border-[#2e303a] rounded-xl hover:bg-gray-50 dark:hover:bg-[#2a2c38] dark:bg-[#2a2c38]">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-lg flex flex-col items-center justify-center font-bold">
                      <span className="text-sm leading-none">{new Date(event.date).getDate()}</span>
                      <span className="text-xs font-normal uppercase">{new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 dark:text-gray-100">{event.title}</h4>
                      <p className="text-sm text-gray-500">{new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(event._id)} className="text-red-400 hover:text-red-600 p-2">
                    <FaTrash />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-[#1f2028] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a] p-6 h-fit">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Add New Event</h2>
          <form onSubmit={handleAddEvent} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Event Title</label>
              <input type="text" required value={title} onChange={e => setTitle(e.target.value)} className="w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-purple-500" placeholder="e.g. Team Standup" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
              <input type="datetime-local" required value={date} onChange={e => setDate(e.target.value)} className="w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-purple-500" />
            </div>
            <button type="submit" className="w-full bg-purple-600 text-white font-medium rounded-lg py-2 hover:bg-purple-700 flex items-center justify-center gap-2">
              <FaPlus /> Add Event
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Calendar;
