import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchCategories1 } from "../services/api";
import { FiSearch } from "react-icons/fi";

let cachedCategories = null;
let inFlightCategories = null;


const CategorySidebar = () => {
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [advancedSearchOpen, setAdvancedSearchOpen] = useState(false);
  const hasFetchedCategoriesRef = useRef(false);
  const [searchFilters, setSearchFilters] = useState({
    sortBy: "ISBN",
    title: "",
    author: "",
    publisher: "",
    genre: "",
    isbn: "",
    availableRights: false,
    visualizationInterest: false,
    sampleReading: false,
    releaseDate: "",
  });
  const navigate = useNavigate();

  // Fetch categories from API
  const fetchCategories = async () => {
    try {
      if (cachedCategories) {
        setCategories(cachedCategories);
        setFilteredCategories(cachedCategories);
        return;
      }

      if (inFlightCategories) {
        const cached = await inFlightCategories;
        if (cached) {
          setCategories(cached);
          setFilteredCategories(cached);
        }
        return;
      }

      const params = {
        striCompanyID: "1",
      };

      inFlightCategories = fetchCategories1(params);
      const data = await inFlightCategories;
      inFlightCategories = null;
      if (Array.isArray(data)) {
        cachedCategories = data;
        setCategories(data);
        setFilteredCategories(data);
      } else {
        console.error("Unexpected category format:", data);
      }
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    }
  };

  //  On mount: fetch categories; restore selection only on listselectionbook
  useEffect(() => {
    if (hasFetchedCategoriesRef.current) return;
    hasFetchedCategoriesRef.current = true;
    fetchCategories();
    if (window.location.pathname === "/listselectionbook") {
      const saved = JSON.parse(localStorage.getItem("selectedCategoryIds")) || [];
      setSelectedCategories(saved);
    }
  }, []);

  //  Filter category list on search
  useEffect(() => {
    if (!categoryFilter.trim()) {
      setFilteredCategories(categories);
    } else {
      setFilteredCategories(
        categories.filter((cat) =>
          cat.CategoryDesc?.toLowerCase().includes(
            categoryFilter.toLowerCase(),
          ),
        ),
      );
    }
  }, [categoryFilter, categories]);

  //  Handle checkbox toggle
  const handleCheckboxChange = (categoryID) => {
    const updated = selectedCategories.includes(categoryID)
      ? selectedCategories.filter((id) => id !== categoryID)
      : [...selectedCategories, categoryID];

    setSelectedCategories(updated);
    localStorage.setItem("selectedCategoryIds", JSON.stringify(updated));
    window.dispatchEvent(
      new CustomEvent("category-selection-change", { detail: updated })
    );

    //  Optional navigation if not already on that page
    if (window.location.pathname !== "/listselectionbook") {
      navigate("/listselectionbook");
    }
  };

  //  Reset search, selection, and localStorage
  const handleResetFilters = () => {
    setCategoryFilter("");
    setSelectedCategories([]);
    setFilteredCategories(categories);
    localStorage.removeItem("selectedCategoryIds");
    window.dispatchEvent(
      new CustomEvent("category-selection-change", { detail: [] })
    );
  };

  const handleAdvancedSearch = () => {
    setAdvancedSearchOpen(true);
  };

  const handleCloseAdvancedSearch = () => {
    setAdvancedSearchOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = buildAdvancedParams(searchFilters);
    if (!params) return;
    navigate("/searchheaderbook", {
      state: {
        searchType: params.websearchtype,
        payload: params,
      },
    });
    handleCloseAdvancedSearch();
  };

  const handleSearchFilterChange = (field, value) => {
    setSearchFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const buildAdvancedParams = (filters) => {
    const bookName = (filters.title || "").trim();
    const author = (filters.author || "").trim();
    const publisher = (filters.publisher || "").trim();
    const isbn = (filters.isbn || "").trim();
    const releaseDate = (filters.releaseDate || "").trim();
    const genreId = (filters.genre || "").trim();

    const hasAny = bookName || author || publisher || isbn || releaseDate || genreId;
    if (!hasAny) return null;

    let websearchtype = "ALL";
    let websearchText = "";

    switch (filters.sortBy) {
      case "ISBN":
        websearchtype = "ISBN";
        websearchText = isbn;
        break;
      case "Title":
        websearchtype = "TITLE";
        websearchText = bookName;
        break;
      case "Author":
        websearchtype = "AUTHOR";
        websearchText = author;
        break;
      case "Publisher":
        websearchtype = "PUBLISHER";
        websearchText = publisher;
        break;
      case "Release Date":
        websearchtype = "RELEASEDATE";
        websearchText = releaseDate;
        break;
      default:
        break;
    }

    if (!websearchText) {
      if (isbn) {
        websearchtype = "ISBN";
        websearchText = isbn;
      } else if (bookName) {
        websearchtype = "TITLE";
        websearchText = bookName;
      } else if (author) {
        websearchtype = "AUTHOR";
        websearchText = author;
      } else if (publisher) {
        websearchtype = "PUBLISHER";
        websearchText = publisher;
      } else if (releaseDate) {
        websearchtype = "RELEASEDATE";
        websearchText = releaseDate;
      }
    }

    if (!websearchText && !genreId) return null;

    const params = {
      websearchtype,
      TitleCategoryID: genreId || "",
      iBranchID: 9,
      iCompanyID: 1,
      OtherCountry: "INDIA",
      PageNumber: 1,
      PageSize: 100,
      websearchText: websearchText || "",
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
      Sortby: "sortingAcenDesc",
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
    };

    if (!websearchText && genreId) {
      params.websearchtype = "CATEGORY";
    }

    return params;
  };

  return (
    <aside className="w-full md:w-64 lg:w-72 flex-shrink-0 bg-white rounded-2xl shadow-sm border border-gray-100 p-5 self-start">

      {/* ── Browse Catalogue ── */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Browse Catalogue</h3>
        <button
          onClick={handleResetFilters}
          className="text-blue-500 text-xs font-semibold hover:text-blue-700 transition-colors"
        >
          All topics
        </button>
      </div>

      {/* Search input */}
      <div className="relative mb-3">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
        <input
          type="text"
          placeholder="Search categories..."
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-gray-100 rounded-xl text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-100 transition"
        />
      </div>

      {/* Category list */}
      <div className="max-h-[340px] overflow-y-auto space-y-0.5 -mx-1 px-1 mb-5">
        {filteredCategories.length ? (
          filteredCategories.map((cat) => {
            const isSelected = selectedCategories.includes(cat.CategoryID);
            const count = cat.TotalBook || cat.BookCount || cat.Count || null;
            return (
              <button
                key={`cat-${cat.CategoryID || cat.CategoryDesc}`}
                onClick={() => handleCheckboxChange(cat.CategoryID)}
                className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl transition-colors text-left ${
                  isSelected ? "bg-blue-50" : "hover:bg-gray-50"
                }`}
              >
                <span className={`flex-1 text-sm font-medium truncate ${isSelected ? "text-blue-700" : "text-gray-800"}`}>
                  {cat.CategoryDesc || "Unnamed Category"}
                </span>
                {count ? (
                  <span className="flex-shrink-0 text-[11px] bg-gray-100 text-gray-500 font-medium px-2 py-0.5 rounded-full">
                    {Number(count).toLocaleString()}
                  </span>
                ) : null}
              </button>
            );
          })
        ) : (
          <p className="text-sm text-gray-400 text-center py-8">No categories found.</p>
        )}
      </div>

      {/* ── Divider ── */}
      <div className="border-t border-gray-100 mb-4" />

      {/* ── Advanced Search / Filter block ── */}
      <div className="rounded-2xl p-4" style={{ background: "#0d1117" }}>
        <h3 className="text-[15px] font-bold text-white mb-4">Advanced Search</h3>
        <div className="space-y-4">

          {/* Rights Type */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400 mb-1.5">Rights Type</label>
            <select
              value={searchFilters.rightsType || ""}
              onChange={(e) => handleSearchFilterChange("rightsType", e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded-xl text-gray-200 focus:outline-none"
              style={{ background: "#161b27", border: "1px solid #2a3050" }}
            >
              <option value="">Any rights</option>
              <option value="Translation">Translation</option>
              <option value="Audio">Audio</option>
              <option value="Film / TV">Film / TV</option>
            </select>
          </div>

          {/* Language */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400 mb-1.5">Language</label>
            <select
              value={searchFilters.language || ""}
              onChange={(e) => handleSearchFilterChange("language", e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded-xl text-gray-200 focus:outline-none"
              style={{ background: "#161b27", border: "1px solid #2a3050" }}
            >
              <option value="">Any language</option>
              <option value="English">English</option>
              <option value="Japanese">Japanese</option>
              <option value="Hindi">Hindi</option>
            </select>
          </div>

          {/* Territory */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400 mb-1.5">Territory</label>
            <input
              type="text"
              placeholder="Worldwide, India, Japan..."
              value={searchFilters.territory || ""}
              onChange={(e) => handleSearchFilterChange("territory", e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded-xl text-gray-200 placeholder-gray-500 focus:outline-none"
              style={{ background: "#161b27", border: "1px solid #2a3050" }}
            />
          </div>

          {/* Apply Filters */}
          <button
            onClick={handleAdvancedSearch}
            className="w-full py-3 text-white text-sm font-bold rounded-xl transition-opacity hover:opacity-90"
            style={{ background: "#5b5ef4" }}
          >
            Apply Filters
          </button>
        </div>
      </div>

      {/* Advanced Search Modal */}
      {advancedSearchOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b-2 border-black-500">
              <h2 className="text-2xl font-bold text-black">Advanced Search</h2>
              <button
                onClick={handleCloseAdvancedSearch}
                className="text-red-500 text-3xl hover:text-red-700 font-bold"
              >
                ✕
              </button>
            </div>

            {/* Modal Content */}
            <form onSubmit={handleSearchSubmit} className="p-6 space-y-6">
              <div>
                <label className="block text-black-500 font-bold text-sm mb-2">
                  Sort By
                </label>
                <select
                  value={searchFilters.sortBy}
                  onChange={(e) =>
                    handleSearchFilterChange("sortBy", e.target.value)
                  }
                  className="w-full p-3 border-2 border-gray-300 rounded focus:outline-none focus:border-black-500"
                >
                  <option value="ISBN">ISBN</option>
                  <option value="Title">Title</option>
                  <option value="Author">Author</option>
                  <option value="Publisher">Publisher</option>
                  <option value="Release Date">Release Date</option>
                </select>
              </div>
              {/* Title & Author Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-black-500 font-bold text-sm mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    placeholder="Keywords..."
                    value={searchFilters.title}
                    onChange={(e) =>
                      handleSearchFilterChange("title", e.target.value)
                    }
                    className="w-full p-3 border-2 border-gray-300 rounded focus:outline-none focus:border-black-500"
                  />
                </div>
                <div>
                  <label className="block text-black-500 font-bold text-sm mb-2">
                    Author
                  </label>
                  <input
                    type="text"
                    placeholder="Keywords..."
                    value={searchFilters.author}
                    onChange={(e) =>
                      handleSearchFilterChange("author", e.target.value)
                    }
                    className="w-full p-3 border-2 border-gray-300 rounded focus:outline-none focus:border-black-500"
                  />
                </div>
              </div>

              {/* Publisher & Genre Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-black-500 font-bold text-sm mb-2">
                    Publisher
                  </label>
                  <input
                    type="text"
                    placeholder="Keywords"
                    value={searchFilters.publisher}
                    onChange={(e) =>
                      handleSearchFilterChange("publisher", e.target.value)
                    }
                    className="w-full p-3 border-2 border-gray-300 rounded focus:outline-none focus:border-black-500"
                  />
                </div>
                <div>
                  <label className="block text-black-500 font-bold text-sm mb-2">
                    Genre
                  </label>
                  <select
                    value={searchFilters.genre}
                    onChange={(e) =>
                      handleSearchFilterChange("genre", e.target.value)
                    }
                    onFocus={(e) => {
                      e.currentTarget.scrollIntoView({ block: "center" });
                    }}
                    className="w-full p-3 border-2 border-gray-300 rounded focus:outline-none focus:border-black-500"
                  >
                    <option value="">Select ▼</option>
                    {categories.map((cat) => (
                      <option
                        key={`genre-${cat.CategoryID || cat.CategoryDesc}`}
                        value={cat.CategoryID || cat.CategoryDesc}
                      >
                        {cat.CategoryDesc || "Unnamed Category"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* ISBN */}
              <div>
                <label className="block text-black-500 font-bold text-sm mb-2">
                  ISBN
                </label>
                <input
                  type="text"
                  placeholder="ISBN"
                  value={searchFilters.isbn}
                  onChange={(e) =>
                    handleSearchFilterChange("isbn", e.target.value)
                  }
                  className="w-full p-3 border-2 border-gray-300 rounded focus:outline-none focus:border-black-500"
                />
              </div>

              {/* Released Date */}
              <div>
                <label className="block text-black-500 font-bold text-sm mb-2">
                  Released Date
                </label>
                <input
                  type="date"
                  value={searchFilters.releaseDate}
                  onChange={(e) =>
                    handleSearchFilterChange("releaseDate", e.target.value)
                  }
                  className="w-40 p-2 border-2 border-gray-300 rounded focus:outline-none focus:border-black-500"
                />
              </div>

              {/* Available Rights */}
              <div className="bg-yellow-50 p-4 rounded border-2 border-yellow-200">
                <label className="flex items-center gap-2 mb-2">
                  <input
                    type="checkbox"
                    checked={searchFilters.availableRights}
                    onChange={(e) =>
                      handleSearchFilterChange(
                        "availableRights",
                        e.target.checked,
                      )
                    }
                    className="w-4 h-4"
                  />
                  <span className="text-black-500 font-bold text-sm">
                    Available rights
                  </span>
                </label>
                <p className="text-xs text-gray-600 mb-3">
                  This information will be available once you have created your
                  account. Once created, you can also contact the licensor.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/Registration")}
                  className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 font-bold text-sm transition"
                >
                  ▶ Create an Account
                </button>
              </div>

              {/* Checkboxes */}
              <div className="flex gap-6">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={searchFilters.visualizationInterest}
                    onChange={(e) =>
                      handleSearchFilterChange(
                        "visualizationInterest",
                        e.target.checked,
                      )
                    }
                    className="w-4 h-4"
                  />
                  <span className="text-black-500 text-sm font-semibold">
                    Interested in Visualization
                  </span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={searchFilters.sampleReading}
                    onChange={(e) =>
                      handleSearchFilterChange(
                        "sampleReading",
                        e.target.checked,
                      )
                    }
                    className="w-4 h-4"
                  />
                  <span className="text-black-500 text-sm font-semibold">
                    Sample Reading
                  </span>
                </label>
              </div>

              {/* Search Button */}
              <div className="flex justify-center gap-4 pt-4">
                <button
                  type="submit"
                  className="bg-emerald-600 text-white px-12 py-3 rounded hover:bg-emerald-700 font-bold text-lg"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={handleCloseAdvancedSearch}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 p-3 rounded"
                >
                  ✕
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </aside>
  );
};

export default CategorySidebar;
