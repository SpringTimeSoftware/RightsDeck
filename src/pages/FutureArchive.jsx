// src/components/pages/My11SectionsPage.jsx
import React from "react";
import { Link } from "react-router-dom";
import j1 from '../assets/j1.jpg';
import j2 from '../assets/j2.jpg';
import j3 from '../assets/j3.jpg';
import j4 from '../assets/j4.jpg';
import j5 from '../assets/j5.jpg';
import j6 from '../assets/j6.jpg';
import j7 from '../assets/j7.jpg';
import j8 from '../assets/j8.jpg';
import j9 from '../assets/j9.jpg';
import j10 from '../assets/j10.jpg';
import j11 from '../assets/j11.jpg';

import LayoutWithSidebar from "../components/Layout/LayoutWithSidebar";

const sections = [
  { id: 1, img: j1, text: "Noida Children’s Book Fair..." },
  { id: 2, img: j2, text: "Editor's Selection..." },
  { id: 3, img: j3, text: "2024 Special Edition..." },
  { id: 4, img: j4, text: "Summer's Mystery..." },
  { id: 5, img: j5, text: "Top Picks for Teens..." },
  { id: 6, img: j6, text: "Women Writers..." },
  { id: 7, img: j7, text: "Make Manga a Culture!" },
  { id: 8, img: j8, text: "Scent of Japan..." },
  { id: 9, img: j9, text: "Cat Feature..." },
  { id: 10, img: j10, text: "Bologna Book Fair..." },
  { id: 11, img: j11, text: "Health & Beauty..." },
];

const My11SectionsPage = () => {
  return (
    <LayoutWithSidebar>
      <div className="p-6 max-w-7xl mx-auto bg-white min-h-screen">
        <h1 className="text-4xl font-bold text-center text-indigo-700 mb-12">Monthly Feature</h1>
        <div className="">
          {sections.map((section, index) => (
            <Link to={`/section/${section.id}`} key={index}>
              <section className="bg-gray-100 rounded-xl overflow-hidden shadow hover:shadow-lg transition duration-300 cursor-pointer">
                <div className="overflow-hidden">
                  <img
                    src={section.img}
                    alt={`Section ${index + 1}`}
                    className="w-full h-56 object-cover transition-transform duration-300 hover:scale-105 hover:brightness-110"
                  />
                </div>
                <div className="p-4">
                  <h2 className="text-lg font-semibold text-gray-800 hover:text-indigo-600 transition duration-200">
                    {section.text}
                  </h2>
                </div>
              </section>
            </Link>
          ))}
        </div>
      </div>
    </LayoutWithSidebar>
  );
};

export default My11SectionsPage;
