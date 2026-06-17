import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ItemCard from '../components/ItemCard';
import { useAuth } from '../context/AuthContext';
import { 
  Laptop, BookOpen, Armchair, Gamepad2, Shirt, Music, Layers, 
  ArrowRight, Search, Zap, Shield, Heart, Plus, MessageSquare 
} from 'lucide-react';

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Categories list matching screenshot icons
  const categories = [
    { name: 'Electronics', icon: Laptop },
    { name: 'Books', icon: BookOpen },
    { name: 'Furniture', icon: Armchair },
    { name: 'Gaming', icon: Gamepad2 },
    { name: 'Fashion', icon: Shirt },
    { name: 'Instruments', icon: Music },
    { name: 'Others', icon: Layers, label: 'Miscellaneous' },
  ];

  useEffect(() => {
    const fetchRecentItems = async () => {
      try {
        setLoading(true);
        const { data } = await API.get(`/items?limit=6&category=${selectedCategory === 'All' ? '' : selectedCategory}`);
        if (data.success) {
          setItems(data.items);
        }
      } catch (err) {
        console.error('Error fetching items:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchRecentItems();
  }, [selectedCategory]);

  return (
    <div className="min-h-screen bg-darkBg flex flex-col relative overflow-hidden">
      {/* Decorative Glow Spots */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full glow-spot-purple pointer-events-none" />
      <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] rounded-full glow-spot-indigo pointer-events-none" />

      {/* Navigation Header */}
      <Navbar />

      {/* Hero Section */}
      <header className="max-w-7xl mx-auto px-6 pt-16 pb-20 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center z-10">
        {/* Hero Left Content */}
        <div className="lg:col-span-6 space-y-6 animate-fade-in">
          {/* Badge */}
          <span className="inline-flex items-center gap-1.5 bg-indigo-500/10 border border-indigo-500/20 px-3.5 py-1.5 rounded-full text-xs font-semibold text-indigo-400">
            For Students. By Students.
          </span>
          <h1 className="font-outfit text-5xl md:text-6xl font-extrabold text-white leading-[1.1] tracking-tight">
            Buy. Sell. Rent. <br />
            Within <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 font-extrabold">Your College.</span>
          </h1>
          <p className="text-gray-400 text-base md:text-lg max-w-lg leading-relaxed">
            SwapNest is the trusted campus marketplace where students buy, sell, and rent items with their peers in a safe, simple, and affordable way.
          </p>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              to={user ? "/dashboard" : "/login"}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-3.5 rounded-full flex items-center gap-2 transition-all shadow-purple-glow"
            >
              Explore Items
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to={user ? "/add-item" : "/login"}
              className="border border-darkBorder hover:border-gray-400 hover:bg-white/5 text-white font-semibold px-8 py-3.5 rounded-full flex items-center gap-2 transition-all"
            >
              List an Item
              <Plus className="w-4 h-4 text-gray-400" />
            </Link>
          </div>

          {/* Marketing features tags */}
          <div className="grid grid-cols-3 gap-4 pt-8 border-t border-darkBorder/60 max-w-md">
            <div>
              <span className="text-xs font-semibold text-white block">Real-time Chat</span>
              <span className="text-[10px] text-gray-400 mt-1 block">Connect instantly</span>
            </div>
            <div>
              <span className="text-xs font-semibold text-white block">Secure Payments</span>
              <span className="text-[10px] text-gray-400 mt-1 block">Pay with confidence</span>
            </div>
            <div>
              <span className="text-xs font-semibold text-white block">Trusted Campus</span>
              <span className="text-[10px] text-gray-400 mt-1 block">Only college students</span>
            </div>
          </div>
        </div>

        {/* Hero Right Mockup floating cards */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 relative animate-fade-in delay-100">
          <div className="space-y-4">
            {/* DSLR Camera Card */}
            <div className="bg-[#10111A] border border-darkBorder p-4 rounded-2xl shadow-xl flex flex-col gap-3">
              <img
                src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=500"
                alt="DSLR Camera"
                className="w-full h-36 object-cover rounded-xl"
              />
              <div>
                <span className="bg-indigo-500/10 text-indigo-400 text-[9px] px-2 py-0.5 rounded-md font-semibold">RENT</span>
                <h4 className="text-sm font-semibold text-white mt-1">DSLR Camera</h4>
                <p className="text-xs text-gray-400 mt-1">₹1,200 / day</p>
              </div>
            </div>
            {/* Guitar Card */}
            <div className="bg-[#10111A] border border-darkBorder p-4 rounded-2xl shadow-xl flex flex-col gap-3">
              <img
                src="https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&q=80&w=500"
                alt="Guitar"
                className="w-full h-32 object-cover rounded-xl"
              />
              <div>
                <span className="bg-indigo-500/10 text-indigo-400 text-[9px] px-2 py-0.5 rounded-md font-semibold">RENT</span>
                <h4 className="text-sm font-semibold text-white mt-1">Acoustic Guitar</h4>
                <p className="text-xs text-gray-400 mt-1">₹300 / day</p>
              </div>
            </div>
          </div>
          <div className="space-y-4 sm:pt-8">
            {/* MacBook Card */}
            <div className="bg-[#10111A] border border-darkBorder p-4 rounded-2xl shadow-xl flex flex-col gap-3">
              <img
                src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=500"
                alt="MacBook"
                className="w-full h-44 object-cover rounded-xl"
              />
              <div>
                <span className="bg-green-500/10 text-green-400 text-[9px] px-2 py-0.5 rounded-md font-semibold">SELL</span>
                <h4 className="text-sm font-semibold text-white mt-1">MacBook Air M2</h4>
                <p className="text-xs text-gray-400 mt-1">₹68,000</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* How It Works Section */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20 w-full border-t border-darkBorder/50 z-10">
        <h2 className="font-outfit text-3xl font-bold text-center text-white">How It Works</h2>
        <p className="text-center text-gray-400 text-sm mt-2 max-w-sm mx-auto">
          Share items within your college network safely in three easy steps.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          {/* Card 1 */}
          <div className="bg-darkCard border border-darkBorder p-8 rounded-2xl flex flex-col items-center text-center group hover:border-indigo-500/30 transition-all">
            <div className="w-14 h-14 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center rounded-2xl group-hover:scale-105 transition-transform">
              <Search className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-indigo-400 mt-6 tracking-wide">01</span>
            <h3 className="font-outfit font-semibold text-white text-lg mt-2">Browse Items</h3>
            <p className="text-xs text-gray-400 mt-3 leading-relaxed">
              Find calculators, books, lab coats, sports gear, and electronics listed by peers in your hostel or department.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-darkCard border border-darkBorder p-8 rounded-2xl flex flex-col items-center text-center group hover:border-indigo-500/30 transition-all">
            <div className="w-14 h-14 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center rounded-2xl group-hover:scale-105 transition-transform">
              <MessageSquare className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-indigo-400 mt-6 tracking-wide">02</span>
            <h3 className="font-outfit font-semibold text-white text-lg mt-2">Chat & Finalize</h3>
            <p className="text-xs text-gray-400 mt-3 leading-relaxed">
              Connect with lenders or buyers on campus, ask questions, negotiate rentals, and book item handovers.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-darkCard border border-darkBorder p-8 rounded-2xl flex flex-col items-center text-center group hover:border-indigo-500/30 transition-all">
            <div className="w-14 h-14 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center rounded-2xl group-hover:scale-105 transition-transform">
              <Shield className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-indigo-400 mt-6 tracking-wide">03</span>
            <h3 className="font-outfit font-semibold text-white text-lg mt-2">Pay & Collect</h3>
            <p className="text-xs text-gray-400 mt-3 leading-relaxed">
              Complete payments securely via Razorpay, scan secure QR codes for verification, and trade item safely.
            </p>
          </div>
        </div>
      </section>

      {/* Popular Categories Grid */}
      <section className="max-w-7xl mx-auto px-6 py-10 w-full border-t border-darkBorder/50 z-10">
        <div className="flex items-center justify-between">
          <h2 className="font-outfit text-2xl font-bold text-white">Popular Categories</h2>
          {selectedCategory !== 'All' && (
            <button
              onClick={() => setSelectedCategory('All')}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
            >
              Clear Filter
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 mt-8">
          {categories.map((cat, index) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.name;
            return (
              <button
                key={index}
                onClick={() => setSelectedCategory(isSelected ? 'All' : cat.name)}
                className={`border rounded-2xl p-5 flex flex-col items-center gap-3 transition-all ${
                  isSelected
                    ? 'bg-indigo-600/10 border-indigo-500 text-white shadow-purple-glow'
                    : 'bg-darkCard/50 border-darkBorder text-gray-400 hover:border-indigo-500/30 hover:text-white'
                }`}
              >
                <Icon className={`w-6 h-6 ${isSelected ? 'text-indigo-400' : 'text-gray-400'}`} />
                <span className="text-xs font-medium truncate max-w-full">
                  {cat.label || cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recently Added Section */}
      <section className="max-w-7xl mx-auto px-6 py-10 w-full z-10">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-outfit text-2xl font-bold text-white">Recently Added</h2>
          <Link to={user ? "/dashboard" : "/login"} className="text-sm font-semibold text-indigo-400 hover:text-indigo-300">
            View all
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-darkCard border border-darkBorder h-[380px] rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-darkCard border border-darkBorder rounded-2xl p-12 text-center text-gray-400">
            No items listed in this category yet. Be the first to list one!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* CTA Sign Up Banner */}
      <section id="about-us" className="max-w-7xl mx-auto px-6 py-12 w-full z-10">
        <div className="bg-gradient-to-r from-indigo-900/40 via-purple-900/30 to-indigo-900/40 border border-indigo-500/20 rounded-3xl p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
          {/* Subtle inside glowing shape */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-indigo-500/10 blur-[80px] pointer-events-none" />

          <div className="space-y-3 max-w-lg relative z-10 text-center md:text-left">
            <h3 className="font-outfit text-3xl font-extrabold text-white">Ready to list your item?</h3>
            <p className="text-gray-300 text-sm leading-relaxed">
              Join thousands of students already using SwapNest to share books, tools, laptops, and gear. Safe, verified, and strictly within your campus.
            </p>
          </div>

          <Link
            to={user ? "/dashboard" : "/register"}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-3.5 rounded-full transition-all shadow-purple-glow relative z-10 whitespace-nowrap shrink-0"
          >
            Sign Up Now
          </Link>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Home;
