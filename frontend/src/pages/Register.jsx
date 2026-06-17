import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SwapNestLogo from '../components/SwapNestLogo';
import { User, Mail, Lock, BookOpen, Layers, AlertCircle, CheckCircle2 } from 'lucide-react';

const Register = () => {
  const { register, user } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [semester, setSemester] = useState(1);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);

    const result = await register(name, email, password, department, semester);
    setLoading(false);

    if (result.success) {
      setInfo(result.message);
      // Clear inputs
      setName('');
      setEmail('');
      setPassword('');
    } else {
      setError(result.message);
    }
  };

  const handleGoogleLogin = () => {
    const authUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '/api/auth/google') : 'http://localhost:5000/api/auth/google';
    window.location.href = authUrl;
  };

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

  return (
    <div className="min-h-screen bg-darkBg flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute w-[500px] h-[500px] bg-indigo-500/10 blur-[120px] rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

      {/* Brand Header */}
      <div className="mb-6 z-10">
        <SwapNestLogo className="h-10" />
      </div>

      {/* Form Container */}
      <div className="w-full max-w-lg bg-darkCard border border-darkBorder rounded-3xl p-8 shadow-2xl z-10 animate-fade-in">
        <h2 className="font-outfit text-2xl font-bold text-white text-center">Create Account</h2>
        <p className="text-gray-400 text-xs text-center mt-1">Join SwapNest to share resources on campus</p>

        {/* Message alerts */}
        {error && (
          <div className="mt-4 flex items-center gap-2 bg-red-950/40 border border-red-500/20 text-red-300 text-xs p-3 rounded-xl">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {info && (
          <div className="mt-4 flex flex-col gap-1 bg-green-950/40 border border-green-500/20 text-green-300 text-xs p-3.5 rounded-xl">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="font-bold">Registration Successful!</span>
            </div>
            <p className="mt-1 leading-relaxed text-gray-300">{info}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#12131A] text-gray-200 pl-10 pr-4 py-3 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-sm transition-all"
                />
                <User className="absolute left-3 top-3.5 w-4.5 h-4.5 text-gray-500" />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">College Email (.edu / .ac.in)</label>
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Department */}
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Department</label>
              <div className="relative">
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-[#12131A] text-gray-200 pl-10 pr-4 py-3 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-sm transition-all appearance-none cursor-pointer"
                >
                  {departmentsList.map((dept, index) => (
                    <option key={index} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                <BookOpen className="absolute left-3 top-3.5 w-4.5 h-4.5 text-gray-500" />
              </div>
            </div>

            {/* Semester */}
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Current Semester</label>
              <div className="relative">
                <select
                  value={semester}
                  onChange={(e) => setSemester(Number(e.target.value))}
                  className="w-full bg-[#12131A] text-gray-200 pl-10 pr-4 py-3 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-sm transition-all appearance-none cursor-pointer"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                    <option key={sem} value={sem}>
                      Semester {sem}
                    </option>
                  ))}
                </select>
                <Layers className="absolute left-3 top-3.5 w-4.5 h-4.5 text-gray-500" />
              </div>
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Password</label>
            <div className="relative">
              <input
                type="password"
                required
                minLength={6}
                placeholder="Must be at least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#12131A] text-gray-200 pl-10 pr-4 py-3 rounded-xl border border-darkBorder focus:border-indigo-500 focus:outline-none text-sm transition-all"
              />
              <Lock className="absolute left-3 top-3.5 w-4.5 h-4.5 text-gray-500" />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl text-sm transition-colors shadow-purple-glow mt-4"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="relative my-6 flex items-center justify-center">
          <div className="absolute w-full border-t border-darkBorder" />
          <span className="bg-darkCard px-3 text-[10px] text-gray-500 uppercase relative z-10">or sign up with</span>
        </div>

        {/* Google Register */}
        <button
          onClick={handleGoogleLogin}
          className="w-full bg-white hover:bg-gray-100 text-gray-800 font-semibold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-3"
        >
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

        <p className="text-center text-xs text-gray-400 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">
            Log in here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
