// src/components/pages/SectionDetailPage.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Loader from "../components/loder";
import LayoutWithSidebar from "../components/Layout/LayoutWithSidebar";
import { usePageLoader } from "../hooks/usePageLoader";

import j1 from "../assets/j1.jpg";
import j2 from "../assets/j2.jpg";
import j3 from "../assets/j3.jpg";
import j4 from "../assets/j4.jpg";
import j5 from "../assets/j5.jpg";
import j6 from "../assets/j6.jpg";
import j7 from "../assets/j7.jpg";
import j8 from "../assets/j8.jpg";
import j9 from "../assets/j9.jpg";
import j10 from "../assets/j10.jpg";
import j11 from "../assets/j11.jpg";
import { fetchHomePageSearchData } from "../services/api";

const sections = [
  { id: 1, img: j1, text: "Noida Children’s Book Fair...", description: "Explore children's books from India to the world." },
  { id: 2, img: j2, text: "Editor's Selection...", description: "Best books handpicked by our editors." },
  { id: 3, img: j3, text: "2024 Special Edition...", description: "Special edition on the India Book Bank." },
  { id: 4, img: j4, text: "Summer's Mystery...", description: "Spine-chilling stories perfect for summer." },
  { id: 5, img: j5, text: "Top Picks for Teens...", description: "Books every teen should read this year." },
  { id: 6, img: j6, text: "Women Writers...", description: "Celebrating powerful voices of Indian women authors." },
  { id: 7, img: j7, text: "Make Manga a Culture!", description: "Explore Indian perspectives in manga culture." },
  { id: 8, img: j8, text: "Scent of Japan...", description: "Discover the cultural blend of India and Japan." },
  { id: 9, img: j9, text: "Cat Feature...", description: "Because cats are always by our side." },
  { id: 10, img: j10, text: "Bologna Book Fair...", description: "Creative titles from India featured at Bologna." },
  { id: 11, img: j11, text: "Health & Beauty...", description: "Books to help your mind and body stay fit." },
];

const getAuthor = (book) => {
  const raw = book.AuthorName || book.Author || "";
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toUpperCase() === "NA" || trimmed.toUpperCase() === "N/A") {
    return "Unknown Author";
  }
  return trimmed;
};

const SectionDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const section = sections.find((s) => s.id === parseInt(id));
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const booksPerPage = 20;
  const [totalRecords, setTotalRecords] = useState(0);

  const isLoading = usePageLoader(1500); // Loader shown for 100ms initially

  useEffect(() => {
    fetchBooksByPublisher();
  }, [currentPage]);

  const fetchBooksByPublisher = async () => {
    setLoading(true);
    try {
      const params = {
        websearchtype: "ALL",
        TitleCategoryID: "",
        iBranchID: 9,
        iCompanyID: 1,
        OtherCountry: "INDIA",
        PageNumber: currentPage,
        PageSize: booksPerPage,
        websearchText: "",
        Searchsubjectlist: "",
        SearchsubjectlistID: "",
        PublisherID: "",
        AuthorID: "",
        LanguageID: "English",
        Edition: "",
        SearchSubsubjectlistID: "",
        TitleSubCategoryID: "",
        PublishYear: "",
        Binding: "",
        TotalRecord: 0,
        Sortby: "",
        sortingAcenDesc: "",
        SiteName: "",
        SchoolCode: "",
        MinPrice: "0",
        MaxPrice: "10000",
        ExcludeOutofStock: false,
        InterestAgeGroup: "",
        BookClass: "",
        BookMedium: "",
        CourseID: "",
        ClassID: "",
      };

      const data = await fetchHomePageSearchData(params);
      const result = Array.isArray(data) ? data : data?.data || [];

      if (result.length === 0) {
        Swal.fire({
          icon: "warning",
          title: "No Books Found",
          text: "No samples available at the moment.",
          confirmButtonColor: "#9333ea",
        });
      }

      setBooks(result);

      //  Fix for total record
      const total = data?.TotalRecord || data?.data?.TotalRecord || 100;
      setTotalRecords(total);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Fetch Failed",
        text: "Could not load books.",
        confirmButtonColor: "#9333ea",
      });
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(totalRecords / booksPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!section) {
    return (
      <LayoutWithSidebar>
        <div className="text-center text-red-500 p-10">Section not found</div>
      </LayoutWithSidebar>
    );
  }

  if (isLoading) {
    return <Loader />;
  }

  return (
    <LayoutWithSidebar>
      <div>
        <img
          src={section.img}
          alt="Section"
          className="w-full h-56 rounded-xl mb-6 object-cover"
        />

        {loading ? (
          <div className="text-center text-lg text-gray-600 mt-8">
            Loading books...
          </div>
        ) : (
          <>
            <div className="mt-8">
              <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow-sm">
                <thead className="bg-gray-400 text-gray-700">
                  <tr>
                    <th className="py-2 px-4 border-b text-left">Image</th>
                    <th className="py-2 px-4 border-b text-left">Title</th>
                    <th className="py-2 px-4 border-b text-left">Author</th>
                    <th className="py-2 px-4 border-b text-left">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {books.map((book, index) => {
                    const imageUrl =`https://apiisbndata.cloudpub.in${book.ImagePath}` || `https://apiisbndata.cloudpub.in${book.ImgPath}` ||
                                                        "https://via.placeholder.com/160x208?text=No+Image"
                    const bookCode = book.ProductID || book.ISBN;

                    return (
                      <tr key={index} className="hover:bg-gray-50 transition">
                        <td className="py-2 px-4 border-b">
                          <img
                            src={imageUrl}
                            alt={book.Title || "Book"}
                            className="h-32 w-28 object-cover rounded"
                          />
                        </td>
                        <td className="py-2 px-4 border-b font-medium">
                          {book.Title || "Untitled"}
                        </td>
                        <td className="py-2 px-4 border-b">
                          {getAuthor(book)}
                        </td>
                        <td className="py-2 px-4 border-b">
                          <button
                            onClick={() => {
                              if (bookCode) {
                                navigate(`/book-details/${bookCode}`, {
                                  state: { book },
                                });
                              } else {
                                Swal.fire({
                                  icon: "error",
                                  title: "Missing Book Code",
                                  text: "This book doesn't have a valid ProductID or ISBN.",
                                  confirmButtonColor: "#9333ea",
                                });
                              }
                            }}
                            className="bg-purple-600 text-white px-3 py-1 rounded hover:bg-purple-700 transition"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Buttons */}
            <div className="flex justify-center mt-6 space-x-2 flex-wrap">
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => handlePageChange(i + 1)}
                  className={`px-3 py-1 rounded border ${
                    currentPage === i + 1
                      ? "bg-gray-600 text-white"
                      : "bg-white border-gray-600"
                  } hover:bg-gray-300 hover:text-white transition`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </LayoutWithSidebar>
  );
};

export default SectionDetailPage;
