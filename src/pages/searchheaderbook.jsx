import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Loader from "../components/loder";
import LayoutWithSidebar from "../components/Layout/LayoutWithSidebar";
import { fetchHomePageSearchData } from "../services/api";

const SearchHeaderbook = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const urlParams = new URLSearchParams(location.search);
  const rawSearchText =
    urlParams.get("q") || location.state?.BookCodeFromHeader || "";
  const rawSearchType =
    urlParams.get("type") || location.state?.searchType || "ALL";
  const payloadFromState = location.state?.payload || null;
  const searchText = rawSearchText.trim();

  const normalizeType = (value) =>
    (value || "").toString().trim().toLowerCase();
  const mapSearchType = (value) => {
    switch (normalizeType(value)) {
      case "search all":
      case "all":
        return "ALL";
      case "title":
        return "TITLE";
      case "author":
        return "AUTHOR";
      case "publisher":
        return "PUBLISHER";
      case "isbn":
        return "ISBN";
      case "release date":
      case "releasedate":
        return "RELEASEDATE";
      case "category":
        return "CATEGORY";
      default:
        return "ALL";
    }
  };

  const webSearchType = mapSearchType(rawSearchType);
  const displaySearchText =
    (payloadFromState?.websearchText || "").trim() || searchText;

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const resolveImageUrl = (book) => {
    const raw =
      book?.ImagePath ||
      book?.ImgPath ||
      book?.ImageURL ||
      book?.ImageUrl ||
      book?.Thumbnail ||
      book?.CoverImage ||
      book?.Cover ||
      "";
    const value = String(raw || "").trim();
    if (!value) return "https://placehold.co/160x208?text=No+Image";
    if (value.startsWith("http://") || value.startsWith("https://")) return value;
    return `https://apiisbndata.cloudpub.in${value}`;
  };

  const fetchBooksByPublisher = async () => {
    setLoading(true);
    try {
      const params =
        payloadFromState ||
        {
          websearchtype: webSearchType,
          TitleCategoryID: "",
          accessCode: "",
          iBranchID: 9,
          iCompanyID: 1,
          OtherCountry: "INDIA",
          PageNumber: 1,
          PageSize: 100,
          websearchText: searchText,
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

      if (!params?.websearchText && params?.websearchtype !== "CATEGORY") {
        setBooks([]);
        setLoading(false);
        return;
      }

      const response = await fetchHomePageSearchData(params);
      let result = Array.isArray(response) ? response : [];

      if (params.websearchtype === "ISBN") {
        const target = (params.websearchText || "").trim().toLowerCase();
        result = result.filter((book) => {
          const isbnValue = String(book?.ISBN || "").trim().toLowerCase();
          const productValue = String(book?.ProductID || "").trim().toLowerCase();
          return isbnValue === target || productValue === target;
        });
      }

      if (
        !result ||
        result.length === 0 ||
        (result.length === 1 && result[0]?.Result?.toLowerCase() === "failed")
      ) {
        Swal.fire({
          icon: "warning",
          title: "No Books Found",
          text: "No books found for the given search.",
          confirmButtonColor: "#4f46e5",
        }).then((res) => {
          if (res.isConfirmed || res.isDismissed) {
            navigate("/");
          }
        });
        return;
      }

      setBooks(result);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Fetch Failed",
        text: "Could not load books.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooksByPublisher();
  }, [searchText, webSearchType, payloadFromState]);

  const handleBookClick = (book) => {
    const bookCode = book.ProductID || book.ISBN;
    if (bookCode) {
      navigate(`/book-details/${bookCode}`, { state: { book } });
    } else {
      Swal.fire({ icon: "error", title: "Missing Book Code",
        text: "This book doesn't have a valid ProductID or ISBN.", confirmButtonColor: "#4f46e5" });
    }
  };

  if (loading) {
    return (
      <LayoutWithSidebar>
        <div className="flex justify-center items-center py-24">
          <Loader />
        </div>
      </LayoutWithSidebar>
    );
  }

  return (
    <LayoutWithSidebar>
      <div className="space-y-4">

        {/* ── Hero ── */}
        <div className="bg-white rounded-2xl px-7 py-6 shadow-sm">
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.16em] text-indigo-600 mb-2">
            Search Results
          </span>
          <h1 className="text-2xl font-black text-gray-900 mb-1">
            {displaySearchText ? `"${displaySearchText}"` : "Results"}
          </h1>
          <p className="text-sm text-gray-400">
            {books.length} title{books.length !== 1 ? "s" : ""} found
            {webSearchType !== "ALL" && (
              <span className="ml-2 text-indigo-500 font-semibold">· {webSearchType}</span>
            )}
          </p>
        </div>

        {/* ── Grid ── */}
        <div className="bg-white rounded-2xl px-7 py-6 shadow-sm">
          {books.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {books.map((book, index) => {
                const title     = book.BookName || book.Title || "Untitled";
                const author    = book.Author || "";
                const publisher = book.Publisher || book.PublisherName || "";
                const imgUrl    = resolveImageUrl(book);

                return (
                  <div
                    key={index}
                    onClick={() => handleBookClick(book)}
                    className="group cursor-pointer flex flex-col rounded-3xl bg-white shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-indigo-300 hover:-translate-y-1"
                  >
                    {/* Cover */}
                    <div className="relative bg-gradient-to-br from-gray-100 to-gray-200 aspect-[2/2.2] overflow-hidden rounded-t-3xl">
                      <img
                        src={imgUrl}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                        onError={(e) => { e.currentTarget.style.display = "none"; }}
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 rounded-t-3xl" />
                    </div>

                    {/* Info */}
                    <div className="px-3 py-3 flex flex-col gap-1 flex-1">
                      <p className="text-[13px] font-bold text-gray-900 line-clamp-2 leading-snug">
                        {title}
                      </p>
                      {author && (
                        <p className="text-[11px] text-gray-500 line-clamp-1">{author}</p>
                      )}
                      {publisher && (
                        <span className="mt-1 self-start text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full line-clamp-1">
                          {publisher}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-sm font-semibold text-gray-400">No books found</p>
            </div>
          )}
        </div>

      </div>
    </LayoutWithSidebar>
  );
};

export default SearchHeaderbook;
