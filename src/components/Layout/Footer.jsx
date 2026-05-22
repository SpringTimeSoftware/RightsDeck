import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-blue-100 py-4">
      <div className="max-w-screen-2xl mx-auto px-8">
        <div className="bg-gray-900 rounded-2xl px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-sm text-gray-400">
            &copy; {new Date().getFullYear()} Spring Time Software Solutions.
            All rights reserved.
          </span>
          <div className="flex items-center gap-4 text-sm text-gray-400">
            <Link
              to="/privacy-policy"
              className="hover:text-white transition-colors duration-200"
            >
              Privacy Policy
            </Link>
            <span className="text-gray-600">|</span>
            <Link
              to="/terms-and-conditions"
              className="hover:text-white transition-colors duration-200"
            >
              Terms and Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
