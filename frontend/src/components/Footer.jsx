import React from 'react';
import { Link } from 'react-router-dom';
import SwapNestLogo from './SwapNestLogo';
import { Instagram, MessageSquare, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#05060C] border-t border-darkBorder pt-16 pb-8 px-6 md:px-12 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
        {/* Brand Description */}
        <div className="md:col-span-2">
          <SwapNestLogo className="h-10" />
          <p className="mt-4 text-sm text-gray-400 max-w-sm leading-relaxed">
            The campus marketplace for students to buy, sell, and rent items within their college. Share resources, build trust, and save money.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-sm font-semibold text-white tracking-wider uppercase">Quick Links</h4>
          <ul className="mt-4 space-y-2">
            <li>
              <Link to="/" className="text-sm text-gray-400 hover:text-white transition-colors">
                Browse Items
              </Link>
            </li>
            <li>
              <a href="#how-it-works" className="text-sm text-gray-400 hover:text-white transition-colors">
                How It Works
              </a>
            </li>
            <li>
              <Link to="/requests" className="text-sm text-gray-400 hover:text-white transition-colors">
                My Orders
              </Link>
            </li>
            <li>
              <Link to="/requests" className="text-sm text-gray-400 hover:text-white transition-colors">
                Messages
              </Link>
            </li>
          </ul>
        </div>

        {/* Support Links */}
        <div>
          <h4 className="text-sm font-semibold text-white tracking-wider uppercase">Support</h4>
          <ul className="mt-4 space-y-2">
            <li>
              <span className="text-sm text-gray-400 hover:text-white transition-colors cursor-pointer">
                Help Center
              </span>
            </li>
            <li>
              <span className="text-sm text-gray-400 hover:text-white transition-colors cursor-pointer">
                Contact Us
              </span>
            </li>
            <li>
              <span className="text-sm text-gray-400 hover:text-white transition-colors cursor-pointer">
                Terms & Conditions
              </span>
            </li>
            <li>
              <span className="text-sm text-gray-400 hover:text-white transition-colors cursor-pointer">
                Privacy Policy
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-darkBorder/50 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Copyright */}
        <p className="text-xs text-gray-500">
          &copy; {new Date().getFullYear()} SwapNest. All rights reserved.
        </p>

        {/* Social Icons */}
        <div className="flex items-center gap-4">
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-8 h-8 rounded-full bg-darkCard border border-darkBorder flex items-center justify-center text-gray-400 hover:text-indigo-400 transition-colors"
          >
            <Instagram className="w-4 h-4" />
          </a>
          <a
            href="https://discord.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-8 h-8 rounded-full bg-darkCard border border-darkBorder flex items-center justify-center text-gray-400 hover:text-indigo-400 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
          </a>
          <a
            href="mailto:support@swapnest.com"
            className="w-8 h-8 rounded-full bg-darkCard border border-darkBorder flex items-center justify-center text-gray-400 hover:text-indigo-400 transition-colors"
          >
            <Mail className="w-4 h-4" />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
