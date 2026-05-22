import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../store/slices/authSlice";
import { useTranslation } from "react-i18next";
import { fetchHomePageSearchData, fetchCategories1 } from "../../services/api";
import { FiSearch, FiMenu, FiX, FiLogOut, FiChevronDown } from "react-icons/fi";

const Header = () => {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);

  const searchContainerRef = useRef(null);
  const mobileSearchContainerRef = useRef(null);
  const categoryDropdownRef = useRef(null);
  const searchDebounceRef = useRef(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();

  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const userData = useSelector((state) => state.auth.user);
  const custName = useSelector((state) => state.auth.CustName);

  useEffect(() => {
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    setSearchQuery("");
    setSelectedCategory("");
    setCategoryDropdownOpen(false);
    setSuggestions([]);
    setShowDropdown(false);
  }, [location]);

  useEffect(() => {
    let cancelled = false;
    fetchCategories1({ striCompanyID: "1" })
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : [];
        if (list.length > 0) setCategories(list);
      })
      .catch((err) => console.error("Header categories:", err));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      const outsideDesktop =
        !searchContainerRef.current ||
        !searchContainerRef.current.contains(e.target);
      const outsideMobile =
        !mobileSearchContainerRef.current ||
        !mobileSearchContainerRef.current.contains(e.target);
      if (outsideDesktop && outsideMobile) {
        setShowDropdown(false);
      }
      if (
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(e.target)
      ) {
        setCategoryDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length < 1) {
      setSuggestions([]);
      setShowDropdown(false);
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
      return;
    }
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(
      () => fetchSuggestions(searchQuery.trim()),
      300,
    );
    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [searchQuery]);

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
        TitleCategoryID: "",
        iBranchID: 9,
        iCompanyID: 1,
        OtherCountry: "INDIA",
        PageNumber: 1,
        PageSize: 50,
        websearchText: text,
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

  const handleSuggestionClick = (item) => {
    setSearchQuery(item.TitleName || item.BookName || "");
    setShowDropdown(false);
    navigate(`/book-details/${item.ISBN}`, { state: { books: [item] } });
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const handleUserDetails = () => {
    navigate("/userdeatils");
    setUserMenuOpen(false);
  };

  const handleSearch = (e) => {
    e?.preventDefault();
    if (!searchQuery.trim() && !selectedCategory) return;
    setShowDropdown(false);
    setCategoryDropdownOpen(false);
    const hasText = !!searchQuery.trim();
    const hasCat = !!selectedCategory;
    const payload = {
      websearchtype: hasCat && !hasText ? "CATEGORY" : "ALL",
      TitleCategoryID: selectedCategory || "",
      iBranchID: 9,
      iCompanyID: 1,
      OtherCountry: "INDIA",
      PageNumber: 1,
      PageSize: 100,
      websearchText: searchQuery.trim(),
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
    navigate("/listselectionbook", {
      state: { books: [], BookCodeFromHeader: searchQuery.trim(), payload },
    });
  };

  const topNavLinks = [
    { label: t("Home"), to: "/" },
    { label: t("About Us"), to: "/about-us" },
    { label: t("Monthly Feature"), to: "/monthly-feature" },
    // { label: t("Future Archive"), to: "/futurearchive" },
    { label: t("New Arrivals"), to: "/newarrivals" },
    { label: t("Publishers"), to: "/publisherList" },
    { label: t("English Sample"), to: "/englishsample" },
    { label: t(" Create Master Title "), to: "/mastertitle" },
  ];

  const isActive = (to) => location.pathname === to;

  const LogoSVG = () => (
    <div className="flex h-[42px] w-[42px] flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-[4px_4px_0px_#d6d3d1]">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path
          d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );

  return (
    <section className="sticky top-0 z-50 bg-blue-100 pt-2">
      <div className="max-w-screen-2xl mx-auto px-4 lg:px-8">
        {/* Gradient line */}
        <div className="h-[5px] rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-teal-500 mb-2 mt-2" />

        <header className="rounded-[25px] border border-[#d9d6d2] bg-white shadow-sm">
          {/* ===================== DESKTOP (md+) ===================== */}
          <div className="hidden lg:flex items-center gap-6 px-8 py-2">
            {/* Logo */}
            <Link
              to="/"
              className="flex flex-shrink-0 items-center gap-3 no-underline"
            >
              <div className="flex h-[48px] w-[48px] items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-[5px_5px_0px_#d6d3d1]">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"
                    stroke="#fff"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
                    stroke="#fff"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div className="leading-tight">
                <h2 className="text-[18px] font-extrabold tracking-tight text-[#111827]">
                  Rights Deck.Com
                </h2>
              </div>
            </Link>

            {/* Search */}
            <div className="relative flex-1" ref={searchContainerRef}>
              <form onSubmit={handleSearch}>
                <div className="flex items-center overflow-hidden rounded-full border border-[#d9d6d1] bg-white shadow-sm">
                  {/* Search icon */}
                  <div className="pl-4 pr-2 text-gray-400">
                    <FiSearch className="h-4 w-4" />
                  </div>

                  {/* Input */}
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch(e)}
                    placeholder="Search titles, authors, ISBN…"
                    className="flex-1 border-none bg-transparent py-3 text-[14px] text-gray-700 outline-none placeholder:text-[#b0aab8]"
                  />

                  {/* Divider + Category */}
                  <div className="flex items-center rounded-full border border-[#e4e1dc] bg-[#faf8f5] px-4 py-2 shadow-sm transition-all hover:border-indigo-400 focus-within:border-indigo-500">
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="cursor-pointer bg-transparent pr-6 text-[13px] font-medium text-gray-700 outline-none"
                    >
                      <option value="">📚 All Categories</option>

                      {categories.map((cat) => (
                        <option key={cat.CategoryID} value={cat.CategoryID}>
                          {cat.CategoryDesc}
                        </option>
                      ))}
                    </select>
                  </div>
                  {/* Search button */}
                  <button
                    type="submit"
                    className="m-1 flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7b5cff] to-[#4f5fff] px-6 py-2.5 text-[13px] font-semibold text-white transition hover:opacity-90"
                  >
                    {searchLoading ? (
                      <span className="block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    ) : (
                      <>
                        <FiSearch className="h-3.5 w-3.5" />
                        Search
                      </>
                    )}
                  </button>
                </div>

                {/* Suggestions dropdown */}
                {showDropdown && suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-[300px] overflow-y-auto rounded-2xl border border-[#ece8e2] bg-white shadow-2xl">
                    {suggestions.map((item, idx) => (
                      <div
                        key={item.ISBN || idx}
                        onClick={() => handleSuggestionClick(item)}
                        className="flex cursor-pointer items-center gap-3 border-b border-gray-50 px-5 py-3 transition last:border-b-0 hover:bg-indigo-50"
                      >
                        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-400">
                          <FiSearch className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-[14px] font-semibold text-gray-900">
                            {item.TitleName || item.BookName || "N/A"}
                          </div>
                          <div className="mt-0.5 truncate text-[12px] text-gray-400">
                            {item.Author || ""}
                            {item.PublisherName
                              ? ` · ${item.PublisherName}`
                              : ""}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </form>
            </div>

            {/* Right: lang + auth */}
            <div className="flex items-center gap-4">
              {/* <div className="flex items-center gap-1 rounded-full border border-[#d7d3ce] bg-[#efebe7] p-1">
                <button
                  onClick={() => i18n.changeLanguage("en")}
                  className={`rounded-full px-4 py-2 text-[13px] font-bold transition ${i18n.language === "en" ? "bg-[#071428] text-white shadow-sm" : "text-slate-500"}`}
                >
                  EN
                </button>
                <button
                  onClick={() => i18n.changeLanguage("ja")}
                  className={`rounded-full px-4 py-2 text-[13px] font-bold transition ${i18n.language === "ja" ? "bg-[#071428] text-white shadow-sm" : "text-slate-500"}`}
                >
                  JA
                </button>
              </div> */}

              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 rounded-full bg-[#071428] px-4 py-2.5 shadow-[4px_4px_0px_#cfcac3] transition hover:opacity-90"
                  >
                    <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-white/20">
                      <span className="text-[11px] font-black text-white">
                        {(custName || userData?.CustName || "A")
                          .charAt(0)
                          .toUpperCase()}
                      </span>
                    </div>
                    <span className="text-[13px] font-bold text-white">
                      {custName || userData?.CustName || "Account"}
                    </span>
                    <FiChevronDown className="h-3.5 w-3.5 text-white/70" />
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-44 rounded-2xl border border-gray-100 bg-white shadow-xl overflow-hidden">
                      <button
                        onClick={handleUserDetails}
                        className="w-full px-4 py-3 text-left text-sm font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        My Profile
                      </button>
                      <div className="h-px bg-gray-100" />
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-semibold text-red-500 hover:bg-red-50"
                      >
                        <FiLogOut className="h-4 w-4" /> Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="rounded-full border border-[#1f2937] bg-white px-6 py-3 text-[13px] font-bold text-[#111827] transition hover:bg-gray-50"
                  >
                    Login
                  </Link>
                  <Link
                    to="/Registration"
                    className="rounded-full bg-[#071428] px-6 py-3 text-[13px] font-bold text-white shadow-[6px_6px_0px_#cfcac3] transition hover:opacity-90"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* ===================== MOBILE top bar ===================== */}
          <div className="flex lg:hidden items-center justify-between px-4 py-3">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 no-underline">
              <LogoSVG />
              <span className="text-[16px] font-extrabold tracking-tight text-[#111827]">
                Rights Deck.Com
              </span>
            </Link>

            {/* Icons: search + menu */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setMobileSearchOpen(!mobileSearchOpen);
                  setMobileMenuOpen(false);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d8d4cf] bg-[#faf8f5]"
              >
                <FiSearch className="h-4 w-4 text-gray-600" />
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(!mobileMenuOpen);
                  setMobileSearchOpen(false);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d8d4cf] bg-[#faf8f5]"
              >
                {mobileMenuOpen ? (
                  <FiX className="h-4 w-4 text-gray-600" />
                ) : (
                  <FiMenu className="h-4 w-4 text-gray-600" />
                )}
              </button>
            </div>
          </div>

          {/* ===================== MOBILE search bar ===================== */}
          {mobileSearchOpen && (
            <div
              className="lg:hidden border-t border-[#ece8e2] px-4 py-3"
              ref={mobileSearchContainerRef}
            >
              <form onSubmit={handleSearch}>
                <div className="flex items-center gap-3 rounded-full border border-[#d8d4cf] bg-[#faf8f5] px-4 py-2.5">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch(e)}
                    placeholder="Search titles, authors, ISBN..."
                    autoFocus
                    className="flex-1 border-none bg-transparent text-[14px] text-gray-700 outline-none placeholder:text-gray-400"
                  />
                  <button type="submit">
                    {searchLoading ? (
                      <span className="text-[11px] text-indigo-600">...</span>
                    ) : (
                      <FiSearch className="h-4 w-4 text-gray-500" />
                    )}
                  </button>
                </div>
                {showDropdown && suggestions.length > 0 && (
                  <div className="mt-2 max-h-[240px] overflow-y-auto rounded-2xl border border-[#ece8e2] bg-white shadow-xl">
                    {suggestions.map((item, idx) => (
                      <div
                        key={item.ISBN || idx}
                        onClick={() => handleSuggestionClick(item)}
                        className="cursor-pointer border-b border-gray-100 px-4 py-3 transition hover:bg-indigo-50"
                      >
                        <div className="text-[13px] font-semibold text-gray-900">
                          {item.TitleName || item.BookName || "N/A"}
                        </div>
                        <div className="mt-0.5 text-[11px] text-gray-400">
                          {item.Author || ""}
                          {item.PublisherName ? ` · ${item.PublisherName}` : ""}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </form>
            </div>
          )}

          {/* ===================== MOBILE nav drawer ===================== */}
          {mobileMenuOpen && (
            <div className="lg:hidden border-t border-[#dedad5] bg-[#f5f2ee] rounded-b-[25px] px-4 py-4">
              {/* Nav links */}
              <nav className="flex flex-col gap-1 mb-4">
                {topNavLinks.map((link, i) => (
                  <Link
                    key={i}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-xl px-4 py-2.5 text-[14px] font-semibold transition ${
                      isActive(link.to)
                        ? "bg-[#071428] text-white"
                        : "text-[#24324a] hover:bg-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>

              {/* Language + Auth */}
              <div className="border-t border-[#dedad5] pt-4 flex flex-col gap-3">
                {/* Language toggle */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-400 mr-1">
                    Lang:
                  </span>
                  <div className="flex items-center gap-1 rounded-full border border-[#d7d3ce] bg-white p-1">
                    <button
                      onClick={() => i18n.changeLanguage("en")}
                      className={`rounded-full px-4 py-1.5 text-[13px] font-bold transition ${i18n.language === "en" ? "bg-[#071428] text-white" : "text-slate-500"}`}
                    >
                      EN
                    </button>
                    <button
                      onClick={() => i18n.changeLanguage("ja")}
                      className={`rounded-full px-4 py-1.5 text-[13px] font-bold transition ${i18n.language === "ja" ? "bg-[#071428] text-white" : "text-slate-500"}`}
                    >
                      JA
                    </button>
                  </div>
                </div>

                {/* Auth buttons */}
                {isAuthenticated ? (
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => {
                        handleUserDetails();
                        setMobileMenuOpen(false);
                      }}
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-gray-800 text-left"
                    >
                      My Profile
                    </button>
                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center gap-2 w-full rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-500"
                    >
                      <FiLogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 rounded-xl border border-[#1f2937] bg-white px-4 py-2.5 text-center text-[13px] font-bold text-[#111827]"
                    >
                      Login
                    </Link>
                    <Link
                      to="/Registration"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 rounded-xl bg-[#071428] px-4 py-2.5 text-center text-[13px] font-bold text-white"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===================== DESKTOP navbar ===================== */}
          <nav className="hidden lg:block border-t border-[#dedad5] bg-[#f5f2ee] rounded-b-[25px]">
            <div className="flex items-center overflow-x-auto px-4 py-2">
              {topNavLinks.map((link, i) => (
                <Link
                  key={i}
                  to={link.to}
                  className={`whitespace-nowrap rounded-full px-5 py-2 text-[14px] font-semibold transition ${
                    isActive(link.to)
                      ? "bg-[#071428] text-white shadow-sm"
                      : "text-[#24324a] hover:bg-black hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </nav>
        </header>
      </div>
    </section>
  );
};

export default Header;
