import React from 'react';

const SwapNestLogo = ({ className = "h-8", iconOnly = false }) => {
  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Sleek, Modern Geometric Nested Loop Logo */}
      <svg
        viewBox="0 0 100 100"
        className="w-8 h-8 filter drop-shadow-[0_0_8px_rgba(99,102,241,0.4)]"
      >
        <defs>
          {/* Glowing Purple/Indigo Gradient */}
          <linearGradient id="logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="50%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>

        {/* Outer concentric stylized ring */}
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          stroke="url(#logo-grad)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="180 60"
        />

        {/* Inner nested ring */}
        <circle
          cx="50"
          cy="50"
          r="25"
          fill="none"
          stroke="url(#logo-grad)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="80 40"
          transform="rotate(45 50 50)"
        />

        {/* Core glowing nucleus */}
        <circle
          cx="50"
          cy="50"
          r="10"
          fill="url(#logo-grad)"
          className="animate-pulse"
        />
      </svg>
      
      {!iconOnly && (
        <span className="font-outfit font-extrabold text-xl tracking-tight text-white">
          Swap<span className="text-indigo-400">Nest</span>
        </span>
      )}
    </div>
  );
};

export default SwapNestLogo;
