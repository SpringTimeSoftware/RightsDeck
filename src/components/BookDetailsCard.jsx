import React, { memo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Star, BookOpen, User, AlertCircle } from "lucide-react";
import { uploadBookPdf } from "../services/api";

const getAuthor = (book) => {
  const raw = book?.AuthorName || book?.Author || "";
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toUpperCase() === "NA" || trimmed.toUpperCase() === "N/A") {
    return "";
  }
  return trimmed;
};

const BookDetailsCard = memo(({ 
  book, 
  rightsRows,
  bookImages, 
  selectedImage, 
  setSelectedImage,
  userRating,
  handleRatingClick,
  isLoggedIn,
  userType,
  userData,
  showZoom,
  setShowZoom,
  zoomPos,
  handleMouseMove,
  activeTab,
  setActiveTab,
  setShowRightsModal,
  setShowSampleModal,
  setShowMessageModal,
  setMessageSubject,
  setMessageContent 
}) => {
//  console.log(rightsRows);
  const pdfInputRef = useRef(null);
  const [uploadedPdfName, setUploadedPdfName] = useState("");
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState("");
  const [uploadedPdfUrl, setUploadedPdfUrl] = useState("");
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const maxPdfSizeBytes = 10 * 1024 * 1024;
  const isPublisher = userType === "Publisher";
  const isBuyer = !isPublisher;
  const normalizeYesNo = (value) => {
    if (value === undefined || value === null || value === "") {
      return "";
    }
    const normalized = String(value).toLowerCase();
    if (["yes", "y", "true", "1"].includes(normalized)) return "Yes";
    if (["no", "n", "false", "0"].includes(normalized)) return "No";
    return "";
  };

  const [ebookRightsSelection, setEbookRightsSelection] = useState("");
  const [audioRightsSelection, setAudioRightsSelection] = useState("");
  const [translationRightsSelection, setTranslationRightsSelection] = useState("");

  const getUploadMetadata = () => ({
    isbn: book?.ISBN || "",
    bookCode: book?.BookCode || "",
    bookName: book?.BookName || "",
    publisherName: book?.PublisherName || "",
    userName: userData?.CustName || "",
    userEmail: userData?.EmailID || "",
    userId: userData?.CustID || "",
  });

  const uploadSelectedPdf = async (file) => {
    setUploadError("");
    setIsUploadingPdf(true);
    setUploadedPdfUrl("");

    try {
      const response = await uploadBookPdf({
        file,
        metadata: getUploadMetadata(),
      });

      const uploadedUrl =
        response?.FileUrl ||
        response?.fileUrl ||
        response?.url ||
        response?.URL ||
        response?.Location ||
        response?.Data?.FileUrl ||
        response?.Data?.fileUrl ||
        response?.Data?.Url ||
        response?.Data?.URL ||
        "";

      if (uploadedUrl) {
        setUploadedPdfUrl(uploadedUrl);
      }

      alert("PDF uploaded successfully.");
    } catch (error) {
      console.error("PDF upload failed:", error);
      setUploadError(error.message || "Failed to upload PDF.");
    } finally {
      setIsUploadingPdf(false);
    }
  };

  React.useEffect(() => {
    setEbookRightsSelection(
      normalizeYesNo(rightsRows?.[0]?.EbookRightsAvailable)
    );
    setAudioRightsSelection(
      normalizeYesNo(rightsRows?.[0]?.AudioBookRightsAvailable)
    );
    setTranslationRightsSelection(
      normalizeYesNo(rightsRows?.[0]?.TranslationRightsAvailable)
    );
  }, [rightsRows]);

  React.useEffect(() => {
    return () => {
      if (pdfPreviewUrl) {
        URL.revokeObjectURL(pdfPreviewUrl);
      }
    };
  }, [pdfPreviewUrl]);

  const handlePdfUploadClick = () => {
    if (isUploadingPdf) return;
    if (pdfInputRef.current) {
      pdfInputRef.current.value = "";
      pdfInputRef.current.click();
    }
  };

  const handlePdfChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type?.includes("pdf")) {
      alert("Please upload a PDF file.");
      event.target.value = "";
      return;
    }

    if (file.size > maxPdfSizeBytes) {
      alert("File size must be 10MB or less.");
      event.target.value = "";
      return;
    }

    if (pdfPreviewUrl) {
      URL.revokeObjectURL(pdfPreviewUrl);
    }

    const previewUrl = URL.createObjectURL(file);
    setUploadedPdfName(file.name);
    setPdfPreviewUrl(previewUrl);
    setUploadedPdfUrl("");
    setUploadError("");

    await uploadSelectedPdf(file);
  };

  const handlePdfView = () => {
    const targetUrl = uploadedPdfUrl || pdfPreviewUrl;
    if (!targetUrl) return;
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  const RightsField = ({ label, selection, setSelection, stateKey }) => (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0">
      <span className="text-[13px] text-gray-500 font-medium">{label}</span>
      {isPublisher ? (
        <div className="flex items-center gap-3">
          {["Yes", "No"].map((opt) => (
            <label key={opt} className="inline-flex items-center gap-1.5 text-sm text-gray-700 cursor-pointer">
              <input type="radio" value={opt} checked={selection === opt}
                onChange={() => setSelection(opt)} className="accent-indigo-600" />
              {opt}
            </label>
          ))}
        </div>
      ) : (
        <div className={`relative group ${isBuyer ? "cursor-not-allowed" : ""}`}>
          <span className={`text-[13px] font-semibold px-2.5 py-0.5 rounded-full ${
            selection === "Yes" ? "bg-green-50 text-green-700" :
            selection === "No"  ? "bg-red-50 text-red-600"    :
            "bg-gray-100 text-gray-400"}`}>
            {selection || "—"}
          </span>
          {isBuyer && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded-lg py-1.5 px-3 whitespace-nowrap z-50 shadow-lg">
              Only the publisher can enable this
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-800" />
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-5">

      {/* ── LEFT: Image + Quick Info ── */}
      <div className="space-y-4">

        {/* Cover Image */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
          <div
            className="relative bg-gradient-to-br from-gray-100 to-gray-200 cursor-crosshair"
            style={{ aspectRatio: "3/4", maxHeight: 380 }}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setShowZoom(true)}
            onMouseLeave={() => setShowZoom(false)}
          >
            <img
              src={bookImages[selectedImage]}
              alt={book.BookName}
              className="w-full h-full object-contain"
            />
            {showZoom && (
              <div className="fixed inset-0 z-[999] bg-black/70 flex items-center justify-center pointer-events-none">
                <div className="w-[90vw] h-[90vh] overflow-hidden rounded-3xl shadow-2xl bg-white flex items-center justify-center">
                  <img
                    src={bookImages[selectedImage]}
                    alt="Zoomed"
                    className="w-full h-full object-contain transition-none"
                    style={{
                      transform: "scale(2)",
                      transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Info */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-600 mb-3">
            Quick Info
          </h4>
          {[
            ["Publisher", book.PublisherName],
            ["ISBN", book.ISBN],
            ["Subject", book.Displaysubject],
            ["Language", rightsRows[0]?.LanguageName],
            ["Territory", rightsRows[0]?.TerritoryName],
          ].map(([label, val]) => val ? (
            <div key={label} className="flex items-start justify-between py-2 border-b border-gray-100 last:border-0 gap-2">
              <span className="text-[12px] text-gray-400 font-medium flex-shrink-0">{label}</span>
              <span className="text-[13px] text-gray-900 font-semibold text-right">{val}</span>
            </div>
          ) : null)}

          {/* Rights toggles */}
          <div className="mt-2 pt-2 border-t border-gray-100">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-gray-400 mb-1">Rights</p>
            <RightsField label="eBook Rights"       selection={ebookRightsSelection}       setSelection={setEbookRightsSelection} />
            <RightsField label="Audio Rights"       selection={audioRightsSelection}       setSelection={setAudioRightsSelection} />
            <RightsField label="Translation Rights" selection={translationRightsSelection} setSelection={setTranslationRightsSelection} />
          </div>
        </div>
      </div>

      {/* ── RIGHT: Details ── */}
      <div className="space-y-4">

        {/* Title block */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-7 py-6">
          {book.Displaysubject && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-600 mb-3">
              <BookOpen className="w-3.5 h-3.5" />
              {book.Displaysubject}
            </span>
          )}
          <h1 className="text-2xl lg:text-3xl font-black text-gray-900 leading-tight mb-2">
            {book.BookName || "Untitled Book"}
          </h1>
          {getAuthor(book) && (
            <p className="flex items-center gap-2 text-base text-gray-500 mb-3">
              <User className="w-4 h-4" />
              by <span className="font-semibold text-gray-700">{getAuthor(book)}</span>
            </p>
          )}

          {/* Stars */}
          <div className="flex items-center gap-1 mb-4">
            {[1,2,3,4,5].map((star) => (
              <button key={star} onClick={() => handleRatingClick(star)}
                className={`transition-colors ${star <= userRating ? "text-yellow-400" : "text-gray-200 hover:text-yellow-300"}`}>
                <Star className="w-5 h-5 fill-current" />
              </button>
            ))}
            <span className="text-xs text-gray-400 ml-1">Rate this title</span>
          </div>

          {/* Price */}
          {book.SalePrice && (
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl font-black text-indigo-700">₹{book.SalePrice}</span>
              {book.DiscountPrice && book.DiscountPrice !== book.SalePrice && (
                <>
                  <span className="text-base text-gray-400 line-through">₹{book.DiscountPrice}</span>
                  <span className="text-xs font-bold bg-red-50 text-red-600 px-2 py-0.5 rounded-full border border-red-100">
                    Save ₹{(book.DiscountPrice - book.SalePrice).toFixed(2)}
                  </span>
                </>
              )}
            </div>
          )}

          {/* Action Buttons */}
          {isLoggedIn && (
            <div className="flex flex-wrap gap-3">
              {isPublisher ? (
                <button onClick={() => setShowRightsModal(true)}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm transition">
                  Create Rights
                </button>
              ) : (
                <>
                  <button onClick={() => setShowSampleModal(true)}
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm transition">
                    Request Sample
                  </button>
                  <button onClick={() => {
                    setMessageSubject(book.BookName || "");
                    setMessageContent(`Book: ${book.BookName} - ${window.location.origin}/book-details/${book.ISBN || ""}`);
                    setShowMessageModal(true);
                  }}
                    className="px-6 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-sm font-bold transition">
                    Message Publisher
                  </button>
                </>
              )}
            </div>
          )}

          {uploadedPdfName && (
            <div className="mt-3 flex items-center gap-3">
              <p className="text-sm text-gray-600">PDF: <span className="font-semibold text-gray-800">{uploadedPdfName}</span></p>
              {(pdfPreviewUrl || uploadedPdfUrl) && (
                <button type="button" onClick={handlePdfView}
                  className="px-3 py-1 rounded-lg text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition">
                  View
                </button>
              )}
            </div>
          )}
          {isUploadingPdf && <p className="mt-2 text-sm text-indigo-600">Uploading PDF…</p>}
          {uploadError   && <p className="mt-2 text-sm text-red-600">Upload failed: {uploadError}</p>}
          {uploadedPdfUrl && (
            <div className="mt-2 text-sm text-green-700 flex gap-2 flex-wrap">
              <span className="font-semibold">Uploaded:</span>
              <a href={uploadedPdfUrl} target="_blank" rel="noopener noreferrer" className="underline break-all">{uploadedPdfUrl}</a>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex border-b border-gray-100">
            {["details", "abstract", "author"].map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 px-4 text-sm font-semibold capitalize transition-colors ${
                  activeTab === tab
                    ? "text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50"
                    : "text-gray-400 hover:text-gray-700 hover:bg-gray-50"
                }`}>
                {tab}
              </button>
            ))}
          </div>

          <div className="p-5">
            {activeTab === "details" && (
              <div className="space-y-1">
                {[
                  ["ISBN / Book Code", book.ISBN],
                  ["Book Name",        book.BookName],
                  ["Author",           getAuthor(book) || "-"],
                  ["Publisher",        book.PublisherName],
                  ["Publisher ID",     book.PublisherID],
                  ["Subject",          book.Displaysubject],
                  ["No. of Pages",     rightsRows[0]?.TotalPages || "N/A"],
                ].map(([label, val]) => (
                  <div key={label} className="flex items-start gap-4 py-2.5 border-b border-gray-100 last:border-0">
                    <span className="text-[12px] text-gray-400 font-medium w-36 flex-shrink-0">{label}</span>
                    <span className="text-[13px] text-gray-900 font-semibold">
                      {val || (isLoggedIn ? "N/A" : "Login to view")}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "abstract" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-gray-400 mb-2">Abstract</p>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {book.Abstract || `${book.BookName} by ${getAuthor(book) || "the author"} reflects on new worlds and ideas with every page.`}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-gray-400 mb-2">Quick Facts</p>
                  {[["Author", getAuthor(book) || "-"], ["Publisher", book.PublisherName || "-"], ["ISBN", book.ISBN || "-"]].map(([l, v]) => (
                    <div key={l} className="flex gap-2 text-sm">
                      <span className="text-gray-500 font-medium w-20">{l}:</span>
                      <span className="text-gray-900 font-semibold">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "author" && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-gray-400 mb-3">Author</p>
                <div className="flex items-center gap-3 mb-3">
                  <span className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-base flex-shrink-0">
                    {(getAuthor(book) || "A").charAt(0).toUpperCase()}
                  </span>
                  <span className="text-base font-bold text-gray-900">{getAuthor(book) || "Unknown Author"}</span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {getAuthor(book) || "The Author"} is a distinguished author known for their contribution to literature. With years of experience in writing and research, they create works that resonate with readers across different backgrounds and interests.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Login Prompt */}
        {!isLoggedIn && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-6 py-5 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-gray-900 mb-1">Want full details?</h3>
              <p className="text-sm text-gray-600 mb-3">
                Login or register to access complete book details, pricing and rights features.
              </p>
              <Link to="/Registration"
                className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-6 rounded-xl text-sm font-bold transition">
                Register Now
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

BookDetailsCard.displayName = 'BookDetailsCard';

export default BookDetailsCard;

