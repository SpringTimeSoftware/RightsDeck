import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Loader from "../components/loder";
import { usePageLoader } from "../hooks/usePageLoader";
import LayoutWithSidebar from "../components/Layout/LayoutWithSidebar";
import { fetchHomePageSearchData } from "../services/api";

const PublisherDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  //  States for category filters
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [error, setError] = useState("");

  //  Fetch books by publisher ID
  const fetchBooksByPublisher = async () => {
    setLoading(true);
    try {
      const params = {
        websearchtype: "ALL",
        TitleCategoryID: "",
        iBranchID: 9,
        iCompanyID: 1,
        OtherCountry: "INDIA",
        PageNumber: 1,
        PageSize: 100,
        websearchText: "",
        Searchsubjectlist: "",
        SearchsubjectlistID: "",
        PublisherID: id,
        AuthorID: "",
        LanguageID: "",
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
            const response = await fetchHomePageSearchData(params);


      const result = Array.isArray(response) ? response : [];

      if (result.length === 0) {
        Swal.fire({
          icon: "warning",
          title: "No Books Found",
          text: "This publisher has no books listed.",
          confirmButtonColor: "#9333ea",
        });
      }

      setBooks(result);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Fetch Failed",
        text: "Could not load books for this publisher.",
        confirmButtonColor: "#9333ea",
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle category checkbox change
  const handleCheckboxChange = (label) => {
    if (selectedCategories.includes(label)) {
      setSelectedCategories(
        selectedCategories.filter((item) => item !== label)
      );
    } else {
      setSelectedCategories([...selectedCategories, label]);
    }
  };

  //  Reset filters
  const handleResetFilters = () => {
    setCategoryFilter("");
    setSelectedCategories([]);
    setFilteredCategories(categories);
  };

  //  Live filter categories as user types
  useEffect(() => {
    if (categoryFilter.trim() === "") {
      setFilteredCategories(categories);
    } else {
      setFilteredCategories(
        categories.filter((cat) =>
          cat.CategoryDesc.toLowerCase().includes(categoryFilter.toLowerCase())
        )
      );
    }
  }, [categoryFilter, categories]);

  useEffect(() => {
    fetchBooksByPublisher();
  }, [id]);
  const isLoading = usePageLoader(1000); // 1 second

  if (isLoading) {
    return <Loader />;
  }

  const publisherName = books[0]?.Publisher || books[0]?.PublisherName || `Publisher #${id}`;

  const handleBookClick = (book) => {
    const bookCode = book.ProductID || book.ISBN;
    if (bookCode) {
      navigate(`/book-details/${bookCode}`, { state: { book } });
    } else {
      Swal.fire({
        icon: "error",
        title: "Missing Book Code",
        text: "This book doesn't have a valid ProductID or ISBN.",
        confirmButtonColor: "#071428",
      });
    }
  };

  return (
    <LayoutWithSidebar>
      <div className="space-y-4">

        {/* ── Hero Card ── */}
        <div className="bg-white rounded-2xl px-7 py-6 shadow-sm">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-[0.16em] text-indigo-600 mb-2">
                Publisher Directory
              </span>
              <h1 className="text-2xl font-black text-gray-900 leading-tight mb-1">
                {loading ? "Loading..." : publisherName}
              </h1>
              {!loading && (
                <p className="text-sm text-gray-400">
                  {books.length} book{books.length !== 1 ? "s" : ""} listed
                </p>
              )}
            </div>
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900 transition"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </button>
          </div>
        </div>

        {/* ── Loading ── */}
        {loading && (
          <div className="bg-white rounded-2xl px-7 py-12 shadow-sm text-center">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-gray-400 font-medium">Loading books...</p>
          </div>
        )}

        {/* ── Book Grid ── */}
        {!loading && books.length > 0 && (
          <div className="bg-white rounded-2xl px-7 py-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-gray-400">
                All Books
              </span>
              <span className="text-xs font-bold text-gray-400">{books.length} titles</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {books.map((book, index) => {
                const imgSrc = book.ImagePath
                  ? `https://apiisbndata.cloudpub.in${book.ImagePath}`
                  : book.Image1 || book.ImgPath || null;

                return (
                  <div
                    key={index}
                    onClick={() => handleBookClick(book)}
                    className="group cursor-pointer"
                  >
                    {/* Cover */}
                    <div className="relative overflow-hidden rounded-xl bg-gray-50 border border-gray-100 mb-3 aspect-[3/4]">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={book.BookName || "Book"}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <svg className="w-8 h-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                        </div>
                      )}
                      {/* Hover overlay */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
                        <span className="opacity-0 group-hover:opacity-100 bg-white text-[#071428] text-[11px] font-black px-3 py-1.5 rounded-full transition-all duration-200">
                          View Details
                        </span>
                      </div>
                    </div>

                    {/* Info */}
                    <div>
                      <p className="text-[13px] font-bold text-gray-900 leading-snug mb-1 line-clamp-2 group-hover:text-indigo-700 transition">
                        {book.BookName || "Untitled"}
                      </p>
                      {book.Author && (
                        <p className="text-[11px] text-gray-400 truncate">{book.Author}</p>
                      )}
                      {book.PublishYear && (
                        <p className="text-[10px] text-gray-300 mt-0.5">{book.PublishYear}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Empty state ── */}
        {!loading && books.length === 0 && (
          <div className="bg-white rounded-2xl px-7 py-16 shadow-sm text-center">
            <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-4">
              <svg className="w-5 h-5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <p className="text-sm font-bold text-gray-400">No books available</p>
            <p className="text-xs text-gray-300 mt-1">This publisher has no books listed yet</p>
          </div>
        )}

      </div>
    </LayoutWithSidebar>
  );
};

export default PublisherDetails;
