import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext"; 

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();       
    navigate("/");  
  };

  return (
    <nav className="bg-gray-800 text-white px-6 py-4 shadow-md">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        
        <div className="text-2xl font-bold tracking-wide">
          <Link to="/">CrowdSpark</Link>
        </div>

        <div className="flex flex-wrap items-center gap-4 md:gap-6 text-sm">
          
          {user && (
            <span className="text-gray-200">
              Hi, {user.name.charAt(0).toUpperCase() + user.name.slice(1)}
            </span>
          )}

          <Link to="/" className="hover:text-gray-300">
            Home
          </Link>
          <Link to="/explore" className="hover:text-gray-300">
            Explore
          </Link>
          <Link to="/contact" className="hover:text-gray-300">
            Contact
          </Link>

          {user?.role === "owner" && (
            <Link to="/create" className="hover:text-gray-300">
              Create Campaign
            </Link>
          )}

          {user ? (
            <>
              <Link to="/dashboard" className="hover:text-gray-300">
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="hover:text-red-400 text-red-300"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-gray-300">
                Login
              </Link>
              <Link to="/register" className="hover:text-gray-300">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
