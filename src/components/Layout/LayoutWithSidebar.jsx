import React from "react";
import CategorySidebar from "../CategorySidebar";

const LayoutWithSidebar = ({ children }) => {
  return (
    <div className="bg-blue-100">
      <div className="flex flex-col md:flex-row items-start gap-5 max-w-screen-2xl mx-auto px-8 py-6">
        <CategorySidebar />
        <main className="flex-1 min-w-0 w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

export default LayoutWithSidebar;
