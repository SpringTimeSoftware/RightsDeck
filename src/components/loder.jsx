import React from 'react';
import { Loader2 } from 'lucide-react';

const Loader = () => {
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 flex items-center justify-center z-50">
      <div className="relative">
        {/* Background circles */}
        <div className="absolute inset-0 -m-4">
          <div className="w-30 h-30 bg-purple-600 rounded-full animate-ping opacity-20"></div>
        </div>
        <div className="absolute inset-0 -m-2">
          <div
            className="w-20 h-20 bg-indigo-700 rounded-full animate-ping opacity-30"
            style={{ animationDelay: '100ms' }}
          ></div>
        </div>

        {/* Main spinner */}
        {/* <div className="relative bg-white rounded-full p-6 shadow-lg">
          <Loader2 className="w-8 h-8 text--100 animate-spin" />
        </div> */}

        {/* Loading text */}
        <div className="mt-6 text-center">
          <p className="text-gray-500 font-medium animate-pulse">Loading...</p>
          <div className="mt-2 flex justify-center space-x-1">
            <div
              className="w-2 h-2 bg-indigo-300 rounded-full animate-bounce"
              style={{ animationDelay: '0ms' }}
            ></div>
            <div
              className="w-2 h-2 bg-indigo-100 rounded-full animate-bounce"
              style={{ animationDelay: '200ms' }}
            ></div>
            <div
              className="w-2 h-2 bg-indigo-100 rounded-full animate-bounce"
              style={{ animationDelay: '400ms' }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Loader;
