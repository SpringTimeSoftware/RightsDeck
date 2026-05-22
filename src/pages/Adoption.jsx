import React, { useState } from "react";

const Adoption = () => {
  const [selectedClass, setSelectedClass] = useState("All");

  const books = [
    {
      id: 1,
      title: "Mathematics Part 1",
      class: "Class 8",
      condition: "Good",
      image: "https://images.unsplash.com/photo-1512820790803-83ca734da794",
    },
    {
      id: 2,
      title: "Science Explorer",
      class: "Class 7",
      condition: "Like New",
      image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f",
    },
    {
      id: 3,
      title: "English Grammar",
      class: "Class 9",
      condition: "Used",
      image: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d",
    },
    {
      id: 4,
      title: "History of India",
      class: "Class 8",
      condition: "Good",
      image: "https://images.unsplash.com/photo-1519681393784-d120267933ba",
    },
  ];

  const filteredBooks =
    selectedClass === "All"
      ? books
      : books.filter((b) => b.class === selectedClass);

  return (
    <div className="bg-blue-100 px-6 py-10">

      {/* TITLE */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-[#204a84]">
          Adopt a Book 📚
        </h1>
        <p className="mt-3 text-gray-600">
          Give books a second life and support education.
        </p>
      </div>

      {/* FILTER BUTTONS */}
      <div className="flex justify-center gap-4 mb-10 flex-wrap">
        {["All", "Class 7", "Class 8", "Class 9"].map((cls) => (
          <button
            key={cls}
            onClick={() => setSelectedClass(cls)}
            className={`px-5 py-2 rounded-full text-sm font-medium transition ${
              selectedClass === cls
                ? "bg-[#204a84] text-white"
                : "bg-white border border-gray-300 hover:bg-gray-100"
            }`}
          >
            {cls}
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
                {book.class} • Condition: {book.condition}
              </p>

              <button className="mt-5 w-full bg-[#204a84] text-white py-2 rounded-lg hover:bg-[#17365f] transition">
                Adopt Now
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* EMPTY STATE */}
      {filteredBooks.length === 0 && (
        <div className="text-center mt-12 text-gray-500">
          No books available in this category.
        </div>
      )}
    </div>
  );
};

export default Adoption;