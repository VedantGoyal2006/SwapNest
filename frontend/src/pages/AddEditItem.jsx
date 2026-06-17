import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import API from '../utils/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Plus, Image, Trash2, ArrowLeft, Layers, MapPin, AlertCircle } from 'lucide-react';

const AddEditItem = () => {
  const { id } = useParams();
  const isEditMode = !!id;
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Books');
  const [rentalFee, setRentalFee] = useState('');
  const [securityDeposit, setSecurityDeposit] = useState('');
  const [location, setLocation] = useState('');
  const [images, setImages] = useState([]); // Base64 arrays
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (isEditMode) {
      const fetchItemDetails = async () => {
        try {
          setFetching(true);
          const { data } = await API.get(`/items/${id}`);
          if (data.success) {
            const { item } = data;
            setTitle(item.title);
            setDescription(item.description);
            setCategory(item.category);
            setRentalFee(item.rentalFee);
            setSecurityDeposit(item.securityDeposit);
            setLocation(item.location);
            setImages(item.images);
          }
        } catch (err) {
          setError('Failed to fetch item details.');
        } finally {
          setFetching(false);
        }
      };
      fetchItemDetails();
    }
  }, [id, isEditMode]);

  // Handle image conversion to base64
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages((prev) => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  // Remove uploaded image preview
  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (images.length === 0) {
      setError('Please upload at least one image of the item.');
      return;
    }

    setLoading(true);

    const payload = {
      title,
      description,
      category,
      rentalFee: Number(rentalFee),
      securityDeposit: Number(securityDeposit),
      location,
      images,
    };

    try {
      let res;
      if (isEditMode) {
        res = await API.put(`/items/${id}`, payload);
      } else {
        res = await API.post('/items', payload);
      }

      if (res.data.success) {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save item details.');
    } finally {
      setLoading(false);
    }
  };

  const categoriesList = [
    'Books',
    'Calculators',
    'Lab Equipment',
    'Sports Gear',
    'Electronics',
    'Hostel Essentials',
    'Others',
  ];

  if (fetching) {
    return (
      <div className="min-h-screen bg-darkBg flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-darkBg flex flex-col">
      <Navbar />

      <main className="max-w-3xl mx-auto px-6 py-10 w-full flex-1 animate-fade-in">
        {/* Back Link */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {/* Title */}
        <h1 className="font-outfit text-3xl font-bold text-white mb-1">
          {isEditMode ? 'Edit Listing' : 'List a New Item'}
        </h1>
        <p className="text-gray-400 text-xs mb-8">
          Fill in the details below to make your item available to other students on campus.
        </p>

        {error && (
          <div className="mb-6 flex items-center gap-2 bg-red-950/40 border border-red-500/20 text-red-300 text-xs p-4.5 rounded-xl">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-darkCard border border-darkBorder rounded-2xl p-6 space-y-4">
            
            {/* Title */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">Item Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Sony A7 III DSLR Camera"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-[#12131A] text-gray-200 px-4 py-3 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-sm transition-all"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">Description</label>
              <textarea
                required
                rows={4}
                placeholder="Describe the condition of the item, what is included, any rules, etc."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[#12131A] text-gray-200 px-4 py-3 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-sm transition-all resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Category</label>
                <div className="relative">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-[#12131A] text-gray-200 pl-4 pr-10 py-3 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-sm transition-all appearance-none cursor-pointer"
                  >
                    {categoriesList.map((cat, idx) => (
                      <option key={idx} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <Layers className="absolute right-3 top-3.5 w-4 h-4 text-gray-500 pointer-events-none" />
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Pickup Location (Hostel / Room)</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tagore Hostel, Room 305"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-[#12131A] text-gray-200 pl-10 pr-4 py-3 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-sm transition-all"
                  />
                  <MapPin className="absolute left-3 top-3.5 w-4.5 h-4.5 text-gray-500" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Rental Fee */}
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Rental Fee (₹ / day)</label>
                <input
                  type="number"
                  required
                  min={0}
                  placeholder="Set to 0 if lending for free"
                  value={rentalFee}
                  onChange={(e) => setRentalFee(e.target.value)}
                  className="w-full bg-[#12131A] text-gray-200 px-4 py-3 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-sm transition-all"
                />
              </div>

              {/* Security Deposit */}
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">Refundable Security Deposit (₹)</label>
                <input
                  type="number"
                  required
                  min={0}
                  placeholder="Set to 0 if not required"
                  value={securityDeposit}
                  onChange={(e) => setSecurityDeposit(e.target.value)}
                  className="w-full bg-[#12131A] text-gray-200 px-4 py-3 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-sm transition-all"
                />
              </div>
            </div>
          </div>

          {/* Image Upload Box */}
          <div className="bg-darkCard border border-darkBorder rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-white">Upload Photos</h3>
            <p className="text-[11px] text-gray-400">Add up to 4 high-quality photos. First image will be the cover photo.</p>
            
            {/* Previews grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {images.map((img, idx) => (
                <div key={idx} className="relative aspect-square rounded-xl overflow-hidden bg-black border border-darkBorder">
                  <img src={img} alt="Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute top-1.5 right-1.5 bg-red-500 hover:bg-red-600 text-white p-1 rounded-full transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {/* Upload Trigger button */}
              {images.length < 4 && (
                <label className="aspect-square border-2 border-dashed border-darkBorder hover:border-indigo-500/50 rounded-xl flex flex-col items-center justify-center gap-1.5 cursor-pointer bg-darkBg/50 hover:bg-white/5 transition-all text-gray-400 hover:text-white">
                  <Plus className="w-5 h-5" />
                  <span className="text-[10px] font-medium">Add Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl text-sm transition-colors shadow-purple-glow"
          >
            {loading ? 'Saving details...' : isEditMode ? 'Update Listing' : 'Publish Listing'}
          </button>
        </form>
      </main>

      <Footer />
    </div>
  );
};

export default AddEditItem;
