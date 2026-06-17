import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ItemCard from '../components/ItemCard';
import { useAuth } from '../context/AuthContext';
import { Bookmark, Bell, Plus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

const Wishlist = () => {
  const { user } = useAuth();
  
  const [wishlistItems, setWishlistItems] = useState([]);
  const [alertCategories, setAlertCategories] = useState([]);
  const [alertKeywords, setAlertKeywords] = useState([]);
  const [newKeyword, setNewKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const categoriesList = [
    'Books',
    'Calculators',
    'Lab Equipment',
    'Sports Gear',
    'Electronics',
    'Hostel Essentials',
    'Others',
  ];

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/wishlist');
      if (data.success && data.wishlist) {
        setWishlistItems(data.wishlist.items || []);
        setAlertCategories(data.wishlist.alertCategories || []);
        setAlertKeywords(data.wishlist.alertKeywords || []);
      }
    } catch (err) {
      console.error('Error fetching wishlist:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleToggleCategory = (categoryName) => {
    setAlertCategories((prev) =>
      prev.includes(categoryName)
        ? prev.filter((cat) => cat !== categoryName)
        : [...prev, categoryName]
    );
  };

  const handleAddKeyword = (e) => {
    e.preventDefault();
    if (newKeyword.trim() && !alertKeywords.includes(newKeyword.trim().toLowerCase())) {
      setAlertKeywords((prev) => [...prev, newKeyword.trim().toLowerCase()]);
      setNewKeyword('');
    }
  };

  const handleRemoveKeyword = (indexToRemove) => {
    setAlertKeywords((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSaveAlerts = async () => {
    setUpdating(true);
    setSuccess('');
    setError('');

    try {
      const { data } = await API.put('/wishlist/alerts', {
        alertCategories,
        alertKeywords,
      });

      if (data.success) {
        setSuccess('Alert preferences updated successfully!');
      }
    } catch (err) {
      setError('Failed to update alert preferences.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-darkBg flex flex-col">
      <Navbar />

      <main className="max-w-4xl mx-auto px-6 py-10 w-full flex-1 animate-fade-in space-y-8">
        <h1 className="font-outfit text-3xl font-bold text-white">My Wishlist & Alerts</h1>
        <p className="text-gray-400 text-xs">
          Manage saved items and configure automated notification rules for new listings.
        </p>

        {success && (
          <div className="flex items-center gap-2 bg-green-950/40 border border-green-500/20 text-green-300 text-xs p-3.5 rounded-xl">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 bg-red-950/40 border border-red-500/20 text-red-300 text-xs p-3.5 rounded-xl">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Section 1: Saved Items Grid */}
        <section className="space-y-4">
          <h2 className="font-outfit text-xl font-bold text-white flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-indigo-400" />
            Bookmarked Items
          </h2>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[1].map((n) => (
                <div key={n} className="bg-darkCard h-72 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : wishlistItems.length === 0 ? (
            <div className="bg-darkCard border border-darkBorder rounded-2xl p-12 text-center text-gray-400 text-xs">
              No bookmarked items. Explore listings and tap bookmark.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {wishlistItems.map((item) => (
                <ItemCard key={item._id} item={item} />
              ))}
            </div>
          )}
        </section>

        {/* Section 2: Automated Alerts Panel */}
        <section className="bg-darkCard border border-darkBorder rounded-3xl p-6 space-y-6">
          <h2 className="font-outfit text-xl font-bold text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-indigo-400" />
            Instant Availability Alerts
          </h2>
          <p className="text-gray-400 text-xs leading-normal">
            Select the categories or type in search keywords you want to monitor. When another student lists a matching item, you will be notified immediately in real-time.
          </p>

          <hr className="border-darkBorder" />

          {/* 1. Category Alerts checkboxes */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-gray-300 uppercase tracking-wider">Monitor Categories</h3>
            <div className="flex flex-wrap gap-2.5">
              {categoriesList.map((cat, idx) => {
                const isSelected = alertCategories.includes(cat);
                return (
                  <button
                    key={idx}
                    onClick={() => handleToggleCategory(cat)}
                    className={`text-xs px-4 py-2 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-indigo-600/10 border-indigo-500 text-white font-medium'
                        : 'bg-darkBg border-darkBorder text-gray-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-darkBorder" />

          {/* 2. Keyword input and badges */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-gray-300 uppercase tracking-wider">Monitor Keywords</h3>
            
            <form onSubmit={handleAddKeyword} className="flex gap-2 max-w-md">
              <input
                type="text"
                placeholder="e.g. calculator, cycle, kettle"
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
                className="flex-1 bg-[#12131A] text-white px-4 py-2 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-xs"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 rounded-xl text-xs flex items-center gap-1 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Keyword
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {alertKeywords.length === 0 ? (
                <span className="text-xs text-gray-500 font-light">No keywords monitored yet.</span>
              ) : (
                alertKeywords.map((kw, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 bg-white/5 border border-darkBorder text-gray-300 text-xs px-3 py-1.5 rounded-xl"
                  >
                    {kw}
                    <button
                      type="button"
                      onClick={() => handleRemoveKeyword(index)}
                      className="text-gray-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>

          <hr className="border-darkBorder" />

          {/* 3. Save alerts */}
          <button
            onClick={handleSaveAlerts}
            disabled={updating}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold px-6 py-2.5 rounded-xl transition-all shadow-purple-glow"
          >
            {updating ? 'Saving preferences...' : 'Save Alert Settings'}
          </button>

        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Wishlist;
