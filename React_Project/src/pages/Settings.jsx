import { useState, useEffect, useRef } from "react";
import axios from "axios";
import toast from "react-hot-toast";

function Settings() {
  const [activeTab, setActiveTab] = useState("Profile");
  
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    bio: "",
    profilePicture: ""
  });
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef(null);

  const tabs = [
    "Profile",
    "Account",
    "Notifications",
    "Security",
    "Appearance",
    "Integrations"
  ];

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/profile");
      setFormData({
        fullName: res.data.fullName || "",
        email: res.data.email || "",
        phone: res.data.phone || "",
        bio: res.data.bio || "",
        profilePicture: res.data.profilePicture || ""
      });
    } catch (error) {
      console.error(error);
      toast.error("Failed to load profile data");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, profilePicture: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const saveChanges = async () => {
    try {
      await axios.put("http://localhost:5000/profile", formData);
      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.error || "Failed to save profile");
    }
  };

  return (
    <div className="animate-fadeIn pb-10 h-full flex flex-col">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-6">Settings</h1>

      <div className="flex flex-1 gap-8 bg-white dark:bg-[#1f2028] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a] p-8 min-h-[600px]">
        
        {/* Settings Sidebar Menu */}
        <div className="w-64 border-r border-gray-100 dark:border-[#2e303a] pr-6">
          <ul className="space-y-2">
            {tabs.map((tab) => (
              <li key={tab}>
                <button
                  onClick={() => setActiveTab(tab)}
                  className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-colors ${
                    activeTab === tab
                      ? "text-purple-600 font-bold bg-purple-50"
                      : "text-gray-500 hover:bg-gray-50 dark:hover:bg-[#2a2c38] dark:bg-[#2a2c38] hover:text-gray-800 dark:text-gray-100"
                  }`}
                >
                  {tab}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Settings Content Area */}
        <div className="flex-1 flex flex-col pl-2">
          
          {activeTab === "Profile" && (
            <div className="flex-1 flex flex-col h-full relative">
              <div className="flex gap-12">
                
                {/* Form Fields */}
                <div className="flex-1 max-w-[500px]">
                  <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-6">Profile Information</h2>
                  
                  {loading ? (
                    <div className="animate-pulse space-y-6">
                      <div className="h-16 bg-gray-100 rounded-lg w-full"></div>
                      <div className="h-16 bg-gray-100 rounded-lg w-full"></div>
                      <div className="h-16 bg-gray-100 rounded-lg w-full"></div>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                        <input
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleInputChange}
                          placeholder="John Doe"
                          className="w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                        <input
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="john.doe@example.com"
                          className="w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
                        <input
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="+1 123 456 7890"
                          className="w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Bio</label>
                        <textarea
                          name="bio"
                          value={formData.bio}
                          onChange={handleInputChange}
                          rows="4"
                          placeholder="Full-stack developer passionate about building great products."
                          className="w-full border border-gray-200 dark:border-[#2e303a] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm resize-none"
                        ></textarea>
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile Picture */}
                <div className="w-64">
                  <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-6">Profile Picture</h2>
                  <div className="flex flex-col items-center border border-gray-100 dark:border-[#2e303a] p-8 rounded-xl bg-gray-50 dark:bg-[#2a2c38]/50 shadow-sm">
                    <div className="w-40 h-40 rounded-full overflow-hidden mb-6 bg-gray-200 border-4 border-white shadow-md">
                      <img 
                        src={formData.profilePicture || `https://ui-avatars.com/api/?name=${formData.fullName || 'User'}&background=random&size=200`} 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button 
                      onClick={() => fileInputRef.current.click()}
                      className="text-[#7b35f6] font-semibold text-sm hover:text-purple-800 transition-colors"
                    >
                      Change Photo
                    </button>
                    <input 
                      type="file" 
                      accept="image/*" 
                      ref={fileInputRef} 
                      onChange={handlePhotoChange} 
                      className="hidden" 
                    />
                  </div>
                </div>

              </div>

              {/* Action Buttons */}
              <div className="mt-auto pt-8 flex justify-end">
                <button
                  onClick={saveChanges}
                  className="bg-[#7b35f6] text-white px-8 py-3 rounded-lg font-bold hover:bg-purple-700 shadow-lg shadow-purple-500/30 transition-all"
                >
                  Save Changes
                </button>
              </div>
            </div>
          )}

          {activeTab !== "Profile" && (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              <p>This tab is currently under construction.</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default Settings;
