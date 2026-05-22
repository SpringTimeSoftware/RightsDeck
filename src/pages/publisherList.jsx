import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import LayoutWithSidebar from "../components/Layout/LayoutWithSidebar";
import Loader from "../components/loder";
import { usePageLoader } from "../hooks/usePageLoader";
import { fetchHomePageSearchData } from "../services/api";



const PublisherSearch = () => {
  const [publishers, setPublishers] = useState([]);
  const [filteredPublishers, setFilteredPublishers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLetter, setSelectedLetter] = useState("");

  useEffect(() => {
    fetchPublishers();
  }, []);

  const normalizePublisher = (item) => {
    const name = (item?.PublisherName || item?.Publisher || "").trim();
    const id = (item?.PublisherID || "").trim();
    return {
      ...item,
      PublisherName: name,
      PublisherID: id || name,
    };
  };

  const fetchPublishers = async () => {
  try {
    const params = {
      websearchtype: "ALL",
      TitleCategoryID: "",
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
      Sortby: "Latest",         // Latest books ke liye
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

    const response = await fetchHomePageSearchData(params);
    const list = Array.isArray(response) ? response : response?.data || [];

    if (!Array.isArray(list)) {
      console.error("Invalid publisher response");
      return;
    }

    // Duplicate remove by PublisherID (fallback to PublisherName)
    const uniqueMap = new Map();
    list.forEach((item) => {
      const normalized = normalizePublisher(item);
      const key = normalized.PublisherID || normalized.PublisherName;
      if (!key) return;
      if (!uniqueMap.has(key)) uniqueMap.set(key, normalized);
    });

    const uniquePublishers = Array.from(uniqueMap.values());

    // Sort by PublisherName
    const sorted = uniquePublishers.sort((a, b) =>
      (a.PublisherName || "").localeCompare(b.PublisherName || "")
    );

    setPublishers(sorted);
    setFilteredPublishers(sorted);

  } catch (err) {
    console.error("Failed to fetch publishers", err);
  }
};

  useEffect(() => {
    let filtered = publishers;

    if (searchTerm) {
      filtered = filtered.filter((pub) =>
        (pub.PublisherName || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      );
    }

    if (selectedLetter) {
      filtered = filtered.filter((pub) =>
        (pub.PublisherName || "")
          .toLowerCase()
          .startsWith(selectedLetter.toLowerCase())
      );
    }

    setFilteredPublishers(filtered);
  }, [searchTerm, selectedLetter, publishers]);

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const availableLetters = new Set(
    publishers.map((p) => (p.PublisherName || "").charAt(0).toUpperCase())
  );
  const isLoading = usePageLoader(2000); // 1. seconds

if (isLoading) {
  return <Loader />;
}

  return (
    <LayoutWithSidebar>
      <div className="space-y-4">

        {/* ── Hero Card ── */}
        <div className="bg-white rounded-2xl px-7 py-6 shadow-sm">
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.16em] text-indigo-600 mb-2">
            Directory
          </span>
          <h1 className="text-2xl font-black text-gray-900 mb-1">Publishers</h1>
          <p className="text-sm text-gray-400 mb-5">
            Browse and discover publishers from around the world
          </p>

          {/* Search */}
          <div className="relative max-w-md">
            <input
              type="text"
              placeholder="Search publisher by name..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setSelectedLetter(""); }}
              className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:bg-white transition"
            />
            <svg className="absolute right-3 top-2.5 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
            </svg>
          </div>
        </div>

        {/* ── A–Z Filter ── */}
        <div className="bg-white rounded-2xl px-7 py-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[15px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Filter by Letter
            </span>
            {selectedLetter && (
              <button
                onClick={() => { setSelectedLetter(""); setSearchTerm(""); }}
                className="text-[20px] font-bold text-indigo-600 hover:underline border-none bg-transparent transition  "
              >
                Clear filter
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {alphabet.map((letter) => {
              const isAvailable = availableLetters.has(letter);
              const isSelected = selectedLetter === letter;
              return (
                <button
                  key={letter}
                  onClick={() => { setSelectedLetter(letter); setSearchTerm(""); }}
                  disabled={!isAvailable}
                  className={`w-10 h-25 rounded-lg text font-bold transition ${
                    isSelected
                      ? "bg-[#071428] text-white shadow-sm"
                      : isAvailable
                        ? "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                        : "bg-gray-50 text-gray-300 cursor-not-allowed"
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Publisher List ── */}
        <div className="bg-white rounded-2xl px-7 py-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold text-gray-700">
              {filteredPublishers.length} publisher{filteredPublishers.length !== 1 ? "s" : ""} found
              {selectedLetter && <span className="text-indigo-600"> — &quot;{selectedLetter}&quot;</span>}
              {searchTerm && <span className="text-indigo-600"> — &quot;{searchTerm}&quot;</span>}
            </span>
          </div>

          {filteredPublishers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredPublishers.map((pub, i) => (
                <Link
                  key={pub.PublisherID || pub.PublisherName || i}
                  to={`/publisher-details/${pub.PublisherID}`}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50 transition group"
                >
                  <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-indigo-50 group-hover:bg-indigo-100 flex items-center justify-center text-xs font-black text-indigo-600 transition">
                    {(pub.PublisherName || "?").charAt(0).toUpperCase()}
                  </span>
                  <span className="text-sm font-semibold text-gray-800 group-hover:text-indigo-700 transition truncate">
                    {pub.PublisherName || "Unnamed Publisher"}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-3">
                <svg className="w-5 h-5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2m14 0V9a2 2 0 0 0-2-2M5 11V9a2 2 0 0 1 2-2m0 0V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2M7 7h10" />
                </svg>
              </div>
              <p className="text-sm font-semibold text-gray-400">No publishers found</p>
              <p className="text-xs text-gray-300 mt-1">Try a different letter or search term</p>
            </div>
          )}
        </div>

      </div>
    </LayoutWithSidebar>
  );
};

export default PublisherSearch;
