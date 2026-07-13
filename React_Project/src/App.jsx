import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Topbar from "./components/Topbar";
import CommandPalette from "./components/CommandPalette";
import Dashboard from "./pages/Dashboard";
import Clients from "./pages/Clients";
import Tasks from "./pages/Tasks";
import Settings from "./pages/Settings";
import Calendar from "./pages/Calendar";
import Reports from "./pages/Reports";
import Messages from "./pages/Messages";
import Notifications from "./pages/Notifications";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { Toaster } from "react-hot-toast";
import axios from "axios";

// Automatically attach JWT token to all requests
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/login" replace />;
  return children;
};

const Layout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-[#f4f7fe] dark:bg-[#111216] font-sans text-gray-800 transition-colors">
      <Navbar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <CommandPalette />
        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route path="/" element={<Navigate to="/dashboard" />} />
        
        <Route path="/dashboard" element={
          <PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>
        } />
        <Route path="/clients" element={
          <PrivateRoute><Layout><Clients /></Layout></PrivateRoute>
        } />
        <Route path="/tasks" element={
          <PrivateRoute><Layout><Tasks /></Layout></PrivateRoute>
        } />
        <Route path="/settings" element={
          <PrivateRoute><Layout><Settings /></Layout></PrivateRoute>
        } />
        <Route path="/calendar" element={
          <PrivateRoute><Layout><Calendar /></Layout></PrivateRoute>
        } />
        <Route path="/reports" element={
          <PrivateRoute><Layout><Reports /></Layout></PrivateRoute>
        } />
        <Route path="/messages" element={
          <PrivateRoute><Layout><Messages /></Layout></PrivateRoute>
        } />
        <Route path="/notifications" element={
          <PrivateRoute><Layout><Notifications /></Layout></PrivateRoute>
        } />
      </Routes>
    </>
  );
}

export default App;