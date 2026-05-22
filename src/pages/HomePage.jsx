import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Loader from "../components/loder";
import { usePageLoader } from "../hooks/usePageLoader";
import { fetchHomePageSearchData, fetchCategories1 } from "../services/api";
import { saveCategoryIds } from "../utils/categoryStorage";
import { useTranslation } from "react-i18next";
import Swal from "sweetalert2";
import { Button } from "../components/molecules/Button";
import LayoutWithSidebar from "../components/Layout/LayoutWithSidebar";

const S_SERIF = '"Instrument Serif", Georgia, serif';
let _cachedCategories = null;

const CARD_GRADIENTS = [
  "linear-gradient(160deg,#1a1a2e 0%,#16213e 100%)",
  "linear-gradient(160deg,#0d3b4f 0%,#1a5a6b 100%)",
  "linear-gradient(160deg,#3d1515 0%,#7a3535 100%)",
  "linear-gradient(160deg,#0d3f2e 0%,#1a6b4f 100%)",
  "linear-gradient(160deg,#2e1a3d 0%,#4f2d6b 100%)",
  "linear-gradient(160deg,#3d2e0d 0%,#6b4f1a 100%)",
];
const CARD_BADGES = ["NEW", "HOT", "FEATURED", "AI", "PICK", "TOP"];
const CARD_TAG_SETS = [
  [
    { label: "TRANSLATION", cls: "bg-green-100 text-green-700" },
    { label: "SAMPLE", cls: "bg-gray-100 text-gray-600" },
  ],
  [
    { label: "TRANSLATION", cls: "bg-green-100 text-green-700" },
    { label: "FILM/TV", cls: "bg-blue-100 text-blue-700" },
  ],
  [
    { label: "TRANSLATION", cls: "bg-green-100 text-green-700" },
    { label: "ONIX", cls: "bg-purple-100 text-purple-700" },
  ],
  [
    { label: "FILM/TV", cls: "bg-blue-100 text-blue-700" },
    { label: "AUDIO", cls: "bg-cyan-100 text-cyan-700" },
  ],
];

