import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  lazy,
  Suspense,
} from "react";
import { useLocation, Link, useNavigate, useParams } from "react-router-dom";
import {
  Star,
  Heart,
  Share2,
  BookOpen,
  User,
  ArrowLeft,
  Info,
  AlertCircle,
} from "lucide-react";
import {
  fetchHomePageSearchData,
  fetchLanguage,
  fetchRightsAvailability,
  fetchTerritory,
  insertRightsAvailability,
} from "../services/api";
import BookDetailsCard from "../components/BookDetailsCard";
import RightsTable from "../components/RightsTable";
import { useIsAuthenticated, useUserType, useUser } from "../store/hooks";

// Lazy load heavy components
const RightsModal = lazy(() => import("../components/modals/RightsModal"));
const SampleModal = lazy(() => import("../components/modals/SampleModal"));
const MessageModal = lazy(() => import("../components/modals/MessageModal"));

const BookDetails = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { bookCode } = useParams();
  const normalizeText = (value) => (value ?? "").toString().trim();
  const matchesCode = (book, targetCode) => {
    const normalizedTarget = normalizeText(targetCode).toUpperCase();
    if (!normalizedTarget) return false;

    const isbn = normalizeText(book.ISBN).toUpperCase();
    const code = normalizeText(book.BookCode).toUpperCase();
    const productId = normalizeText(book.ProductID).toUpperCase();

    return (
      isbn === normalizedTarget ||
      code === normalizedTarget ||
      productId === normalizedTarget
    );
  };

  // Memoize initialBooks to prevent unnecessary re-renders
  const initialBooks = useMemo(() => {
    return state?.books || (state?.book ? [state.book] : []);
  }, [state]);

  // State variables
  const [results, setResults] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [userRating, setUserRating] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [activeTab, setActiveTab] = useState("details");
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [showZoom, setShowZoom] = useState(false);
  const [showRightsModal, setShowRightsModal] = useState(false);
  const [showSampleModal, setShowSampleModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageSubject, setMessageSubject] = useState("");
  const [messageContent, setMessageContent] = useState("");

  // Store selected as objects
  const [selectedLanguages, setSelectedLanguages] = useState([]);
  const [languageOptions, setLanguageOptions] = useState([]);
  const [selectedTerritories, setSelectedTerritories] = useState([]);
  const [excludedTerritories, setExcludedTerritories] = useState([]);
  const [territoryOptions, setTerritoryOptions] = useState([]);
  const [excludedLanguages, setExcludedLanguages] = useState([]);
  const [rightsRows, setRightsRows] = useState([]);
  const [format, setFormat] = useState("Print");
  const [validFrom, setValidFrom] = useState("");
  const [validTo, setValidTo] = useState("");
  const [agreementExpiryDate, setAgreementExpiryDate] = useState("");
  const [termOfContract, setTermOfContract] = useState("");
  const [unitProduce, setUnitProduce] = useState("");
  const [estimatedRetailPrice, setEstimatedRetailPrice] = useState("");
  const [notes, setNotes] = useState("");
  const [refreshRights, setRefreshRights] = useState(0); // Add refresh trigger

  // Field validation errors
  const [validationErrors, setValidationErrors] = useState({
    format: false,
    languages: false,
    territories: false,
    termOfContract: false,
    agreementExpiryDate: false,
  });

  // Redux selectors for user data
  const isLoggedIn = useIsAuthenticated();
  const userType = useUserType();
  const user = useUser();

  // Filtered language options to prevent duplicates across dropdowns
  const availableLanguagesForSelection = useMemo(() => {
    return languageOptions.filter(
      (lang) =>
        !excludedLanguages.some((excluded) => excluded.LangID === lang.LangID)
    );
  }, [languageOptions, excludedLanguages]);

  const availableLanguagesForExclusion = useMemo(() => {
    return languageOptions.filter(
      (lang) =>
        !selectedLanguages.some((selected) => selected.LangID === lang.LangID)
    );
  }, [languageOptions, selectedLanguages]);

  // Filtered territory options to prevent duplicates across dropdowns
  const availableTerritoriesForSelection = useMemo(() => {
    return territoryOptions.filter(
      (territory) =>
        !excludedTerritories.some(
          (excluded) => excluded.TerrID === territory.TerrID
        )
    );
  }, [territoryOptions, excludedTerritories]);

  const availableTerritoriesForExclusion = useMemo(() => {
    return territoryOptions.filter(
      (territory) =>
        !selectedTerritories.some(
          (selected) => selected.TerrID === territory.TerrID
        )
    );
  }, [territoryOptions, selectedTerritories]);

  // Memoized book images function
  const getBookImages = useCallback((book) => {
    const raw =
      book?.ImagePath || book?.Image1 || book?.ImgPath ||
      book?.ImageURL || book?.ImageUrl || book?.Thumbnail ||
      book?.CoverImage || book?.Cover || "";
    const v = String(raw || "").trim();
    let mainImage;
    if (!v) {
      mainImage = "https://placehold.co/300x400?text=No+Image";
    } else if (v.startsWith("http://") || v.startsWith("https://")) {
      mainImage = v;
    } else {
      mainImage = `https://apiisbndata.cloudpub.in${v}`;
    }
    return [mainImage];
  }, []);

  // Consolidated API data fetching
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [territoryResponse, languageResponse] = await Promise.all([
          fetchTerritory(),
          fetchLanguage(),
        ]);

        if (territoryResponse.Status === "Success") {
          setTerritoryOptions(territoryResponse.Data);
        }

        if (languageResponse.Status === "Success") {
          setLanguageOptions(languageResponse.Data);
        }
      } catch (error) {
        console.error("Error fetching initial data:", error);
      }
    };

    fetchInitialData();
  }, []);

  // Rights availability fetch - only when ISBN is available and changes
  const fetchRightsData = useCallback(
    async (isbn) => {
      if (!isbn) return;

      try {
        const res = await fetchRightsAvailability(isbn);
        if (res.Status === "Success") {
          setRightsRows(res.Data);
        }
      } catch (error) {
        console.error("Error fetching rights availability:", error);
      }
    },
    [refreshRights]
  );

  useEffect(() => {
    // Only fetch if we have results and ISBN is available
    if (results.length > 0 && results[0]?.ISBN) {
      fetchRightsData(results[0].ISBN);
    }
  }, [results, refreshRights, fetchRightsData]); // Add refreshRights to dependency array

  // Book fetch by bookCode
  useEffect(() => {
    const fetchBooksByCode = async (code) => {
      const trimmedCode = normalizeText(code);
      if (!trimmedCode) return;

      try {
        const params = {
          websearchtype: "ALL",
          TitleCategoryID: "",
          iBranchID: 9,
          iCompanyID: 1,
          OtherCountry: "INDIA",
          PageNumber: 1,
          PageSize: 100,
          websearchText: trimmedCode,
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
        const result = Array.isArray(data) ? data : [];
        const matched = result.filter((book) => matchesCode(book, trimmedCode));

        if (
          !result.length ||
          !result.some((book) => {
            const isbn = normalizeText(book.ISBN);
            const code = normalizeText(book.BookCode);
            const productId = normalizeText(book.ProductID);
            const name = normalizeText(book.BookName);
            return isbn || code || productId || name;
          })
        ) {
          alert(
            "The book details could not be found by that ISBN, code, or name."
          );
          setResults([]);
          return;
        }

        // console.log("Book fetch successful:", result);
        setResults(matched.length ? matched : result);
      } catch (error) {
        console.error("Book fetch failed:", error);
        setResults([]);
      }
    };

    // Use books from navigation state if available, otherwise fetch by bookCode
    if (initialBooks.length) {
      setResults(initialBooks);
    } else if (bookCode) {
      fetchBooksByCode(bookCode);
    }
  }, [bookCode, initialBooks, navigate]); // Added initialBooks and navigate to dependencies

  // Optimized event handlers with useCallback
  const handleMouseMove = useCallback((e) => {
    const { top, left, width, height } =
      e.currentTarget.getBoundingClientRect();
    const x = ((e.pageX - left - window.pageXOffset) / width) * 100;
    const y = ((e.pageY - top - window.pageYOffset) / height) * 100;
    setZoomPos({ x, y });
  }, []);

  const handleRatingClick = useCallback(
    (value) => {
      if (isLoggedIn) {
        setUserRating(value);
        alert(`Thank you! You rated: ${value} stars.`);
      } else {
        alert("Please login to rate this book.");
      }
    },
    [isLoggedIn]
  );

  const handleWishlist = useCallback(() => {
    setIsWishlisted((prev) => !prev);
  }, []);

  const handleShare = useCallback(() => {
    if (navigator.share) {
      navigator.share({
        title: "Book Details",
        text: "Check out this amazing book!",
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  }, []);

  // Language handlers
  const handleLanguageSelect = useCallback(
    (e) => {
      const langObj = languageOptions.find(
        (l) => l.LangID === Number(e.target.value)
      );
      if (
        langObj &&
        !selectedLanguages.some((l) => l.LangID === langObj.LangID)
      ) {
        setSelectedLanguages((prev) => [...prev, langObj]);
      }
    },
    [languageOptions, selectedLanguages]
  );

  const handleRemoveLanguage = useCallback((langId) => {
    setSelectedLanguages((prev) => prev.filter((l) => l.LangID !== langId));
  }, []);

  const handleExcludedLanguageSelect = useCallback(
    (e) => {
      const langObj = languageOptions.find(
        (l) => l.LangID === Number(e.target.value)
      );
      if (
        langObj &&
        !excludedLanguages.some((l) => l.LangID === langObj.LangID)
      ) {
        setExcludedLanguages((prev) => [...prev, langObj]);
      }
    },
    [languageOptions, excludedLanguages]
  );

  const handleRemoveExcludedLanguage = useCallback((langId) => {
    setExcludedLanguages((prev) => prev.filter((l) => l.LangID !== langId));
  }, []);

  // Territory handlers
  const handleTerritorySelect = useCallback(
    (e) => {
      const terrObj = territoryOptions.find(
        (t) => t.TerrID === Number(e.target.value)
      );
      if (
        terrObj &&
        !selectedTerritories.some((t) => t.TerrID === terrObj.TerrID)
      ) {
        setSelectedTerritories((prev) => [...prev, terrObj]);
      }
    },
    [territoryOptions, selectedTerritories]
  );

  const handleRemoveTerritory = useCallback((terrId) => {
    setSelectedTerritories((prev) => prev.filter((t) => t.TerrID !== terrId));
  }, []);

  const handleExcludedTerritorySelect = useCallback(
    (e) => {
      const terrObj = territoryOptions.find(
        (t) => t.TerrID === Number(e.target.value)
      );
      if (
        terrObj &&
        !excludedTerritories.some((t) => t.TerrID === terrObj.TerrID)
      ) {
        setExcludedTerritories((prev) => [...prev, terrObj]);
      }
    },
    [territoryOptions, excludedTerritories]
  );

  const handleRemoveExcludedTerritory = useCallback((terrId) => {
    setExcludedTerritories((prev) => prev.filter((t) => t.TerrID !== terrId));
  }, []);

  // Save rights handler
  const handleSaveRights = useCallback(
    async (id, pdfDetails = {}) => {
      // Clear previous validation errors
      setValidationErrors({
        format: false,
        languages: false,
        territories: false,
        termOfContract: false,
        agreementExpiryDate: false,
      });
 
      // Validate individual fields
      const errors = {
        format: !format || format.trim() === "",
        languages: selectedLanguages.length === 0,
        territories: selectedTerritories.length === 0,
        termOfContract: !termOfContract || termOfContract.trim() === "",
        agreementExpiryDate: !agreementExpiryDate,
      };

      // Check if there are any errors
      const hasErrors = Object.values(errors).some((error) => error);

      if (!id || hasErrors) {
        setValidationErrors(errors);

        // Create specific error messages
        const errorMessages = [];
        if (errors.format) errorMessages.push("Format is required");
        if (errors.languages)
          errorMessages.push("At least one language is required");
        if (errors.territories)
          errorMessages.push("At least one territory is required");
        if (errors.termOfContract)
          errorMessages.push("Term of Contract is required");
        if (errors.agreementExpiryDate)
          errorMessages.push("Agreement Expiry Date is required");

        alert(
          "Please fix the following errors:\n- " + errorMessages.join("\n- ")
        );
        return;
      }

      const numericTerm = Number(termOfContract);
      const termValue =
        termOfContract !== "" && !Number.isNaN(numericTerm)
          ? numericTerm
          : termOfContract || null;

      const bodyData = {
        Id: id, isbn: results[0]?.ISBN || null,
        Format: format,
        Languages: selectedLanguages.map((l) => l.LangID).join(","),
        Territories: selectedTerritories.map((t) => t.TerrID).join(","),
        ExcludedLanguages: excludedLanguages.map((l) => l.LangID).join(","),
        ExcludedTerritories: excludedTerritories.map((t) => t.TerrID).join(","),
        TermOfContract: termValue,
        ReleaseDate: validTo || null,
        AgreementExpiryDate: agreementExpiryDate,
        UnitProduce: unitProduce || null,
        EstimatedRetailPrice: estimatedRetailPrice || null,
        EbookRightsAvailable: null,
        AudioBookRightsAvailable: null, 
        TranslationRightsAvailable: null,
        RightsPdfUrl: pdfDetails?.url || null,
        Notes: notes || null,
      };

      try {
        const response = await insertRightsAvailability(bodyData);
        if (response.Status === "Success") {
          alert(response.Message);
          // Reset form
          setFormat("Print");
          setSelectedLanguages([]);
          setExcludedLanguages([]);
          setSelectedTerritories([]);
          setExcludedTerritories([]);
          setTermOfContract("");
          setValidTo("");
          setAgreementExpiryDate("");
          setUnitProduce("");
          setEstimatedRetailPrice("");
          setNotes("");
          setValidationErrors({
            format: false,
            languages: false,
            territories: false,
            termOfContract: false,
            agreementExpiryDate: false,
          });
          setShowRightsModal(false);

          // Trigger refresh of rights data
          setRefreshRights((prev) => prev + 1);
        } else {
          alert(response.Message || "Failed to save rights.");
        }
      } catch (error) {
        console.error("Error saving rights availability:", error);
        alert(
          error.response?.data?.message ||
            error.message ||
            "Failed to save rights availability. Please try again."
        );
      }
    },
    [
      format,
      selectedLanguages,
      selectedTerritories,
      excludedLanguages,
      excludedTerritories,
      termOfContract,
      validTo,
      agreementExpiryDate,
      unitProduce,
      estimatedRetailPrice,
      notes,
    ]
  );

  return (
    <div className="bg-blue-100 py-6">
      <div className="max-w-screen-2xl mx-auto px-8">

        {/* Top bar: Back + Share */}
        <div className="flex items-center justify-between mb-5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <button
            onClick={handleShare}
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900 transition"
          >
            <Share2 className="w-4 h-4" />
            Share
          </button>
        </div>

        {/* Main content */}
        {results.length ? (
          results.map((book, idx) => {
            const bookImages = getBookImages(book);
            return (
              <div key={idx}>
                <BookDetailsCard
                  book={book}
                  rightsRows={rightsRows}
                  bookImages={bookImages}
                  selectedImage={selectedImage}
                  setSelectedImage={setSelectedImage}
                  userRating={userRating}
                  handleRatingClick={handleRatingClick}
                  isLoggedIn={isLoggedIn}
                  userType={userType}
                  userData={user}
                  showZoom={showZoom}
                  setShowZoom={setShowZoom}
                  zoomPos={zoomPos}
                  handleMouseMove={handleMouseMove}
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  setShowRightsModal={setShowRightsModal}
                  setShowSampleModal={setShowSampleModal}
                  setShowMessageModal={setShowMessageModal}
                  setMessageSubject={setMessageSubject}
                  setMessageContent={setMessageContent}
                />
              </div>
            );
          })
        ) : (
          <div className="bg-white rounded-2xl px-8 py-16 text-center shadow-sm">
            <BookOpen className="w-14 h-14 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">No Book Found</h2>
            <p className="text-sm text-gray-500 mb-6">
              The book details could not be found. Please try searching again.
            </p>
            <Link
              to="/"
              className="inline-block bg-[#071428] hover:opacity-90 text-white py-2.5 px-6 rounded-xl text-sm font-bold transition"
            >
              Back to Home
            </Link>
          </div>
        )}

        {/* Rights Table */}
        {isLoggedIn && (
          <div className="mt-6">
            <RightsTable
              rightsRows={rightsRows}
              setRefreshRights={setRefreshRights}
            />
          </div>
        )}

      </div>

      {/* Lazy Loaded Modals */}
      <Suspense
        fallback={
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white p-4 rounded-lg">Loading...</div>
          </div>
        }
      >
        <RightsModal
          showRightsModal={showRightsModal}
          setShowRightsModal={setShowRightsModal}
          bookData={results[0]}
          format={format}
          setFormat={setFormat}
          selectedLanguages={selectedLanguages}
          setSelectedLanguages={setSelectedLanguages} 
          excludedLanguages={excludedLanguages}
          setExcludedLanguages={setExcludedLanguages}
          selectedTerritories={selectedTerritories}
          setSelectedTerritories={setSelectedTerritories}
          excludedTerritories={excludedTerritories}
          setExcludedTerritories={setExcludedTerritories}
          languageOptions={availableLanguagesForSelection}
          excludedLanguageOptions={availableLanguagesForExclusion}
          territoryOptions={availableTerritoriesForSelection}
          excludedTerritoryOptions={availableTerritoriesForExclusion}
          termOfContract={termOfContract}
          setTermOfContract={setTermOfContract}
          validTo={validTo}
          setValidTo={setValidTo}
          agreementExpiryDate={agreementExpiryDate}
          setAgreementExpiryDate={setAgreementExpiryDate}
          unitProduce={unitProduce}
          setUnitProduce={setUnitProduce}
          estimatedRetailPrice={estimatedRetailPrice}
          setEstimatedRetailPrice={setEstimatedRetailPrice}
          notes={notes}
          setNotes={setNotes}
          validationErrors={validationErrors}
          setValidationErrors={setValidationErrors}
          handleSaveRights={handleSaveRights}
          handleLanguageSelect={handleLanguageSelect}
          handleRemoveLanguage={handleRemoveLanguage}
          handleExcludedLanguageSelect={handleExcludedLanguageSelect}
          handleRemoveExcludedLanguage={handleRemoveExcludedLanguage}
          handleTerritorySelect={handleTerritorySelect}
          handleRemoveTerritory={handleRemoveTerritory}
          handleExcludedTerritorySelect={handleExcludedTerritorySelect}
          handleRemoveExcludedTerritory={handleRemoveExcludedTerritory}
          getBookImages={getBookImages}
        />

        <SampleModal
          showSampleModal={showSampleModal}
          setShowSampleModal={setShowSampleModal}
          bookData={results[0]}
        />

        <MessageModal
          showMessageModal={showMessageModal}
          setShowMessageModal={setShowMessageModal}
          messageSubject={messageSubject}
          setMessageSubject={setMessageSubject}
          messageContent={messageContent}
          setMessageContent={setMessageContent}
          bookData={results[0]}
          userData={user}
        />
      </Suspense>
    </div>
  );
};

export default BookDetails;
