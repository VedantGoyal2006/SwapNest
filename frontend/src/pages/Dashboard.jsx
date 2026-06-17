import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ItemCard from '../components/ItemCard';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, MessageSquare, Box, Heart, ChevronRight, 
  Clock, CheckCircle, ArrowUpRight, ShieldAlert, Sparkles 
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [history, setHistory] = useState({ lending: [], borrowing: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // 1. Fetch recommended items
        const itemsRes = await API.get('/items?limit=3');
        if (itemsRes.data.success) {
          setItems(itemsRes.data.items);
        }

        // 2. Fetch active requests/orders history
        const historyRes = await API.get('/users/history');
        if (historyRes.data.success) {
          setHistory(historyRes.data);
        }
      } catch (err) {
        console.error('Error loading dashboard data:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  // Determine greeting based on local time
  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good Morning';
    if (hrs < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="min-h-screen bg-darkBg flex flex-col relative overflow-hidden">
      {/* Glow Spots */}
      <div className="absolute top-0 right-0 w-[40%] h-[40%] rounded-full glow-spot-purple pointer-events-none" />
      <div className="absolute bottom-1/3 left-0 w-[40%] h-[40%] rounded-full glow-spot-indigo pointer-events-none" />

      {/* Navbar */}
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-8 w-full flex-1 z-10 space-y-8 animate-fade-in">
        {/* Banner Hero Row */}
        <section className="bg-gradient-to-r from-indigo-950/40 via-purple-900/20 to-zinc-900 border border-darkBorder rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="space-y-4 max-w-xl text-center md:text-left">
            <h1 className="font-outfit text-3xl md:text-4xl font-extrabold text-white tracking-tight flex items-center justify-center md:justify-start gap-2">
              {getGreeting()}, {user?.name || 'Vedant'} 👋
            </h1>
            <p className="text-gray-300 text-sm md:text-base leading-relaxed">
              Discover great deals around you from people you can trust. Swap books, electronics, or gear on campus instantly.
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
              <Link
                to="/"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2.5 rounded-full text-xs flex items-center gap-1.5 transition-all shadow-purple-glow"
              >
                Explore Listings
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                to="/add-item"
                className="border border-darkBorder hover:border-gray-400 hover:bg-white/5 text-white font-semibold px-6 py-2.5 rounded-full text-xs flex items-center gap-1.5 transition-all"
              >
                List an Item
                <Plus className="w-4 h-4 text-indigo-400" />
              </Link>
            </div>
          </div>

          {/* Premium Vector Couch Art (Matches screenshot) */}
          <div className="w-44 h-36 bg-indigo-950/20 border border-indigo-500/10 rounded-2xl relative flex items-center justify-center overflow-hidden shrink-0 hidden sm:flex">
            {/* Soft lamp light glow background */}
            <div className="absolute top-4 right-8 w-16 h-16 rounded-full bg-yellow-400/20 blur-xl" />
            <div className="absolute top-10 right-14 w-28 h-28 bg-purple-500/10 rounded-full blur-2xl" />
            
            {/* Minimal SVG of couch and floor lamp */}
            <svg viewBox="0 0 100 80" className="w-28 h-28 z-10 fill-none stroke-[2]">
              {/* Floor Lamp */}
              <line x1="80" y1="75" x2="80" y2="25" stroke="#4B5563" />
              <path d="M 72,25 C 72,15 88,15 88,25 Z" fill="#FBBF24" stroke="#F59E0B" />
              <polygon points="80,25 76,40 84,40" fill="rgba(251, 191, 36, 0.15)" stroke="none" />
              <line x1="75" y1="75" x2="85" y2="75" stroke="#4B5563" strokeWidth="3" />

              {/* Minimal modern armchair/couch */}
              <path
                d="M 20,60 C 20,45 25,45 35,45 C 45,45 55,45 55,45 C 55,45 60,45 60,60 C 60,70 55,70 55,70 L 25,70 C 20,70 20,70 20,60 Z"
                fill="#4F46E5"
                stroke="#6366F1"
                strokeWidth="2.5"
              />
              {/* Armrests */}
              <path d="M 18,52 C 18,48 24,48 24,52 L 24,65" stroke="#818CF8" strokeWidth="2.5" />
              <path d="M 62,52 C 62,48 56,48 56,52 L 56,65" stroke="#818CF8" strokeWidth="2.5" />
              {/* Couch Legs */}
              <line x1="24" y1="70" x2="22" y2="76" stroke="#4B5563" strokeWidth="3" />
              <line x1="56" y1="70" x2="58" y2="76" stroke="#4B5563" strokeWidth="3" />

              {/* Plant pot */}
              <rect x="5" y="60" width="8" height="12" rx="1" fill="#78350F" />
              <path d="M 9,60 C 3,45 15,45 9,60 Z" fill="#10B981" />
            </svg>
          </div>
        </section>

        {/* Quick Actions Grid Panel (4 Cards) */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: List Item */}
          <Link
            to="/add-item"
            className="bg-darkCard border border-darkBorder hover:border-indigo-500/40 p-5 rounded-2xl flex items-center justify-between group transition-all hover:shadow-purple-glow"
          >
            <div className="space-y-1">
              <h4 className="font-outfit font-semibold text-white group-hover:text-indigo-400 transition-colors text-sm">List an Item</h4>
              <p className="text-[10px] text-gray-400">Sell or rent your item</p>
            </div>
            <div className="w-10 h-10 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl flex items-center justify-center shrink-0">
              <Plus className="w-5 h-5" />
            </div>
          </Link>

          {/* Card 2: Messages */}
          <Link
            to="/requests"
            className="bg-darkCard border border-darkBorder hover:border-blue-500/40 p-5 rounded-2xl flex items-center justify-between group transition-all hover:shadow-blue-glow"
          >
            <div className="space-y-1">
              <h4 className="font-outfit font-semibold text-white group-hover:text-blue-400 transition-colors text-sm">Messages</h4>
              <p className="text-[10px] text-gray-400">Chat with borrowers</p>
            </div>
            <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl flex items-center justify-center shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
          </Link>

          {/* Card 3: My Orders */}
          <Link
            to="/requests"
            className="bg-darkCard border border-darkBorder hover:border-emerald-500/40 p-5 rounded-2xl flex items-center justify-between group transition-all hover:shadow-green-glow"
          >
            <div className="space-y-1">
              <h4 className="font-outfit font-semibold text-white group-hover:text-emerald-400 transition-colors text-sm">My Orders</h4>
              <p className="text-[10px] text-gray-400">Track current orders</p>
            </div>
            <div className="w-10 h-10 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl flex items-center justify-center shrink-0">
              <Box className="w-5 h-5" />
            </div>
          </Link>

          {/* Card 4: Wishlist */}
          <Link
            to="/wishlist"
            className="bg-darkCard border border-darkBorder hover:border-rose-500/40 p-5 rounded-2xl flex items-center justify-between group transition-all hover:shadow-red-glow"
          >
            <div className="space-y-1">
              <h4 className="font-outfit font-semibold text-white group-hover:text-rose-400 transition-colors text-sm">Wishlist</h4>
              <p className="text-[10px] text-gray-400">Items you saved</p>
            </div>
            <div className="w-10 h-10 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl flex items-center justify-center shrink-0">
              <Heart className="w-5 h-5" />
            </div>
          </Link>
        </section>

        {/* Main Columns Layout (8 cols Recommended Listings | 4 cols Sidebar) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Recommended Section */}
          <section className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-outfit text-xl font-bold text-white">Recommended For You</h2>
              <Link to="/" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300">
                View all
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="bg-[#12131A] h-80 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="bg-darkCard border border-darkBorder rounded-2xl p-12 text-center text-gray-400">
                No active items found on campus.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {items.map((item) => (
                  <ItemCard key={item._id} item={item} />
                ))}
              </div>
            )}
          </section>

          {/* Right: Sidebar Panel */}
          <aside className="lg:col-span-4 space-y-6">
            
            {/* 1. Recent Messages list */}
            <div className="bg-darkCard border border-darkBorder rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-outfit font-bold text-white text-sm">Recent Messages</h3>
                <Link to="/requests" className="text-[10px] font-semibold text-indigo-400 hover:text-indigo-300">
                  View all
                </Link>
              </div>

              <div className="space-y-3">
                {history.borrowing.length === 0 && history.lending.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-4">No recent conversations</p>
                ) : (
                  [...history.borrowing, ...history.lending].slice(0, 3).map((reqItem, idx) => {
                    const party = reqItem.borrower._id === user._id ? reqItem.lender : reqItem.borrower;
                    return (
                      <div
                        key={idx}
                        onClick={() => navigate('/requests')}
                        className="flex items-center gap-3 p-2.5 hover:bg-darkHover rounded-xl cursor-pointer transition-colors border border-transparent hover:border-darkBorder"
                      >
                        {party?.avatar ? (
                          <img
                            src={party.avatar}
                            alt={party.name}
                            className="w-8 h-8 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-indigo-950/50 text-indigo-300 font-bold flex items-center justify-center text-xs shrink-0">
                            {party?.name?.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-semibold text-white truncate">{party?.name}</span>
                            <span className="text-[9px] text-gray-500">Active</span>
                          </div>
                          <p className="text-[10px] text-gray-400 truncate mt-0.5">
                            Status: <span className="text-indigo-400 font-medium">{reqItem.status}</span>
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* 2. My Orders Sidebar list */}
            <div className="bg-darkCard border border-darkBorder rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-outfit font-bold text-white text-sm">My Orders</h3>
                <Link to="/requests" className="text-[10px] font-semibold text-indigo-400 hover:text-indigo-300">
                  View all
                </Link>
              </div>

              <div className="space-y-3">
                {history.borrowing.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-4">No active borrow transactions</p>
                ) : (
                  history.borrowing.slice(0, 2).map((order, idx) => (
                    <div
                      key={idx}
                      onClick={() => navigate('/requests')}
                      className="p-3 bg-darkBg border border-darkBorder hover:border-indigo-500/30 rounded-xl cursor-pointer transition-all flex gap-3"
                    >
                      <div className="w-10 h-10 rounded-lg bg-indigo-950/20 overflow-hidden shrink-0 border border-darkBorder flex items-center justify-center">
                        {order.item?.images?.[0] ? (
                          <img src={order.item.images[0]} alt={order.item.title} className="w-full h-full object-cover" />
                        ) : (
                          <Box className="w-5 h-5 text-indigo-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 justify-between">
                          <h4 className="text-xs font-semibold text-white truncate">{order.item?.title}</h4>
                          <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                            order.status === 'borrowed' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                          }`}>
                            {order.status === 'borrowed' ? 'Active' : 'Pending'}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-400 truncate mt-1">
                          {order.status === 'borrowed' 
                            ? `Due: ${new Date(order.dueDate).toLocaleDateString()}` 
                            : `Step: ${order.status.replace('_', ' ')}`
                          }
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </aside>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Dashboard;
