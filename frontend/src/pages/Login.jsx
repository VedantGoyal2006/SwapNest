import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SwapNestLogo from '../components/SwapNestLogo';
import { Mail, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';

const Login = () => {
  const { login, user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }

    // Check query params for verified email status or google auth errors
    const params = new URLSearchParams(location.search);
    if (params.get('verified') === 'true') {
      setInfo('Email verified successfully! You can now log in.');
    }
    if (params.get('error') === 'google_auth_failed') {
      setError('Google authentication failed. Please try again.');
    }
  }, [user, navigate, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  const handleGoogleLogin = () => {
    // Redirect to backend passport Google OAuth trigger
    const authUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '/api/auth/google') : 'http://localhost:5000/api/auth/google';
    window.location.href = authUrl;
  };

  return (
    <div className="min-h-screen bg-darkBg flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background glow circle */}
      <div className="absolute w-[500px] h-[500px] bg-indigo-500/10 blur-[120px] rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

      {/* Brand Header */}
      <div className="mb-8 z-10">
        <SwapNestLogo className="h-12 text-2xl" />
      </div>

      {/* Form Container */}
      <div className="w-full max-w-md bg-darkCard border border-darkBorder rounded-3xl p-8 shadow-2xl z-10 animate-fade-in">
        <h2 className="font-outfit text-2xl font-bold text-white text-center">Welcome Back</h2>
        <p className="text-gray-400 text-xs text-center mt-1">Log in to your verified student account</p>

        {/* Message alerts */}
        {error && (
          <div className="mt-4 flex items-center gap-2 bg-red-950/40 border border-red-500/20 text-red-300 text-xs p-3 rounded-xl">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {info && (
          <div className="mt-4 flex items-center gap-2 bg-green-950/40 border border-green-500/20 text-green-300 text-xs p-3 rounded-xl">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{info}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {/* Email field */}
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">College Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="e.g. rahul@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#12131A] text-gray-200 pl-10 pr-4 py-3 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-sm transition-all"
              />
              <Mail className="absolute left-3 top-3.5 w-4.5 h-4.5 text-gray-500" />
            </div>
          </div>

          {/* Password field */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs text-gray-400">Password</label>
              <Link to="/forgot-password" className="text-[10px] text-indigo-400 hover:text-indigo-300 transition-colors">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#12131A] text-gray-200 pl-10 pr-4 py-3 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-sm transition-all"
              />
              <Lock className="absolute left-3 top-3.5 w-4.5 h-4.5 text-gray-500" />
            </div>
          </div>

          {/* Login CTA */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl text-sm transition-colors shadow-purple-glow mt-2"
          >
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        {/* OR Separator */}
        <div className="relative my-6 flex items-center justify-center">
          <div className="absolute w-full border-t border-darkBorder" />
          <span className="bg-darkCard px-3 text-[10px] text-gray-500 uppercase relative z-10">or continue with</span>
        </div>

        {/* Google OAuth Login Button */}
        <button
          onClick={handleGoogleLogin}
          className="w-full bg-white hover:bg-gray-100 text-gray-800 font-semibold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-3"
        >
          {/* Flat Google logo */}
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.69c-.29 1.5-.14 3.01-3.92 5.56v4.61h6.33c3.7-3.4 5.64-8.4 5.64-14.02z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-6.33-4.91c-1.76 1.18-4 1.88-7.96 1.88-6.12 0-11.3-4.14-13.15-9.71H.23v5.07C3.68 21.05 12 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.7 14.35A14.28 14.28 0 0 1 5.4 12c0-.82.14-1.62.4-2.35V4.58H1.15A11.96 11.96 0 0 0 0 12c0 2.7.9 5.2 2.45 7.42l4.4-3.77-.15-1.3z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43C17.96 1.19 15.24 0 12 0 6.3 0 1.15 4.58 1.15 4.58l4.55 3.77C7.55 2.7 12 4.75 12 4.75z"
            />
          </svg>
          Google Workspace
        </button>

        {/* Register navigation link */}
        <p className="text-center text-xs text-gray-400 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-medium">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
