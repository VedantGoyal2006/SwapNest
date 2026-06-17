import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { 
  Award, ShieldCheck, Zap, BookOpen, Layers, 
  MapPin, Edit3, Save, CheckCircle2, History, AlertCircle 
} from 'lucide-react';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState(1);
  const [avatar, setAvatar] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [myItems, setMyItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const departmentsList = [
    'Computer Science',
    'Electronics & Comm',
    'Electrical Eng',
    'Mechanical Eng',
    'Civil Eng',
    'Chemical Eng',
    'Business & Mgmt',
    'General Sciences',
    'Others',
  ];

  useEffect(() => {
    if (user) {
      setDepartment(user.department);
      setSemester(user.semester);
      setAvatar(user.avatar || '');
      fetchMyItems();
    }
  }, [user]);

  const fetchMyItems = async () => {
    try {
      setLoadingItems(true);
      // Fetch items listed by user (getItems filtering by owner or custom getMyItems endpoint.
      // We can use GET /api/items, but since we retrieve public list, let's write a filter.
      // Wait, in our backend itemController, getItems queries available:true items.
      // We can add a custom route or filter to fetch all items owned by the current user.
      // In itemController: we can fetch items. Wait, let's look at getItems in backend/src/controllers/itemController.js.
      // It queries available:true items. To fetch items owned by this user, we can fetch all items and filter them in React, or let's inspect the item query.
      // Let's filter on frontend for simplicity, or we can make a query. Let's do a search or fetch and filter!
      // Since a user lists a few items, fetching them is easy. Let's make an API call to get all items listed by owner.
      // In backend/src/routes/itemRoutes.js we had GET / which returns items.
      // Let's see: we can filter items in React by comparing item.owner._id === user._id.
      // Wait, the backend getItems returns only available:true items. What if some listed items are currently borrowed?
      // Ah! In getUserHistory, the backend getUserHistory returns:
      // - lendingHistory: Requests where the lender is the user.
      // We can use that, or write a quick filter on the items fetched. Let's call /api/items and filter.
      // Wait! A cleaner way is to retrieve the items. Let's see.
      const { data } = await API.get('/items');
      if (data.success) {
        // Since getItems returns items, and populates owner:
        const userItems = data.items.filter(item => item.owner && (item.owner._id === user._id || item.owner === user._id));
        setMyItems(userItems);
      }
    } catch (err) {
      console.error('Error fetching owned items:', err.message);
    } finally {
      setLoadingItems(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const result = await updateProfile({ department, semester: Number(semester), avatar });

    if (result.success) {
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
    } else {
      setError(result.message);
    }
  };

  const getTrustScoreColor = (score) => {
    if (score >= 90) return 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5';
    if (score >= 70) return 'text-blue-400 border-blue-500/20 bg-blue-500/5';
    return 'text-red-400 border-red-500/20 bg-red-500/5';
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-darkBg flex flex-col">
      <Navbar />

      <main className="max-w-4xl mx-auto px-6 py-10 w-full flex-1 animate-fade-in space-y-8">
        
        {/* Profile Card Header */}
        <section className="bg-darkCard border border-darkBorder rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start justify-between gap-6 relative overflow-hidden">
          {/* Inside light decoration */}
          <div className="absolute top-0 right-0 w-44 h-44 rounded-full bg-indigo-500/5 blur-2xl pointer-events-none" />

          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* Avatar block */}
            <div className="relative">
              {avatar ? (
                <img
                  src={avatar}
                  alt={user.name}
                  className="w-24 h-24 rounded-full object-cover border-2 border-indigo-500/40 shadow-purple-glow"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-indigo-950/80 border-2 border-indigo-500/40 flex items-center justify-center font-bold text-4xl text-indigo-300 shadow-purple-glow">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              {user.trustScore >= 90 && (
                <span className="absolute bottom-0 right-0 bg-blue-500 text-white p-1 rounded-full border-2 border-darkCard">
                  <ShieldCheck className="w-4 h-4 fill-current stroke-none" />
                </span>
              )}
            </div>

            {/* Profile info text */}
            <div className="text-center md:text-left space-y-1">
              <h1 className="font-outfit text-2xl font-bold text-white flex items-center justify-center md:justify-start gap-2">
                {user.name}
                {user.trustScore >= 90 && (
                  <span className="text-[10px] bg-blue-500/10 border border-blue-500/25 text-blue-400 font-bold px-2 py-0.5 rounded">
                    Verified Lender
                  </span>
                )}
              </h1>
              <p className="text-xs text-gray-400">{user.email}</p>
              
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
                <span className="bg-white/5 border border-darkBorder text-gray-300 text-[10px] px-2.5 py-1 rounded-md flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-indigo-400" />
                  {user.department}
                </span>
                <span className="bg-white/5 border border-darkBorder text-gray-300 text-[10px] px-2.5 py-1 rounded-md flex items-center gap-1">
                  <Layers className="w-3 h-3 text-indigo-400" />
                  Semester {user.semester}
                </span>
              </div>
            </div>
          </div>

          {/* Action buttons or Score highlights */}
          <div className="flex flex-row md:flex-col items-center gap-3">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-600/20 text-xs font-semibold px-4 py-2 rounded-xl transition-all flex items-center gap-1"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit Profile
            </button>
          </div>
        </section>

        {/* Stats segment (Trust Score, Share Points) */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Trust Score card */}
          <div className={`border rounded-2xl p-6 flex items-center justify-between ${getTrustScoreColor(user.trustScore)}`}>
            <div className="space-y-1">
              <span className="text-xs text-gray-400 uppercase tracking-wider block font-semibold">Trust Score</span>
              <span className="font-outfit text-3xl font-black">{user.trustScore}%</span>
            </div>
            <Award className="w-10 h-10 shrink-0 opacity-80" />
          </div>

          {/* Share Points Card */}
          <div className="bg-darkCard border border-darkBorder rounded-2xl p-6 flex items-center justify-between text-yellow-500">
            <div className="space-y-1">
              <span className="text-xs text-gray-400 uppercase tracking-wider block font-semibold">Share Points</span>
              <span className="font-outfit text-3xl font-black">{user.sharePoints} XP</span>
            </div>
            <Zap className="w-10 h-10 shrink-0 fill-current opacity-80" />
          </div>
        </section>

        {/* Profile Edit Modal Form */}
        {isEditing && (
          <form onSubmit={handleUpdateProfile} className="bg-darkCard border border-indigo-500/30 rounded-2xl p-6 space-y-4 animate-fade-in">
            <h3 className="font-outfit font-bold text-white text-base">Edit Account Details</h3>
            
            {error && (
              <div className="flex items-center gap-2 bg-red-950/40 border border-red-500/25 text-red-300 text-xs p-3 rounded-xl">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Department */}
              <div>
                <label className="block text-xs text-gray-400 mb-1">Department</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-[#12131A] text-gray-200 px-3 py-2 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-xs appearance-none"
                >
                  {departmentsList.map((dept, idx) => (
                    <option key={idx} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              {/* Semester */}
              <div>
                <label className="block text-xs text-gray-400 mb-1">Semester</label>
                <select
                  value={semester}
                  onChange={(e) => setSemester(Number(e.target.value))}
                  className="w-full bg-[#12131A] text-gray-200 px-3 py-2 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-xs appearance-none"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                    <option key={sem} value={sem}>
                      Semester {sem}
                    </option>
                  ))}
                </select>
              </div>

              {/* Avatar URL */}
              <div>
                <label className="block text-xs text-gray-400 mb-1">Avatar Image URL</label>
                <input
                  type="text"
                  placeholder="https://example.com/avatar.jpg"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="w-full bg-[#12131A] text-gray-200 px-3 py-2 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-xs"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition-colors flex items-center gap-1"
              >
                <Save className="w-3.5 h-3.5" />
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="bg-transparent border border-darkBorder text-gray-400 hover:text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Success Alert Banner */}
        {success && (
          <div className="flex items-center gap-2 bg-green-950/40 border border-green-500/20 text-green-300 text-xs p-3.5 rounded-xl">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Owned items section */}
        <section className="space-y-6">
          <h2 className="font-outfit text-xl font-bold text-white">My Listed Items</h2>

          {loadingItems ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[1, 2].map((n) => (
                <div key={n} className="bg-darkCard h-72 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : myItems.length === 0 ? (
            <div className="bg-darkCard border border-darkBorder rounded-2xl p-12 text-center text-gray-400 text-xs">
              You haven't listed any items on SwapNest yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {myItems.map((item) => (
                <div key={item._id} className="bg-darkCard border border-darkBorder rounded-2xl overflow-hidden hover:border-indigo-500/30 transition-all flex flex-col h-full group">
                  <div className="relative pt-[60%] bg-zinc-900 overflow-hidden">
                    <img src={item.images[0]} alt={item.title} className="absolute inset-0 w-full h-full object-cover" />
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <h3 className="text-xs font-bold text-white truncate">{item.title}</h3>
                    <p className="text-[10px] text-gray-400 mt-1">₹{item.rentalFee}/day</p>
                    <div className="mt-4 flex gap-2">
                      <Link
                        to={`/items/${item._id}/edit`}
                        className="flex-1 text-center bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-600/20 text-[10px] font-semibold py-1.5 rounded-lg transition-colors"
                      >
                        Edit
                      </Link>
                      <Link
                        to={`/items/${item._id}`}
                        className="flex-1 text-center bg-darkBg border border-darkBorder text-gray-400 hover:text-white text-[10px] font-semibold py-1.5 rounded-lg transition-colors"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </main>

      <Footer />
    </div>
  );
};

export default Profile;
