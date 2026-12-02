import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, LogOut } from "lucide-react";
import useAuth from "../hooks/useAuth";

function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <CalendarDays size={25} />
        <span>CampusEvents</span>
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/events">Explore Events</Link>
        {isLoggedIn && <Link to="/dashboard">Dashboard</Link>}
        <a href="/#about">About</a>
        <a href="/#contact">Contact</a>
      </div>

      <div className="nav-auth">
        {isLoggedIn ? (
          <>
            <span className="nav-user">{user?.name}</span>
            <button className="logout-btn" onClick={handleLogout}>
              <LogOut size={16} />
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/register">Register</Link>
            <Link to="/login" className="login-btn">Login</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;