const HomePage = () => {
  const [BookCode, setBookCode] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [latestBooks, setLatestBooks] = useState([]);
  const [latestLoading, setLatestLoading] = useState(false);
  const [latestError, setLatestError] = useState(null);
  const [monthlyBooks, setMonthlyBooks] = useState([]);
  const [monthlyLoading, setMonthlyLoading] = useState(false);
  const [monthlyError, setMonthlyError] = useState(null);
  const [showAllLatest, setShowAllLatest] = useState(false);
  const [rightsFilter, setRightsFilter] = useState("All categories");
  const [sidebarCategories, setSidebarCategories] = useState([]);
  const [rightsBooks, setRightsBooks] = useState([]);
  const [rightsLoading, setRightsLoading] = useState(false);
  const [rightsError, setRightsError] = useState(null);

  const searchContainerRef = useRef(null);
  const searchDebounceRef = useRef(null);
  const dragStart = useRef(false);
  const dragMoved = useRef(false);
  const dragStartPos = useRef({ x: 0, y: 0 });

  const navigate = useNavigate();
  const { t } = useTranslation();

  const isLoading = usePageLoader(100);

  const resolveBookImageUrl = (book) => {
    const raw =
      book?.ImagePath ||
      book?.Image1 ||
      book?.ImgPath ||
      book?.ImageURL ||
      book?.ImageUrl ||
      book?.Thumbnail ||
      book?.CoverImage ||
      book?.Cover ||
      "";
    const value = String(raw || "").trim();
    if (!value) return "https://placehold.co/160x208?text=No+Image";
    if (value.startsWith("http://") || value.startsWith("https://"))
      return value;
    return `https://apiisbndata.cloudpub.in${value}`;
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (BookCode.trim().length < 1) {
      setSuggestions([]);
      setShowDropdown(false);
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
      return;
    }
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(
      () => fetchSuggestions(BookCode.trim()),
      300,
    );
    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [BookCode]);

  const fetchSuggestions = async (text) => {
    if (text.length < 1) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }
    setSearchLoading(true);
    try {
      const response = await fetchHomePageSearchData({
        websearchtype: "ALL",
        PageNumber: 1,
        PageSize: 50,
        websearchText: text,
      });
      const list = Array.isArray(response) ? response : response?.data || [];
      setSuggestions(list);
      setShowDropdown(list.length > 0);
    } catch {
      setShowDropdown(false);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSearch = () => {
    setShowDropdown(false);

    if (rightsFilter !== "All categories") {
      saveCategoryIds([rightsFilter]);
      navigate("/listselectionbook");
      return;
    }

    if (!BookCode.trim()) {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Please enter a search query or select a category.",
        confirmButtonColor: "#3085d6",
      });
      return;
    }

    navigate("/searchheaderbook", {
      state: { books: [], BookCodeFromHeader: BookCode.trim() },
    });
  };

  const fetchLatestBooks = async () => {
    setLatestLoading(true);
    setLatestError(null);
    try {
      const response = await fetchHomePageSearchData({
        websearchtype: "ALL",
        TitleCategoryID: "",
        iBranchID: 9,
        iCompanyID: 1,
        OtherCountry: "INDIA",
        PageNumber: 1,
        PageSize: 70,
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
        Sortby: "Latest",
        sortingAcenDesc: "DESC",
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
      });
      setLatestBooks(Array.isArray(response) ? response : response?.data || []);
    } catch {
      setLatestError("Failed to fetch latest books.");
    } finally {
      setLatestLoading(false);
    }
  };

  const fetchMonthlyBooks = async () => {
    setMonthlyLoading(true);
    setMonthlyError(null);
    try {
      const response = await fetchHomePageSearchData({
        websearchtype: "ALL",
        TitleCategoryID: "",
        iBranchID: 9,
        iCompanyID: 1,
        OtherCountry: "INDIA",
        PageNumber: 1,
        PageSize: 50,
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
        Sortby: "Monthly",
        sortingAcenDesc: "DESC",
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
      });
      setMonthlyBooks(
        Array.isArray(response) ? response : response?.data || [],
      );
    } catch {
      setMonthlyError("Failed to fetch monthly books.");
    } finally {
      setMonthlyLoading(false);
    }
  };

  const fetchRightsBooks = async () => {
    setRightsLoading(true);
    setRightsError(null);
    try {
      const response = await fetchHomePageSearchData({
        websearchtype: "ALL",
        TitleCategoryID: "",
        iBranchID: 9,
        iCompanyID: 1,
        OtherCountry: "INDIA",
        PageNumber: 1,
        PageSize: 50,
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
        Sortby: "Rights",
        sortingAcenDesc: "DESC",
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
      });
      setRightsBooks(Array.isArray(response) ? response : response?.data || []);
    } catch {
      setRightsError("Failed to fetch rights books.");
    } finally {
      setRightsLoading(false);
    }
  };

  const fetchSidebarCategories = async () => {
    if (_cachedCategories) {
      setSidebarCategories(_cachedCategories);
      return;
    }
    try {
      const data = await fetchCategories1({ striCompanyID: "1" });
      if (Array.isArray(data)) {
        _cachedCategories = data;
        setSidebarCategories(data);
      }
    } catch {
      /* silent */
    }
  };

  useEffect(() => {
    fetchLatestBooks();
    fetchMonthlyBooks();
    fetchRightsBooks();
    fetchSidebarCategories();
  }, []);

  useEffect(() => {
    if (latestBooks.length > 0 || monthlyBooks.length > 0) {
      const id = setTimeout(() => window.dispatchEvent(new Event("resize")), 0);
      return () => clearTimeout(id);
    }
  }, [latestBooks.length, monthlyBooks.length]);

  const handleDragStart = (e) => {
    dragStart.current = true;
    dragMoved.current = false;
    const point = e.touches?.[0] || e;
    dragStartPos.current = { x: point.clientX, y: point.clientY };
  };
  const handleDragMove = (e) => {
    if (!dragStart.current) return;
    const point = e.touches?.[0] || e;
    const dx = Math.abs(point.clientX - dragStartPos.current.x);
    const dy = Math.abs(point.clientY - dragStartPos.current.y);
    if (dx > 5 || dy > 5) dragMoved.current = true;
  };
  const handleDragEnd = () => {
    dragStart.current = false;
  };

  const sliderSettings = {
    infinite: true,
    speed: 500,
    slidesToShow: 5,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    arrows: true,
    dots: false,
    responsive: [
      { breakpoint: 1280, settings: { slidesToShow: 4 } },
      { breakpoint: 1024, settings: { slidesToShow: 3 } },
      { breakpoint: 768, settings: { slidesToShow: 2 } },
      { breakpoint: 480, settings: { slidesToShow: 1 } },
    ],
  };

  const sliderSettingsSecond = {
    infinite: true,
    speed: 700,
    slidesToShow: 5,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    arrows: true,
    dots: false,
    responsive: [
      { breakpoint: 1280, settings: { slidesToShow: 3 } },
      { breakpoint: 1024, settings: { slidesToShow: 2 } },
      { breakpoint: 768, settings: { slidesToShow: 2 } },
      { breakpoint: 480, settings: { slidesToShow: 1 } },
    ],
  };

  if (isLoading) return <Loader />;

  const stats = [
    {
      label: "TITLES LISTED",
      value: "48.6K",
      desc: "Structured records ready for rights discovery",
    },
    {
      label: "OPEN RIGHTS",
      value: "9.8K",
      desc: "Translation, audio and adaptation opportunities",
    },
    {
      label: "PUBLISHERS",
      value: "1.2K",
      desc: "Verified publisher and rights-holder profiles",
    },
    {
      label: "LANGUAGES",
      value: "24",
      desc: "Multilingual metadata and sample support",
    },
  ];


  return (
    <div className="bg-blue-100 pb-6">
      {/* ===== HERO SECTION ===== */}
      <section className="pt-6 pb-2">
        <div className="max-w-screen-2xl mx-auto px-8">
          <div className="flex flex-col gap-5 lg:flex-row">
            {/* ================= LEFT SECTION ================= */}
            <div className="relative min-w-0 flex-1 overflow-hidden rounded-[28px] bg-white px-8 py-10 shadow-[0_2px_20px_rgba(0,0,0,0.06)]">
              {/* Watermark */}
              <div className="pointer-events-none absolute bottom-[-12px] left-[-6px] select-none whitespace-nowrap text-[clamp(5rem,12vw,10rem)] font-black leading-none tracking-[-0.02em] text-black/[0.04]">
                ISBNRIGH…
              </div>

              <div className="relative z-10 flex flex-col gap-6">
                {/* Badge */}
                <div className="flex items-center gap-3">
                  <span className="h-[2px] w-8 rounded-full bg-indigo-600" />

                  <span className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-black">
                    International Rights Discovery
                  </span>
                </div>

                {/* Heading */}
                <h1 className="m-0 text-[clamp(3.2rem,5.5vw,5.5rem)] font-black leading-[0.98] tracking-[-0.025em] text-black">
                  Where books find their
                  <br />
                  next market.
                </h1>

                {/* Subtitle */}
                <p className="max-w-[520px] text-[18px] font-normal leading-[2.2] text-gray-500">
                  A curated ISBN-based catalogue for publishers, agents,
                  translators and rights buyers to discover titles, review
                  rights availability and start serious licensing conversations.
                </p>

                {/* ================= SEARCH ================= */}
                <div
                  ref={searchContainerRef}
                  className="relative max-w-[850px]"
                >
                  <div className="rounded-[28px] border border-gray-200 bg-white p-2 shadow-[0_2px_10px_rgba(0,0,0,0.06)]">
                    <div className="flex items-center gap-2">
                      {/* Search Input */}
                      <div className="flex-1 rounded-[22px] border border-gray-200 bg-gray-50">
                        <input
                          type="text"
                          value={BookCode}
                          onChange={(e) => setBookCode(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                          placeholder="Try: children, manga, wellness, ISBN,"
                          className="w-full bg-transparent px-5 py-4 text-[15px] text-gray-700 placeholder:text-gray-400 outline-none"
                        />
                      </div>

                      {/* Category Dropdown */}
                      <div className="rounded-[20px] border border-gray-200 bg-white px-2">
                        <select
                          value={rightsFilter}
                          onChange={(e) => setRightsFilter(e.target.value)}
                          className="bg-transparent px-4 py-4 text-[15px] text-gray-700 outline-none"
                        >
                          <option value="All categories">All categories</option>
                          {sidebarCategories.map((cat) => (
                            <option
                              key={cat.CategoryID || cat.CategoryDesc}
                              value={cat.CategoryID}
                            >
                              {cat.CategoryDesc}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Search Button */}
                      <button
                        onClick={handleSearch}
                        className="rounded-[20px] bg-gradient-to-r from-indigo-500 to-blue-600 px-10 py-4 text-[15px] font-semibold text-white shadow-md transition hover:scale-[1.02]"
                      >
                        {searchLoading ? "..." : "Search"}
                      </button>
                    </div>
                  </div>

                  {/* Suggestions */}
                  {showDropdown && suggestions.length > 0 && (
                    <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-2xl bg-white shadow-2xl">
                      {suggestions.map((item, idx) => (
                        <div
                          key={item.ISBN || idx}
                          className="cursor-pointer border-b border-gray-100 px-4 py-3 transition hover:bg-gray-50 last:border-0"
                          onClick={() => {
                            setBookCode(item.TitleName || item.BookName || "");

                            setShowDropdown(false);

                            navigate(`/book-details/${item.ISBN}`, {
                              state: { books: [item] },
                            });
                          }}
                        >
                          <div className="truncate text-sm font-semibold text-gray-800">
                            {item.TitleName || item.BookName || "N/A"}
                          </div>

                          <div className="truncate text-xs text-gray-400">
                            {item.Author || ""}
                            {item.PublisherName
                              ? ` · ${item.PublisherName}`
                              : ""}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* ================= RIGHT SECTION ================= */}
            <div className="flex w-full flex-col gap-3 lg:w-[360px] lg:min-w-[320px]">
              {/* ================= FEATURE CARD ================= */}
              <div className="relative overflow-hidden rounded-[34px] bg-[#020817] min-h-[340px]">
                {/* Background Glow */}
                <div className="absolute inset-0">
                  {/* Main Rings */}
                  <div className="absolute left-1/2 top-[-120px] h-[520px] w-[520px] -translate-x-1/2 rounded-full border border-cyan-500/20" />

                  <div className="absolute left-1/2 top-[-70px] h-[420px] w-[420px] -translate-x-1/2 rounded-full border border-cyan-400/20" />

                  <div className="absolute left-1/2 top-[-20px] h-[320px] w-[320px] -translate-x-1/2 rounded-full border border-cyan-300/20" />

                  {/* Purple Glow */}
                  <div className="absolute left-1/2 top-[-40px] h-[170px] w-[170px] -translate-x-1/2 rounded-full bg-violet-500 blur-3xl opacity-70" />

                  {/* Top Light */}
                  <div className="absolute left-1/2 top-[-20px] h-[120px] w-[120px] -translate-x-1/2 rounded-full bg-cyan-100 opacity-80 blur-sm" />
                </div>

                {/* ================= CONTENT ================= */}
                <div className="relative z-10 flex h-full flex-col justify-between p-7">
                  {/* Book */}
                  <div className="flex justify-center pt-2">
                    <div
                      className="
          relative
          h-[250px]
          w-[200px]
          rotate-[-9005deg]
          overflow-hidden
          rounded-[18px]
          border
          border-cyan-200/40
          shadow-[0_30px_70px_rgba(0,0,0,0.75)]
        "
                    >
                      {/* Book Gradient */}
                      <div className="absolute inset-0 bg-[linear-gradient(140deg,#c9f4ff_0%,#9ce7ff_28%,#5f4dff_52%,#1d3fc6_72%,#07245f_100%)]" />

                      {/* Diagonal Overlay */}
                      <div className="absolute inset-0 bg-[linear-gradient(135deg,transparent_38%,rgba(121,81,255,0.95)_39%,rgba(67,56,202,0.95)_68%,transparent_69%)]" />

                      {/* Shine */}
                      <div className="absolute left-0 top-0 h-full w-[14px] bg-gradient-to-r from-white/40 to-transparent" />

                      {/* Book inner title */}
                      <div className="relative z-10 px-6 pt-8">
                        <h2
                          className="whitespace-pre-line text-[26px] font-semibold leading-[0.95] tracking-[-0.04em] text-[#0b1020]"
                          style={{ fontFamily: "serif" }}
                        >
                          {"THE PAPER\nCRANE"}
                        </h2>
                      </div>

                      {/* Badge + Title overlay at bottom of book */}
                      <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-5 pb-5 pt-10">
                        <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white backdrop-blur-md">
                          Monthly Feature
                        </span>
                        <h3 className="mt-2 text-[20px] font-extrabold leading-tight tracking-[-0.03em] text-white">
                          The Paper Crane
                        </h3>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ================= STATS ================= */}
              <div className="grid grid-cols-2 gap-3">
                {stats.map((stat, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-gray-200 bg-white px-4 py-4 text-center ]"
                  >
                    <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.13em] text-gray-500">
                      {stat.label}
                    </p>

                    <p className="mb-1 text-[1.75rem] font-black leading-none text-black">
                      {stat.value}
                    </p>

                    <p className="text-[10px] leading-[1.4] text-black/60  font-bold">
                      {stat.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== POPULAR TAGS ===== */}
      {/* <div className="max-w-screen-2xl mx-auto px-8 mb-2">
      <div className="bg-white border border-gray-100 rounded-2xl px-6 py-3">
        <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide">
          <span className="flex-shrink-0 text-sm font-bold text-gray-900 pr-2 border-r border-gray-200">Popular Tags</span>
          {[
            { label: "Featured Rights",      icon: "🔥" },
            { label: "New Arrivals",          icon: "✨" },
            { label: "Open for Translation",  icon: "🟢" },
            { label: "Visual Adoption",       icon: "📋" },
            { label: "Award Winners",         icon: "🏆" },
            { label: "Audio Rights",          icon: "🎧" },
          ].map(({ label, icon }) => (
            <button
              key={label}
              onClick={() => navigate("/searchheaderbook", { state: { books: [], BookCodeFromHeader: label } })}
              className="flex-shrink-0 flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300 text-sm font-medium text-gray-700 transition-colors"
            >
              <span>{icon}</span>
              <span>{label}</span>
            </button>
          ))}
          <button
            onClick={() => navigate("/searchheaderbook")}
            className="flex-shrink-0 ml-auto text-blue-500 text-sm font-semibold hover:text-blue-700 transition-colors"
          >
            View all
          </button>
        </div>
      </div>
      </div> */}

      <LayoutWithSidebar>
        {/* ===== LATEST BOOKS ===== */}
        <section className="bg-white py-8 px-6 rounded-2xl mb-3">
          <div>
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2
                  style={{ fontFamily: S_SERIF }}
                  className="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight"
                >
                  Latest titles
                </h2>
                <p className="text-gray-400 text-sm mt-1">
                  Curated new records with rights metadata and sample
                  availability.
                </p>
              </div>
              {/* <button
                onClick={() => setShowAllLatest((p) => !p)}
                className="flex-shrink-0 text-blue-500 font-semibold text-sm hover:text-blue-700 transition-colors mt-1 whitespace-nowrap"
              >
                {showAllLatest ? "Show less" : "View all —"}
              </button> */}
            </div>

            {latestLoading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gray-900" />
              </div>
            ) : latestError ? (
              <div className="text-center py-12">
                <p className="text-red-600 font-semibold mb-4">{latestError}</p>
                <button
                  onClick={fetchLatestBooks}
                  className="bg-gray-900 text-white px-5 py-2 rounded-lg text-sm"
                >
                  Retry
                </button>
              </div>
            ) : latestBooks.length === 0 ? (
              <p className="text-center text-gray-500 py-12">
                No latest books available
              </p>
            ) : (
              <Slider
                key={`latest-${latestBooks.length}`}
                {...sliderSettings}
                className="latest-books-slider"
              >
                {(showAllLatest ? latestBooks : latestBooks.slice(0, 10)).map(
                  (book, idx) => {
                    const gradient =
                      CARD_GRADIENTS[idx % CARD_GRADIENTS.length];
                    const badge = CARD_BADGES[idx % CARD_BADGES.length];
                    const tags = CARD_TAG_SETS[idx % CARD_TAG_SETS.length];
                    const imgUrl = resolveBookImageUrl(book);
                    const hasImg = imgUrl && !imgUrl.includes("placehold");
                    return (
                      <div key={idx} className="px-2">
                        <div
                          className="group cursor-pointer"
                          onMouseDown={handleDragStart}
                          onMouseMove={handleDragMove}
                          onMouseUp={handleDragEnd}
                          onMouseLeave={handleDragEnd}
                          onTouchStart={handleDragStart}
                          onTouchMove={handleDragMove}
                          onTouchEnd={handleDragEnd}
                          onClick={() => {
                            if (dragMoved.current) return;
                            navigate(`/book-details/${book.ISBN}`, {
                              state: { books: [book] },
                            });
                          }}
                        >
                          {/* Card image area */}
                          <div
                            className="relative rounded-2xl overflow-hidden mb-3"
                            style={{ aspectRatio: "3/4", background: gradient }}
                          >
                            {/* Real cover */}
                            {hasImg && (
                              <img
                                src={imgUrl}
                                alt={book.TitleName}
                                className="absolute inset-0 w-full h-full object-cover"
                                loading="lazy"
                                decoding="async"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                            )}
                            {/* Bottom fade for text readability */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                            {/* Badge */}
                            <span className="absolute top-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-full bg-black/55 text-white border border-white/20 uppercase tracking-wide">
                              {badge}
                            </span>
                            {/* Title overlay */}
                            <div className="absolute bottom-0 left-0 right-0 p-4">
                              <h3
                                style={{ fontFamily: S_SERIF }}
                                className="text-white text-xl font-bold leading-tight line-clamp-3"
                              >
                                {book.TitleName || book.BookName || "N/A"}
                              </h3>
                            </div>
                          </div>

                          {/* Below card */}
                          <p className="text-sm font-bold text-gray-900 line-clamp-1 mb-0.5">
                            {book.TitleName || book.BookName || "N/A"}
                          </p>
                          <p className="text-xs text-gray-400 line-clamp-1 mb-2">
                            {[book.Author, book.Language, book.CategoryDesc]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {tags.map((tag) => (
                              <span
                                key={tag.label}
                                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide ${tag.cls}`}
                              >
                                {tag.label}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  },
                )}
              </Slider>
            )}
          </div>
        </section>

        {/* ===== RIGHTS OPPORTUNITIES ===== */}
        <section className="bg-white py-8 px-6 rounded-2xl">
          <div>
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2
                  style={{ fontFamily: S_SERIF }}
                  className="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight"
                >
                  Rights Opportunities
                </h2>
                <p className="text-gray-400 text-sm mt-1">
                  Books with active translation, audio and film rights
                  available.
                </p>
              </div>
              {/* <button
                onClick={() => navigate("/newarrivals")}
                className="flex-shrink-0 text-blue-500 font-semibold text-sm hover:text-blue-700 transition-colors mt-1 whitespace-nowrap"
              >
                View all —
              </button> */}
            </div>

            {rightsLoading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gray-900" />
              </div>
            ) : rightsError ? (
              <div className="text-center py-12">
                <p className="text-red-600 font-semibold mb-4">{rightsError}</p>
                <button
                  onClick={fetchRightsBooks}
                  className="bg-gray-900 text-white px-5 py-2 rounded-lg text-sm"
                >
                  Retry
                </button>
              </div>
            ) : rightsBooks.length === 0 ? (
              <p className="text-center text-gray-500 py-12">
                No rights books available
              </p>
            ) : (
              <Slider
                key={`rights-${rightsBooks.length}`}
                {...sliderSettings}
                className="rights-books-slider"
              >
                {rightsBooks.slice(0, 10).map((book, idx) => {
                  const gradient =
                    CARD_GRADIENTS[(idx + 2) % CARD_GRADIENTS.length];
                  const badge = [
                    "RIGHTS",
                    "OPEN",
                    "AVAIL",
                    "HOT",
                    "NEW",
                    "PICK",
                  ][idx % 6];
                  const tags = [
                    [
                      {
                        label: "TRANSLATION",
                        cls: "bg-green-100 text-green-700",
                      },
                      { label: "FILM/TV", cls: "bg-blue-100 text-blue-700" },
                    ],
                    [
                      { label: "AUDIO", cls: "bg-cyan-100 text-cyan-700" },
                      { label: "SAMPLE", cls: "bg-gray-100 text-gray-600" },
                    ],
                    [
                      {
                        label: "TRANSLATION",
                        cls: "bg-green-100 text-green-700",
                      },
                      { label: "AUDIO", cls: "bg-cyan-100 text-cyan-700" },
                    ],
                    [
                      { label: "FILM/TV", cls: "bg-blue-100 text-blue-700" },
                      { label: "ONIX", cls: "bg-purple-100 text-purple-700" },
                    ],
                  ][idx % 4];
                  const imgUrl = resolveBookImageUrl(book);
                  const hasImg = imgUrl && !imgUrl.includes("placehold");
                  return (
                    <div key={idx} className="px-2">
                      <div
                        className="group cursor-pointer"
                        onMouseDown={handleDragStart}
                        onMouseMove={handleDragMove}
                        onMouseUp={handleDragEnd}
                        onMouseLeave={handleDragEnd}
                        onTouchStart={handleDragStart}
                        onTouchMove={handleDragMove}
                        onTouchEnd={handleDragEnd}
                        onClick={() => {
                          if (dragMoved.current) return;
                          navigate(`/book-details/${book.ISBN}`, {
                            state: { books: [book] },
                          });
                        }}
                      >
                        <div
                          className="relative rounded-2xl overflow-hidden mb-3"
                          style={{ aspectRatio: "3/4", background: gradient }}
                        >
                          {hasImg && (
                            <img
                              src={imgUrl}
                              alt={book.TitleName}
                              className="absolute inset-0 w-full h-full object-cover"
                              loading="lazy"
                              decoding="async"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                          <span className="absolute top-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-full bg-black/55 text-white border border-white/20 uppercase tracking-wide">
                            {badge}
                          </span>
                          <div className="absolute bottom-0 left-0 right-0 p-4">
                            <h3
                              style={{ fontFamily: S_SERIF }}
                              className="text-white text-xl font-bold leading-tight line-clamp-3"
                            >
                              {book.TitleName || book.BookName || "N/A"}
                            </h3>
                          </div>
                        </div>
                        <p className="text-sm font-bold text-gray-900 line-clamp-1 mb-0.5">
                          {book.TitleName || book.BookName || "N/A"}
                        </p>
                        <p className="text-xs text-gray-400 line-clamp-1 mb-2">
                          {[book.Author, book.Language, book.CategoryDesc]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {tags.map((tag) => (
                            <span
                              key={tag.label}
                              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide ${tag.cls}`}
                            >
                              {tag.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </Slider>
            )}
          </div>
        </section>
      </LayoutWithSidebar>

      {/* ===== CTA SECTION ===== */}
      {/* <section
        className="relative bg-cover bg-center bg-no-repeat py-20 px-4 sm:px-8 text-center text-white"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1470&q=80')" }}
      >
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">{t("f_Heading")}</h2>
          <p className="text-base md:text-lg mb-6">{t("f_SubHeading")}</p>
          {!isAuthenticated && (
            <Link to="/RegisterPublisherPage">
              <Button className="bg-yellow-400 hover:bg-yellow-500 text-black">{t("f_RegisterButton")}</Button>
            </Link>
          )}
        </div>
      </section> */}

      {/* Scroll to top */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="fixed bottom-6 right-6 z-50 bg-black/70 hover:bg-black/90 text-white p-3 rounded-full shadow-lg transition-colors"
        aria-label="Scroll to top"
      >
        <ArrowUp className="w-5 h-5" />
      </button>
    </div>
  );
};

export default HomePage;
