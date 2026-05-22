import React, { useState } from "react";

const TopicBooks = () => {
  const [activeTopic, setActiveTopic] = useState("All");

  const books = [
    {
      id: 1,
      title: "Algebra Basics",
      topic: "Mathematics",
      class: "Class 8",
      image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f",
    },
    {
      id: 2,
      title: "Physics Fundamentals",
      topic: "Science",
      class: "Class 9",
      image: "https://images.unsplash.com/photo-1532012197267-da84d127e765",
    },
    {
      id: 3,
      title: "English Grammar Guide",
      topic: "English",
      class: "Class 7",
      image: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d",
    },
    {
      id: 4,
      title: "World History",
      topic: "Social Science",
      class: "Class 8",
      image: "https://images.unsplash.com/photo-1519681393784-d120267933ba",
    },
    {
      id: 5,
      title: "Geometry Master",
      topic: "Mathematics",
      class: "Class 9",
      image: "https://images.unsplash.com/photo-1516979187457-637abb4f9353",
    },
  ];

  const topics = ["All", "Mathematics", "Science", "English", "Social Science"];

  const filteredBooks =
    activeTopic === "All"
      ? books
      : books.filter((b) => b.topic === activeTopic);

  return (
    <div className="bg-blue-100 px-6 py-10">

      {/* TITLE */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-[#204a84]">
          Browse Books by Topic 📖
        </h1>
        <p className="mt-3 text-gray-600">
          Select a topic and explore available books.
        </p>
      </div>

      {/* TOPIC FILTER */}
      <div className="flex justify-center gap-4 mb-10 flex-wrap">
        {topics.map((topic) => (
          <button
            key={topic}
            onClick={() => setActiveTopic(topic)}
            className={`px-5 py-2 rounded-full text-sm font-medium transition ${
              activeTopic === topic
                ? "bg-[#204a84] text-white"
                : "bg-white border border-gray-300 hover:bg-gray-100"
            }`}
          >
            {topic}
          </button>
        ))}
      </div>

      {/* BOOK GRID */}
      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {filteredBooks.map((book) => (
          <div
            key={book.id}
            className="bg-white rounded-2xl shadow-md hover:shadow-xl transition duration-300 overflow-hidden group"
          >
            <div className="overflow-hidden">
              <img
                src={book.image}
                alt={book.title}
                className="h-52 w-full object-cover group-hover:scale-110 transition duration-500"
              />
            </div>

            <div className="p-5">
              <h3 className="text-lg font-semibold text-gray-800">
                {book.title}
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                {book.class} • {book.topic}
              </p>

              <button className="mt-5 w-full bg-[#204a84] text-white py-2 rounded-lg hover:bg-[#17365f] transition">
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* EMPTY STATE */}
      {filteredBooks.length === 0 && (
        <div className="text-center mt-12 text-gray-500">
          No books found in this topic.
        </div>
      )}
    </div>
  );
};

export default TopicBooks;