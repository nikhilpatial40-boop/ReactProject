import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaChartLine, FaUsers, FaEye, FaEyeSlash } from "react-icons/fa";
import axios from "axios";
import toast from "react-hot-toast";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/login", { email, password });
      localStorage.setItem("token", res.data.token);
      toast.success("Logged in successfully!");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to login");
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7fe] flex items-center justify-center p-4 font-sans">
      <div className="bg-white dark:bg-[#1f2028] rounded-3xl shadow-xl flex w-full max-w-[1000px] overflow-hidden min-h-[600px]">
        
        {/* Left Panel - Dark Purple */}
        <div className="hidden md:flex flex-col items-center justify-center w-1/2 bg-[#1a103c] text-white p-12 text-center relative">
          <div className="mb-8 flex items-end justify-center text-4xl">
            <FaUsers className="text-gray-300" />
            <FaChartLine className="text-gray-300 ml-2 mb-2" />
          </div>
          <h1 className="text-4xl font-bold mb-4 tracking-wide">Welcome Back!</h1>
          <p className="text-gray-300 text-sm font-light mb-12 max-w-[250px]">
            Sign in to continue to your Client & Task Management Platform
          </p>
          
          {/* Illustration generated via AI */}
          <div className="mt-4">
            <img 
              src="/login_illustration.png" 
              alt="Dashboard Illustration" 
              className="max-w-[300px] object-contain drop-shadow-2xl"
            />
          </div>
        </div>

        {/* Right Panel - Login Form */}
        <div className="w-full md:w-1/2 p-12 flex flex-col justify-center">
          <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">Sign In</h2>
          <p className="text-gray-500 text-sm mb-8 font-medium">Enter your credentials to access your account</p>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="youremail@example.com"
                required
                className="w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm placeholder-gray-400"
              />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm placeholder-gray-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-gray-300 transition-colors"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center text-gray-600 dark:text-gray-300 font-medium cursor-pointer">
                <input type="checkbox" className="mr-2 rounded border-gray-300 text-purple-600 focus:ring-purple-500" />
                Remember me
              </label>
              <a href="#" className="text-[#7b35f6] font-semibold hover:text-purple-800 transition-colors">
                Forgot Password?
              </a>
            </div>

            <button
              type="submit"
              className="w-full bg-[#6b21a8] text-white rounded-lg py-3.5 font-bold hover:bg-purple-900 shadow-lg shadow-purple-900/20 transition-all mt-4"
            >
              Sign In
            </button>
          </form>

          <p className="text-center text-gray-500 text-sm mt-8 font-medium">
            Don't have an account?{" "}
            <Link to="/register" className="text-[#7b35f6] font-bold hover:text-purple-800 transition-colors">
              Sign Up
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}

export default Login;
