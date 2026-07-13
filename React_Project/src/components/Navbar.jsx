import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  FaHome, 
  FaUsers, 
  FaTasks, 
  FaCalendarAlt, 
  FaChartBar, 
  FaEnvelope, 
  FaBell, 
  FaCog, 
  FaSignOutAlt,
  FaChartPie
} from "react-icons/fa";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: <FaHome /> },
    { name: "Clients", path: "/clients", icon: <FaUsers /> },
    { name: "Tasks", path: "/tasks", icon: <FaTasks /> },
    { name: "Calendar", path: "/calendar", icon: <FaCalendarAlt /> },
    { name: "Reports", path: "/reports", icon: <FaChartBar /> },
    { name: "Messages", path: "/messages", icon: <FaEnvelope /> },
    { name: "Notifications", path: "/notifications", icon: <FaBell /> },
    { name: "Settings", path: "/settings", icon: <FaCog /> },
  ];

  return (
    <div className="w-[260px] h-screen bg-[#141523] text-gray-300 flex flex-col pt-8 pb-6 shadow-xl z-20">
      
      {/* Logo Section */}
      <div className="flex items-center gap-3 px-8 mb-10 text-white">
        <FaChartPie className="text-2xl text-purple-500" />
        <h1 className="text-2xl font-bold tracking-wide">
          TaskPro
        </h1>
      </div>

      {/* Navigation Links */}
      <ul className="space-y-2 px-4 flex-1">
        {menuItems.map((item) => {
          const isActive = location.pathname.startsWith(item.path);
          return (
            <li key={item.name}>
              <Link
                to={item.path}
                className={`
                  flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300
                  ${isActive 
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-600/30" 
                    : "hover:bg-gray-800/50 hover:text-white"
                  }
                `}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="font-medium text-[15px]">{item.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Logout */}
      <div className="px-4 mt-auto">
        <button
          onClick={handleLogout}
          className="flex items-center gap-4 px-4 py-3 w-full text-left rounded-xl transition-all duration-300 hover:bg-gray-800/50 hover:text-white"
        >
          <span className="text-lg"><FaSignOutAlt /></span>
          <span className="font-medium text-[15px]">Logout</span>
        </button>
      </div>

    </div>
  );
}

export default Navbar;