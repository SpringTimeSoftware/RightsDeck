import React, { useEffect, useRef, useState } from "react";
import { FaArrowUp } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Loader from "../components/loder";
import { usePageLoader } from "../hooks/usePageLoader";
import useSelectedCategory from "../hooks/useSelectedCategory";
import { fetchHomePageSearchData } from "../services/api";
import LayoutWithSidebar from "../components/Layout/LayoutWithSidebar";

const fetchBooksWithState = async (categoryIds, setBookLoading, setError) => {
  setBookLoading(true);
  setError("");
  const allBooks = [];

  try {
    for (const catId of categoryIds) {
      const params = {
        websearchtype: "ALL",
        TitleCategoryID: catId,
        iBranchID: 9,
        iCompanyID: 1,
        OtherCountry: "INDIA",
        PageNumber: 1,
        PageSize: 20,
        websearchText: "",
        Searchsubjectlist: "",
        SearchsubjectlistID: "",
        PublisherID: "",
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

      const data = await fetchHomePageSearchData(params);
      const bookList = Array.isArray(data) ? data : data?.data || [];
      allBooks.push(...bookList);
    }
  } catch (error) {
    setError("Failed to fetch books for some categories.");
  } finally {
    setBookLoading(false);
  }

  return allBooks;
};

const booksCache = new Map();
let inFlightBooksKey = "";

const ListBook = () => {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [error, setError] = useState("");
  const [selectedCategoryIds] = useSelectedCategory();
  const [showScroll, setShowScroll] = useState(false);
  const [bookLoading, setBookLoading] = useState(false);
  const lastCategoryKeyRef = useRef("");
  const isFetchingBooksRef = useRef(false);

  useEffect(() => {
    const key = [...selectedCategoryIds].sort().join("|");
    if (key === lastCategoryKeyRef.current) return;
    lastCategoryKeyRef.current = key;

    if (!key) {
      setBooks([]);
      return;
    }

    if (booksCache.has(key)) {
      setBooks(booksCache.get(key));
      return;
    }

    if (inFlightBooksKey === key) return;
    inFlightBooksKey = key;

    const loadBooks = async () => {
      if (isFetchingBooksRef.current) return;
      isFetchingBooksRef.current = true;
      try {
        const data = await fetchBooksWithState(
          selectedCategoryIds,
          setBookLoading,
          setError
        );
        booksCache.set(key, data);
        setBooks(data);
      } finally {
        isFetchingBooksRef.current = false;
        inFlightBooksKey = "";
      }
    };

    loadBooks();
  }, [selectedCategoryIds]);

  useEffect(() => {
    const handleScroll = () => setShowScroll(window.scrollY > 300);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const enrichBookWithCategory = (book) => {
    const fallbackID = selectedCategoryIds[0] || null;
    return {
      ...book,
      TitleCategoryID: fallbackID,
    };
  };

  const isLoading = usePageLoader(1000);
  if (isLoading) {
    return <Loader />;
  }

  return (
    <LayoutWithSidebar>
      <div className="min-h-screen flex flex-col justify-between bg-gray-100">
        <section className="w-full p-4">
          <h1 className="text-2xl font-bold mb-4">Book List</h1>
          {bookLoading ? (
            <p>Loading books...</p>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : books.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {books
                .filter((book) => {
                  const raw =
                    book?.ImagePath ||
                    book?.ImgPath ||
                    book?.ImageURL ||
                    book?.ImageUrl ||
                    book?.Thumbnail ||
                    book?.CoverImage ||
                    book?.Cover ||
                    "";
                  return String(raw || "").trim().length > 0;
                })
                .map((book, idx) => {
                const enrichedBook = enrichBookWithCategory(book);
                const title = (book.Title || book.BookName || "").trim();
                const author = (book.Author || "").trim();
                const isbn = (book.ISBN || "").trim();
                const imagePath =
                  book?.ImagePath ||
                  book?.ImgPath ||
                  book?.ImageURL ||
                  book?.ImageUrl ||
                  book?.Thumbnail ||
                  book?.CoverImage ||
                  book?.Cover ||
                  "";
                const imageUrl = String(imagePath || "").startsWith("http")
                  ? imagePath
                  : `https://apiisbndata.cloudpub.in${imagePath}`;

                return (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden border border-gray-200 transform hover:-translate-y-1"
                  >
                    <div
                      className="relative bg-gray-100 cursor-pointer"
                      onClick={() =>
                        navigate(`/book-details/${book.ISBN}`, {
                          state: {
                            book: enrichedBook,
                            selectedCategoryID: enrichedBook.TitleCategoryID,
                          },
                        })
                      }
                    >
                      <img
                        src={imageUrl}
                        alt={book.Title || "Book Cover"}
                        className="w-full h-64 object-contain p-4 transition-transform duration-300 hover:scale-105"
                        onError={(e) => {
                          e.currentTarget.src =
                            "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='256'%3E%3Crect width='100%25' height='100%25' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%236b7280' font-size='16'%3ENo%20Image%3C/text%3E%3C/svg%3E";
                        }}
                      />

                      {book.SalePrice && (
                        <div className="absolute top-3 right-3 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-md">
                          ₹{book.SalePrice}
                        </div>
                      )}
                    </div>

                    <div className="p-5 space-y-2">
                      {title && (
                        <h3 className="text-lg font-bold text-gray-800 line-clamp-2 min-h-[3.5rem]">
                          {title}
                        </h3>
                      )}

                      {author && (
                        <p className="text-sm text-gray-700">
                          <strong>Author:</strong> {author}
                        </p>
                      )}
                      {isbn && (
                        <p className="text-sm text-gray-700">
                          <strong>ISBN:</strong> {isbn}
                        </p>
                      )}

                      {book.Publisher && (
                        <p className="text-sm text-gray-700">
                          <strong>Publisher:</strong> {book.Publisher}
                        </p>
                      )}
                      {book.BookCategoryDesc && (
                        <div className="inline-block text-xs font-medium bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full border border-indigo-200">
                          {book.BookCategoryDesc}
                        </div>
                      )}

                      <button
                        onClick={() =>
                          navigate(`/book-details/${book.ISBN}`, {
                            state: {
                              book: enrichedBook,
                              selectedCategoryID: enrichedBook.TitleCategoryID,
                            },
                          })
                        }
                        className="mt-4 w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-2 px-4 rounded-xl transition duration-300 shadow hover:shadow-lg hover:-translate-y-0.5"
                      >
                        Show Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-600">Please select a Book Category.</p>
          )}
        </section>

        {showScroll && (
          <button
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 z-50 bg-black text-white p-3 rounded-full shadow-lg hover:bg-gray-800"
            aria-label="Scroll to top"
          >
            <FaArrowUp />
          </button>
        )}
      </div>
    </LayoutWithSidebar>
  );
};

export default ListBook;
