import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, CheckCircle2 } from 'lucide-react';

const ItemCard = ({ item }) => {
  const {
    _id,
    title,
    rentalFee,
    securityDeposit,
    location,
    images,
    owner,
    category,
  } = item;

  const displayImage = images && images[0] ? images[0] : 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600';

  return (
    <div className="bg-darkCard border border-darkBorder rounded-2xl overflow-hidden hover:border-indigo-500/50 hover:shadow-purple-glow transition-all group flex flex-col h-full animate-fade-in">
      {/* Item Image with status badges */}
      <div className="relative pt-[70%] bg-zinc-900 overflow-hidden">
        <img
          src={displayImage}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Rent badge */}
        <span className="absolute top-3 left-3 bg-indigo-600/90 text-white font-semibold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md">
          RENT
        </span>
        {/* Category tag */}
        <span className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-gray-300 text-[10px] px-2.5 py-1 rounded-md">
          {category}
        </span>
      </div>

      {/* Item Details */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-outfit font-semibold text-white group-hover:text-indigo-400 transition-colors text-base line-clamp-1">
          {title}
        </h3>

        {/* Pricing */}
        <div className="mt-2 flex items-baseline gap-1 text-white">
          <span className="text-lg font-bold">₹{rentalFee}</span>
          <span className="text-xs text-gray-400">/ day</span>
          {securityDeposit > 0 && (
            <span className="text-xs text-gray-500 ml-2">
              (Dep: ₹{securityDeposit})
            </span>
          )}
        </div>

        {/* Location & Details */}
        <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-400">
          <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <span className="truncate">{location}</span>
        </div>

        <hr className="border-darkBorder my-3.5" />

        {/* Owner Details */}
        <div className="mt-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            {owner?.avatar ? (
              <img
                src={owner.avatar}
                alt={owner.name}
                className="w-6 h-6 rounded-full object-cover"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-indigo-950 flex items-center justify-center text-[10px] text-indigo-300 font-bold border border-indigo-500/20">
                {owner?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
            <div className="flex items-center gap-1">
              <span className="text-xs text-gray-300 font-medium truncate max-w-[100px]">
                {owner?.name || 'Owner'}
              </span>
              {/* Verified Seller Blue Tick */}
              {(owner?.trustScore ?? 100) >= 90 && (
                <CheckCircle2 className="w-3.5 h-3.5 fill-blue-500 stroke-darkCard text-white shrink-0" />
              )}
            </div>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-1 text-amber-400 text-xs">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            <span className="font-semibold text-gray-300">
              {owner?.trustScore ? (owner.trustScore / 20).toFixed(1) : '5.0'}
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link
            to={`/items/${_id}`}
            className="col-span-2 text-center bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-xl text-xs transition-colors"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ItemCard;
