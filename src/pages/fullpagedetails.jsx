import React, { useState } from "react";
import { useLocation, Link } from "react-router-dom";
import Loader  from "../components/loder";
import {usePageLoader }  from "../hooks/usePageLoader";
import { useIsAuthenticated } from "../store/hooks";


const Details = () => {
  const location = useLocation();
  const books = location.state?.books || [];

  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [showZoom, setShowZoom] = useState(false);

  // Get login status from Redux
  const isLoggedIn = useIsAuthenticated();
  const isLoggedOut = !isLoggedIn;

  const handleMouseMove = (e) => {
    const { top, left, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.pageX - left - window.pageXOffset) / width) * 100;
    const y = ((e.pageY - top - window.pageYOffset) / height) * 100;
    setZoomPos({ x, y });
  };
 const isLoading = usePageLoader(1500); // 1.5 seconds

if (isLoading) {
  return <Loader />;
}

  return (
    <div className="flex items-center justify-center px-4 py-12 bg-blue-100 ml-12">
      <div className="w-full max-w-7xl">
        {books.length > 0 ? (
          books.map((book, index) => (
            <div
              key={index}
              className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start mb-16"
            >
              {/* Book Image with Lens Zoom */}
              <div
                className="relative w-[350px] h-[500px] overflow-hidden border rounded-lg"
                onMouseMove={handleMouseMove}
                onMouseEnter={() => setShowZoom(true)}
                onMouseLeave={() => setShowZoom(false)}
              >
                <img
                  src={book.ImgPath}
                  alt={book.TitleName || "Book Image"}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.target.src =
                      "https://via.placeholder.com/350x500?text=No+Image";
                  }}
                />

                {/* Zoomed area */}
                {showZoom && (
                  <div className="absolute top-0 left-full ml-4 w-[350px] h-[500px] border rounded-lg overflow-hidden shadow-lg z-50 bg-white">
                    <img
                      src={book.ImgPath}
                      alt="Zoomed"
                      className="w-full h-full object-contain transform scale-[2.5]"
                      style={{
                        transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                      }}
                      onError={(e) => {
                        e.target.src =
                          "https://via.placeholder.com/350x500?text=No+Image";
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Book Details */}
              <div className="text-gray-800 space-y-4 text-base">
                <h2 className="text-3xl font-bold text-black mb-6">
                  {book.BookName || "Untitled Book"}
                </h2>

                <p><strong>Book Code:</strong> {book.CourseID || "N/A"}</p>
                <p><strong>Book Name:</strong> {book.BookName || "N/A"}</p>

                {isLoggedOut && (
                  <div className="bg-white border-2 border-purple-600 rounded-xl p-4 text-center shadow-md mb-4">
                    <h3 className="text-md font-semibold text-gray-800 mb-2">
                      Want to see full book details?
                    </h3>
                    <p className="text-gray-600 mb-3">
                      Sign up to access complete information on over{" "}
                      <span className="font-semibold">43 million books</span>.
                    </p>
                    <Link
                      to="/Registration"
                      className="inline-block bg-purple-700 hover:bg-purple-800 text-white font-bold py-2 px-6 rounded-xl transition-all duration-200"
                    >
                      Register Now
                    </Link>
                  </div>
                )}

                <table
                  className={`w-full text-sm rounded-xl border transition-all duration-300 ${
                    isLoggedOut
                      ? "bg-gray-100 blur-sm text-gray-400"
                      : "bg-white"
                  }`}
                >
                  <tbody>
                    <tr>
                      <td className="font-semibold py-2 px-4 w-1/3">
                        Sale Price:
                      </td>
                      <td className="py-2 px-4">
                        {book.SalePrice || "Login to view"}
                      </td>
                    </tr>
                    <tr>
                      <td className="font-semibold py-2 px-4">Author:</td>
                      <td className="py-2 px-4">
                        {book.Author || "Login to view"}
                      </td>
                    </tr>
                    <tr>
                      <td className="font-semibold py-2 px-4">PublisherID:</td>
                      <td className="py-2 px-4">
                        {book.PublisherID || "Login to view"}
                      </td>
                    </tr>
                    <tr>
                      <td className="font-semibold py-2 px-4">ISBN:</td>
                      <td className="py-2 px-4">
                        {book.ISBN || "Login to view"}
                      </td>
                    </tr>
                    <tr>
                      <td className="font-semibold py-2 px-4">Displaysubject:</td>
                      <td className="py-2 px-4">
                        {book.Displaysubject || "Login to view"}
                      </td>
                    </tr>
                    <tr>
                      <td className="font-semibold py-2 px-4">Special Discount:</td>
                      <td className="py-2 px-4">
                        {book.DiscountPrice || "Login to view"}
                      </td>
                    </tr>
                    <tr>
                      <td className="font-semibold py-2 px-4">Closing BalStatus:</td>
                      <td className="py-2 px-4">
                        {book.ClosingBalStatus || "Login to view"}
                      </td>
                    </tr>
                    <tr>
                      <td className="font-semibold py-2 px-4">PublisherName</td>
                      <td className="py-2 px-4">
                        {book.PublisherName || "Login to view"}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-600 text-lg font-medium mt-6 text-center">
            No book data found.
          </p>
        )}
      </div>
    </div>
  );
};

export default Details;
