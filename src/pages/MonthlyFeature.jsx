import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import LayoutWithSidebar from "../components/Layout/LayoutWithSidebar";
import { useNavigate } from "react-router-dom";
import Loader from "../components/loder";
import { usePageLoader } from "../hooks/usePageLoader";
import { fetchHomePageSearchData } from "../services/api";
import { ArrowUp } from "lucide-react";

const BOOKS_PER_PAGE = 16;

const resolveImage = (book) => {
  const raw =
    book?.ImagePath || book?.Image1 || book?.ImgPath ||
    book?.ImageURL || book?.ImageUrl || book?.Thumbnail ||
    book?.CoverImage || book?.Cover || "";
  const v = String(raw || "").trim();
  if (!v) return null;
  if (v.startsWith("http://") || v.startsWith("https://")) return v;
  return `https://apiisbndata.cloudpub.in${v}`;
};

const getAuthor = (book) => {
  const raw = (book.AuthorName || book.Author || "").trim();
  return !raw || raw.toUpperCase() === "NA" || raw.toUpperCase() === "N/A" ? "" : raw;
};

const MonthlyFeature = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const navigate = useNavigate();
  const isLoading = usePageLoader(1000);

  useEffect(() => {
    const handleScroll = () => setShowScrollButton(window.scrollY > 300);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const data = await fetchHomePageSearchData({
        websearchtype: "ALL", TitleCategoryID: "", iBranchID: 9, iCompanyID: 1,
        OtherCountry: "INDIA", PageNumber: 1, PageSize: 100, websearchText: "",
        Searchsubjectlist: "", SearchsubjectlistID: "", PublisherID: "", AuthorID: "",
        LanguageID: "", Edition: "", SearchSubsubjectlistID: "", TitleSubCategoryID: "",
        PublishYear: "", Binding: "", TotalRecord: 0, Sortby: "Monthly", sortingAcenDesc: "DESC",
        SiteName: "", SchoolCode: "", MinPrice: "0", MaxPrice: "10000",
        ExcludeOutofStock: false, InterestAgeGroup: "", BookClass: "", BookMedium: "",
        CourseID: "", ClassID: "",
      });
      const result = Array.isArray(data) ? data : data?.data || [];
      if (result.length === 0) {
        Swal.fire({ icon: "warning", title: "No Books Found", text: "No monthly featured books at the moment.", confirmButtonColor: "#6366f1" });
      }
      setBooks(result);
    } catch {
      Swal.fire({ icon: "error", title: "Fetch Failed", text: "Could not load featured books.", confirmButtonColor: "#6366f1" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBooks(); }, []);

  const totalPages = Math.ceil(books.length / BOOKS_PER_PAGE);
  const paginatedBooks = books.slice((currentPage - 1) * BOOKS_PER_PAGE, currentPage * BOOKS_PER_PAGE);

  const handleBookClick = (book) => {
    const code = book.ISBN || book.ProductID;
    if (code) navigate(`/book-details/${code}`, { state: { book } });
    else Swal.fire({ icon: "error", title: "Missing ISBN", confirmButtonColor: "#6366f1" });
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (isLoading) return <Loader />;

  return (
    <LayoutWithSidebar>
      <div className="space-y-4">

        {/* ── Hero ── */}
        <div className="bg-white rounded-2xl px-7 py-6 shadow-sm">
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.16em] text-indigo-600 mb-2">
            Featured
          </span>
          <h1 className="text-2xl font-black text-gray-900 mb-1">Monthly Feature</h1>
          <p className="text-sm text-gray-400">
            Editor-picked titles this month — handpicked for rights buyers and publishers.
          </p>
        </div>

        {/* ── Content ── */}
        <div className="bg-white rounded-2xl px-7 py-6 shadow-sm">

          {/* Count bar */}
          <div className="flex items-center justify-between mb-5">
            <span className="text-sm font-bold text-gray-700">
              {books.length > 0 ? `${books.length} titles` : ""}
            </span>
            {totalPages > 1 && (
              <span className="text-xs text-gray-400">
                Page {currentPage} of {totalPages}
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
            </div>
          ) : paginatedBooks.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-sm font-semibold text-gray-400">No books available</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {paginatedBooks.map((book, idx) => {
                const imgUrl = resolveImage(book);
                const title = book.TitleName || book.BookName || book.Title || "Untitled";
                const author = getAuthor(book);
                const publisher = book.PublisherName || book.Publisher || "";

                return (
                  <div
                    key={book.ISBN || idx}
                    onClick={() => handleBookClick(book)}
                    className="group cursor-pointer flex flex-col rounded-3xl bg-white shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-indigo-300 hover:-translate-y-1"
                  >
                    {/* Cover */}
                    <div className="relative bg-gradient-to-br from-gray-100 to-gray-200 aspect-[2/2.2] overflow-hidden rounded-t-3xl">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                          onError={(e) => { e.currentTarget.style.display = "none"; }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs font-semibold tracking-wide">
                          No Image
                        </div>
                      )}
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
          )}

          {/* ── Pagination ── */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-1.5 mt-8 flex-wrap">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1.5 rounded-lg text-sm font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                ← Prev
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2)
                .reduce((acc, p, idx, arr) => {
                  if (idx > 0 && p - arr[idx - 1] > 1) acc.push("...");
                  acc.push(p);
                  return acc;
                }, [])
                .map((item, idx) =>
                  item === "..." ? (
                    <span key={`ellipsis-${idx}`} className="px-2 text-gray-400 text-sm">…</span>
                  ) : (
                    <button
                      key={item}
                      onClick={() => handlePageChange(item)}
                      className={`w-9 h-9 rounded-lg text-sm font-bold transition ${
                        currentPage === item
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 rounded-lg text-sm font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Scroll to top */}
      {showScrollButton && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-6 right-6 z-50 bg-black/70 hover:bg-black/90 text-white p-3 rounded-full shadow-lg transition"
          aria-label="Scroll to top"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </LayoutWithSidebar>
  );
};

export default MonthlyFeature;
