import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../utils/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { 
  ArrowLeft, MapPin, Star, Shield, Info, 
  Calendar, CheckCircle2, ChevronRight, Bookmark 
} from 'lucide-react';

const ItemDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImg, setActiveImg] = useState('');
  const [duration, setDuration] = useState(1);
  const [requesting, setRequesting] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    const fetchItemDetails = async () => {
      try {
        setLoading(true);
        const { data } = await API.get(`/items/${id}`);
        if (data.success) {
          setItem(data.item);
          setActiveImg(data.item.images[0] || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load item details.');
      } finally {
        setLoading(false);
      }
    };

    const checkWishlistStatus = async () => {
      if (!user) return;
      try {
        const { data } = await API.get('/wishlist');
        if (data.success && data.wishlist) {
          const isItemSaved = data.wishlist.items.some((item) => item._id === id);
          setWishlisted(isItemSaved);
        }
      } catch (err) {
        console.log('Error checking wishlist status:', err.message);
      }
    };

    fetchItemDetails();
    checkWishlistStatus();
  }, [id, user]);

  const handleToggleWishlist = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const { data } = await API.post(`/wishlist/toggle/${id}`);
      if (data.success) {
        setWishlisted(data.isWishlisted);
      }
    } catch (err) {
      console.error('Error toggling wishlist:', err.message);
    }
  };

  const handleBorrowRequest = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    
    setError('');
    setRequesting(true);

    try {
      const { data } = await API.post('/requests', {
        itemId: id,
        duration: Number(duration),
      });

      if (data.success) {
        navigate('/requests');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit borrow request.');
    } finally {
      setRequesting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-darkBg flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-darkBg flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-gray-400">
          <p className="text-lg">Item not found.</p>
          <Link to="/" className="text-indigo-400 hover:underline mt-2">Back to homepage</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const isOwner = user && item.owner._id === user._id;
  const rentalFeeTotal = item.rentalFee * duration;
  const totalAmount = rentalFeeTotal + item.securityDeposit;

  return (
    <div className="min-h-screen bg-darkBg flex flex-col">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10 w-full flex-1 animate-fade-in space-y-6">
        {/* Back Link */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to listings
        </button>

        {error && (
          <div className="flex items-center gap-2 bg-red-950/40 border border-red-500/20 text-red-300 text-xs p-4.5 rounded-xl">
            <Info className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Images Carousel */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-zinc-900 border border-darkBorder">
              <img src={activeImg} alt={item.title} className="w-full h-full object-cover" />
            </div>

            {/* Micro thumbnail slider */}
            <div className="flex gap-3 overflow-x-auto pb-2">
              {item.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImg(img)}
                  className={`w-20 h-16 rounded-xl overflow-hidden border bg-zinc-900 shrink-0 transition-all ${
                    activeImg === img ? 'border-indigo-500 scale-95 shadow-purple-glow' : 'border-darkBorder opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Item Information & Borrow Panel */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Header info */}
            <div className="bg-darkCard border border-darkBorder rounded-3xl p-6 space-y-4">
              <div className="flex justify-between items-start">
                <span className="bg-indigo-600/15 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-md">
                  {item.category}
                </span>
                <button
                  onClick={handleToggleWishlist}
                  className={`p-2 rounded-full border border-darkBorder transition-colors ${
                    wishlisted 
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' 
                      : 'bg-darkBg text-gray-400 hover:text-white'
                  }`}
                >
                  <Bookmark className="w-4 h-4 fill-current" />
                </button>
              </div>

              <h1 className="font-outfit text-2xl md:text-3xl font-extrabold text-white leading-tight">
                {item.title}
              </h1>

              {/* Price Tag */}
              <div className="flex items-baseline gap-1 text-white">
                <span className="text-3xl font-black">₹{item.rentalFee}</span>
                <span className="text-xs text-gray-400">/ day</span>
                {item.securityDeposit > 0 && (
                  <span className="text-xs text-gray-500 ml-3 bg-white/5 border border-darkBorder px-2.5 py-1 rounded-md">
                    Deposit: ₹{item.securityDeposit} (Refundable)
                  </span>
                )}
              </div>

              {/* Pickup location */}
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <MapPin className="w-4 h-4 text-indigo-400" />
                <span>Pickup Location: <span className="text-white font-medium">{item.location}</span></span>
              </div>

              <hr className="border-darkBorder" />

              {/* Description */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Lender Description</h4>
                <p className="text-xs text-gray-300 leading-relaxed font-light">{item.description}</p>
              </div>

              <hr className="border-darkBorder" />

              {/* Owner profile card */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {item.owner.avatar ? (
                    <img
                      src={item.owner.avatar}
                      alt={item.owner.name}
                      className="w-10 h-10 rounded-full object-cover border border-darkBorder"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-indigo-950 text-indigo-300 font-bold flex items-center justify-center text-sm border border-indigo-500/10">
                      {item.owner.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-semibold text-white">{item.owner.name}</span>
                      {item.owner.trustScore >= 90 && (
                        <CheckCircle2 className="w-4 h-4 fill-blue-500 stroke-darkCard text-white" />
                      )}
                    </div>
                    <span className="text-[10px] text-gray-400 block mt-0.5">
                      Dept: {item.owner.department} • Semester {item.owner.semester}
                    </span>
                  </div>
                </div>

                {/* Rating score */}
                <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-xl text-amber-400 text-xs font-semibold">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span>{(item.owner.trustScore / 20).toFixed(1)} / 5.0</span>
                </div>
              </div>
            </div>

            {/* Request Widget Panel */}
            <div className="bg-darkCard border border-darkBorder rounded-3xl p-6 space-y-4">
              <h3 className="font-outfit font-bold text-white text-sm">Borrow Request Calculator</h3>

              {isOwner ? (
                <div className="bg-indigo-950/20 border border-indigo-500/10 rounded-2xl p-4.5 text-center text-xs text-indigo-300 space-y-3">
                  <p>This is your listing. You cannot borrow your own item.</p>
                  <Link
                    to={`/items/${item._id}/edit`}
                    className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2 rounded-xl text-xs transition-colors"
                  >
                    Edit Listing Details
                  </Link>
                </div>
              ) : !item.availability ? (
                <div className="bg-red-950/30 border border-red-500/10 rounded-2xl p-4 text-center text-xs text-red-400">
                  This item is currently borrowed and unavailable.
                </div>
              ) : (
                <form onSubmit={handleBorrowRequest} className="space-y-4">
                  {/* Select Duration */}
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">Lending Duration (Days)</label>
                    <div className="relative">
                      <input
                        type="number"
                        required
                        min={1}
                        max={30}
                        value={duration}
                        onChange={(e) => setDuration(Math.max(1, Number(e.target.value)))}
                        className="w-full bg-[#12131A] text-white px-4 py-3 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-sm transition-all"
                      />
                      <Calendar className="absolute right-3.5 top-3.5 w-4.5 h-4.5 text-gray-500 pointer-events-none" />
                    </div>
                  </div>

                  {/* Summary Breakdown */}
                  <div className="bg-darkBg/60 border border-darkBorder rounded-xl p-3.5 space-y-2.5 text-xs">
                    <div className="flex justify-between text-gray-400">
                      <span>Rental Fee (₹{item.rentalFee} × {duration} days)</span>
                      <span className="text-white font-medium">₹{rentalFeeTotal}</span>
                    </div>
                    {item.securityDeposit > 0 && (
                      <div className="flex justify-between text-gray-400">
                        <span>Refundable Security Deposit</span>
                        <span className="text-white font-medium">₹{item.securityDeposit}</span>
                      </div>
                    )}
                    <hr className="border-darkBorder" />
                    <div className="flex justify-between text-sm font-bold text-white">
                      <span>Total Amount Payable</span>
                      <span className="text-indigo-400">₹{totalAmount}</span>
                    </div>
                  </div>

                  {/* Submit Request */}
                  <button
                    type="submit"
                    disabled={requesting}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl text-sm transition-colors shadow-purple-glow flex items-center justify-center gap-1.5"
                  >
                    {requesting ? 'Submitting request...' : 'Send Borrow Request'}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  
                  <div className="flex items-center gap-2 text-[10px] text-gray-400 leading-normal">
                    <Shield className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span>Lender must approve the request before you are asked to pay.</span>
                  </div>
                </form>
              )}
            </div>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ItemDetails;
