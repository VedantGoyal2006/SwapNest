import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import SwapNestLogo from './SwapNestLogo';
import { Search, MessageSquare, Heart, ChevronDown, User, LogOut, LayoutDashboard, History, Bell } from 'lucide-react';

const Navbar = ({ onSearch }) => {
  const { user, logout } = useAuth();
  const { unreadCount, notifications, clearUnread } = useSocket();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect search submissions
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchQuery);
    } else {
      navigate(`/?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  // Sync searchQuery from URL on homepage load
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const searchParam = params.get('search');
    if (searchParam) {
      setSearchQuery(searchParam);
    } else if (location.pathname !== '/') {
      setSearchQuery('');
    }
  }, [location]);

  return (
    <nav className="sticky top-0 z-50 bg-darkBg/80 backdrop-blur-md border-b border-darkBorder px-6 py-4 flex items-center justify-between">
      {/* Brand Logo */}
      <Link to={user ? "/dashboard" : "/"}>
        <SwapNestLogo />
      </Link>

      {/* Guest Navigation / Logged In Search Bar */}
      {!user ? (
        <div className="hidden md:flex items-center gap-8">
          <Link to="/" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
            Browse Items
          </Link>
          <a href="#how-it-works" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
            How It Works
          </a>
          <a href="#about-us" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
            About Us
          </a>
        </div>
      ) : (
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-lg mx-6 relative hidden md:block">
          <input
            type="text"
            placeholder="Search for products, e.g. DSLR, iPhone, Bike..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#12131A] text-gray-200 pl-10 pr-4 py-2 rounded-full border border-darkBorder focus:border-indigo-500 focus:outline-none text-sm transition-all"
          />
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-gray-400" />
        </form>
      )}

      {/* Action Buttons */}
      <div className="flex items-center gap-4">
        {!user ? (
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
              Log in
            </Link>
            <Link
              to="/register"
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-5 py-2 rounded-full shadow-purple-glow transition-all"
            >
              Sign Up
            </Link>
          </div>
        ) : (
          <div className="flex items-center gap-5">
            {/* Real-time Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifDropdownOpen(!notifDropdownOpen);
                  setDropdownOpen(false);
                  clearUnread();
                }}
                className="text-gray-400 hover:text-white transition-colors p-1"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white font-bold text-[10px] w-4.5 h-4.5 flex items-center justify-center rounded-full">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {notifDropdownOpen && (
                <div className="absolute right-0 mt-3 w-80 bg-darkCard border border-darkBorder rounded-xl shadow-2xl py-2 z-50 max-h-96 overflow-y-auto">
                  <div className="px-4 py-2 border-b border-darkBorder flex justify-between items-center">
                    <span className="text-sm font-semibold text-white">Notifications</span>
                  </div>
                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-gray-400">
                      No new notifications
                    </div>
                  ) : (
                    notifications.map((notif, index) => (
                      <div
                        key={index}
                        className="px-4 py-3 hover:bg-darkHover border-b border-darkBorder/40 transition-colors"
                      >
                        <p className="text-xs text-gray-300">{notif.message}</p>
                        <span className="text-[10px] text-gray-500 block mt-1">
                          {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Messages */}
            <Link
              to="/requests"
              className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors"
            >
              <MessageSquare className="w-5 h-5" />
              <span className="text-sm font-medium hidden sm:inline">Messages</span>
            </Link>

            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors"
            >
              <Heart className="w-5 h-5" />
              <span className="text-sm font-medium hidden sm:inline">Wishlist</span>
            </Link>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setDropdownOpen(!dropdownOpen);
                  setNotifDropdownOpen(false);
                }}
                className="flex items-center gap-2 text-gray-300 hover:text-white transition-all focus:outline-none"
              >
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover border border-indigo-500/40"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-indigo-900 border border-indigo-500/40 flex items-center justify-center font-bold text-sm text-indigo-200">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="text-sm font-medium hidden sm:inline">{user.name}</span>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </button>

              {/* Profile Dropdown */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-3 w-48 bg-darkCard border border-darkBorder rounded-xl shadow-2xl py-2 z-50">
                  <Link
                    to="/dashboard"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-300 hover:bg-darkHover hover:text-white transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4 text-indigo-400" />
                    Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-300 hover:bg-darkHover hover:text-white transition-colors"
                  >
                    <User className="w-4 h-4 text-indigo-400" />
                    My Profile
                  </Link>
                  <Link
                    to="/requests"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-300 hover:bg-darkHover hover:text-white transition-colors"
                  >
                    <History className="w-4 h-4 text-indigo-400" />
                    Lend & Borrow
                  </Link>
                  <hr className="border-darkBorder my-1" />
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-darkHover hover:text-red-300 transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Log Out
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
