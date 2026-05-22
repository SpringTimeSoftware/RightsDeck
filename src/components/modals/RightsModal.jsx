import React, { memo, useEffect, useRef, useState } from "react";
import { uploadBookPdf } from "../../services/api";

// ─── Tiny helpers ──────────────────────────────────────────────────────────────
const Tag = ({ label, onRemove }) => (
  <span className="inline-flex items-center gap-1 bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold px-2.5 py-1 rounded-full">
    {label}
    <button
      type="button"
      onClick={onRemove}
      className="ml-0.5 w-4 h-4 rounded-full flex items-center justify-center hover:bg-indigo-200 transition-colors text-indigo-500 hover:text-indigo-800 focus:outline-none"
      aria-label={`Remove ${label}`}
    >
      ×
    </button>
  </span>
);

const FieldError = ({ msg }) =>
  msg ? <p className="text-red-500 text-xs mt-1">{msg}</p> : null;

const Label = ({ children, required }) => (
  <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1.5">
    {children}
    {required && <span className="text-red-400 ml-0.5">*</span>}
  </label>
);

const inputBase =
  "w-full border rounded-xl px-3.5 py-2.5 text-sm bg-white text-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 placeholder-gray-400";

const inputCls = (err) =>
  `${inputBase} ${err ? "border-red-400 focus:ring-red-400" : "border-gray-200 hover:border-gray-300"}`;

// ─── Main component ────────────────────────────────────────────────────────────
const RightsModal = memo(
  ({
    showRightsModal,
    setShowRightsModal,
    bookData,
    format,
    setFormat,
    agreementExpiryDate,
    setAgreementExpiryDate = () => {},
    selectedLanguages,
    setSelectedLanguages,
    excludedLanguages,
    setExcludedLanguages,
    selectedTerritories,
    setSelectedTerritories,
    excludedTerritories,
    setExcludedTerritories,
    languageOptions,
    excludedLanguageOptions,
    territoryOptions,
    excludedTerritoryOptions,
    termOfContract,
    setTermOfContract,
    validTo,
    setValidTo,
    unitProduce,
    setUnitProduce,
    notes,
    setNotes,
    validationErrors,
    setValidationErrors,
    handleSaveRights,
    handleLanguageSelect,
    handleRemoveLanguage,
    handleExcludedLanguageSelect,
    handleRemoveExcludedLanguage,
    handleTerritorySelect,
    handleRemoveTerritory,
    handleExcludedTerritorySelect,
    handleRemoveExcludedTerritory,
    getBookImages,
  }) => {
    const pdfInputRef = useRef(null);
    const [pdfName, setPdfName] = useState("");
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState("");
    const [uploadedPdfUrl, setUploadedPdfUrl] = useState("");
    const [uploadedPdfBase64, setUploadedPdfBase64] = useState("");
    const [pdfSizeBytes, setPdfSizeBytes] = useState(0);
    const [isUploadingPdf, setIsUploadingPdf] = useState(false);
    const [uploadError, setUploadError] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const availableLanguagesForSelection = languageOptions || [];
    const availableLanguagesForExclusion =
      excludedLanguageOptions || languageOptions || [];
    const availableTerritoriesForSelection = territoryOptions || [];
    const availableTerritoriesForExclusion =
      excludedTerritoryOptions || territoryOptions || [];

    const ve = validationErrors || {};

    const clearFieldError = (field) => {
      if (ve[field]) setValidationErrors((p) => ({ ...p, [field]: false }));
    };

    // ── PDF handlers ─────────────────────────────────────────────────────────
    const handlePdfUploadClick = () => {
      if (pdfInputRef.current) {
        pdfInputRef.current.value = "";
        pdfInputRef.current.click();
      }
    };

    const handlePdfChange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (!file.type?.toLowerCase().includes("pdf")) {
        alert("Please select a PDF file.");
        e.target.value = "";
        return;
      }
      if (pdfPreviewUrl) URL.revokeObjectURL(pdfPreviewUrl);

      const previewUrl = URL.createObjectURL(file);
      setPdfName(file.name);
      setPdfPreviewUrl(previewUrl);
      setUploadedPdfUrl("");
      setUploadedPdfBase64("");
      setUploadError("");
      setPdfSizeBytes(file.size || 0);

      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result;
        if (typeof result === "string") {
          const base64 = result.split("base64,").pop() || "";
          setUploadedPdfBase64(base64);
        }
      };
      reader.readAsDataURL(file);

      setIsUploadingPdf(true);
      try {
        const metadata = {
          isbn: bookData?.ISBN || "",
          bookCode: bookData?.BookCode || "",
          bookName: bookData?.BookName || "",
          publisherName: bookData?.PublisherName || "",
          agreementExpiryDate: agreementExpiryDate || "",
          termOfContract: termOfContract || "",
          format: format || "",
          languages: (selectedLanguages || [])
            .map((l) => l.Language || l.LangID)
            .join(","),
          territories: (selectedTerritories || [])
            .map((t) => t.Territory || t.TerrID)
            .join(","),
          excludedLanguages: (excludedLanguages || [])
            .map((l) => l.Language || l.LangID)
            .join(","),
          excludedTerritories: (excludedTerritories || [])
            .map((t) => t.Territory || t.TerrID)
            .join(","),
          releaseDate: validTo || "",
          unitProduce: unitProduce || "",
          notes: notes || "",
        };
        const response = await uploadBookPdf({ file, metadata });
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
        if (uploadedUrl) setUploadedPdfUrl(uploadedUrl);
      } catch (err) {
        console.error("PDF upload failed:", err);
        setUploadError(err.message || "Failed to upload PDF.");
      } finally {
        setIsUploadingPdf(false);
      }
    };

    const handlePdfView = () => {
      const url = uploadedPdfUrl || pdfPreviewUrl;
      if (url) window.open(url, "_blank", "noopener,noreferrer");
    };

    useEffect(() => {
      return () => {
        if (pdfPreviewUrl) URL.revokeObjectURL(pdfPreviewUrl);
      };
    }, [pdfPreviewUrl]);

    // ── Validation ──────────────────────────────────────────────────────────
    const validateAll = () => {
      const errors = {};
      if (!format) errors.format = true;
      if (!selectedLanguages || selectedLanguages.length === 0)
        errors.languages = true;
      if (!selectedTerritories || selectedTerritories.length === 0)
        errors.territories = true;
      if (!termOfContract) errors.termOfContract = true;
      if (!agreementExpiryDate) errors.agreementExpiryDate = true;
      setValidationErrors((p) => ({ ...(p || {}), ...errors }));
      return Object.keys(errors).length === 0;
    };

    const handleSave = async () => {
      if (!validateAll()) return;
      setIsSaving(true);
      try {
        await handleSaveRights(bookData.ISBN, {
          url: uploadedPdfUrl,
          name: pdfName,
          size: pdfSizeBytes,
          base64: uploadedPdfBase64,
        });
      } finally {
        setIsSaving(false);
      }
    };

    if (!showRightsModal) return null;

    // ── Book cover sidebar ────────────────────────────────────────────────────
    const BookSidebar = () => (
      <div className="hidden md:flex md:w-56 flex-shrink-0 flex-col rounded-2xl overflow-hidden bg-gradient-to-b from-indigo-700 to-purple-800 p-5 items-center justify-between">
        <div className="flex flex-col items-center">
          <img
            src={getBookImages(bookData)[0]}
            alt={bookData?.BookName}
            className="w-32 h-44 object-cover rounded-xl shadow-xl mb-4 ring-2 ring-white/20"
          />
          <h3 className="text-white font-bold text-sm text-center leading-snug">
            {bookData?.BookName}
          </h3>
          {bookData?.PublisherName && (
            <p className="text-indigo-200 text-xs mt-1 text-center">
              {bookData.PublisherName}
            </p>
          )}
        </div>
        <div className="w-full mt-6 space-y-2">
          {bookData?.ISBN && (
            <div className="flex justify-between text-xs">
              <span className="text-indigo-300">ISBN</span>
              <span className="text-white font-mono font-semibold">
                {bookData.ISBN}
              </span>
            </div>
          )}
          {bookData?.BookCode && (
            <div className="flex justify-between text-xs">
              <span className="text-indigo-300">Code</span>
              <span className="text-white font-mono font-semibold">
                {bookData.BookCode}
              </span>
            </div>
          )}
        </div>
      </div>
    );

    // ── All form sections ───────────────────────────────────────────────────
    const FormContent = () => (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 w-full">
        {/* ── Left Column ──────────────────────────────────────────────── */}
        <div className="space-y-6">
          {/* Format */}
          <div>
            <Label required>Format</Label>
            <select
              className={inputCls(ve.format)}
              value={format || ""}
              onChange={(e) => {
                setFormat(e.target.value);
                clearFieldError("format");
              }}
            >
              <option value="" disabled>
                Select a format
              </option>
              <option value="Print">Print</option>
              <option value="Visual Adaptation">Visual Adaptation</option>
              <option value="Dramatization">Dramatization</option>
            </select>
            <FieldError msg={ve.format && "Please select a format"} />
          </div>

          {/* Languages */}
          <div>
            <div className="space-y-4">
              <div>
                <Label required>Included Languages</Label>
                <select
                  className={inputCls(ve.languages)}
                  onChange={(e) => {
                    handleLanguageSelect(e);
                    clearFieldError("languages");
                  }}
                  value=""
                >
                  <option value="" disabled>
                    + Add a language
                  </option>
                  {availableLanguagesForSelection.map((l) => (
                    <option key={l.LangID} value={l.LangID}>
                      {l.Language}
                    </option>
                  ))}
                </select>
                <FieldError
                  msg={ve.languages && "At least one language is required"}
                />
                {selectedLanguages.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedLanguages.map((l) => (
                      <Tag
                        key={l.LangID}
                        label={l.Language}
                        onRemove={() => handleRemoveLanguage(l.LangID)}
                      />
                    ))}
                  </div>
                )}
              </div>
              <div>
                <Label>Excluded Languages</Label>
                <select
                  className={inputCls(false)}
                  onChange={handleExcludedLanguageSelect}
                  value=""
                >
                  <option value="" disabled>
                    + Exclude a language
                  </option>
                  {availableLanguagesForExclusion.map((l) => (
                    <option key={l.LangID} value={l.LangID}>
                      {l.Language}
                    </option>
                  ))}
                </select>
                {excludedLanguages.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {excludedLanguages.map((l) => (
                      <Tag
                        key={l.LangID}
                        label={l.Language}
                        onRemove={() => handleRemoveExcludedLanguage(l.LangID)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* PDF Upload */}
          <div>
            <Label>Rights Agreement PDF</Label>
            <div
              onClick={!isUploadingPdf ? handlePdfUploadClick : undefined}
              className={`relative border-2 border-dashed rounded-xl p-5 flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer ${
                isUploadingPdf
                  ? "border-gray-200 bg-gray-50 cursor-not-allowed"
                  : pdfName
                    ? "border-indigo-300 bg-indigo-50"
                    : "border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/40"
              }`}
            >
              {isUploadingPdf ? (
                <>
                  <div className="w-8 h-8 border-3 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm text-gray-500">Uploading PDF…</p>
                </>
              ) : pdfName ? (
                <>
                  <svg
                    className="w-8 h-8 text-indigo-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <p className="text-sm font-semibold text-indigo-700">
                    {pdfName}
                  </p>
                  <p className="text-xs text-gray-400">Click to replace</p>
                </>
              ) : (
                <>
                  <svg
                    className="w-8 h-8 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    />
                  </svg>
                  <p className="text-sm font-semibold text-gray-600">
                    Click to upload PDF
                  </p>
                  <p className="text-xs text-gray-400">PDF files only</p>
                </>
              )}
            </div>
            <input
              ref={pdfInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handlePdfChange}
            />
            {uploadedPdfUrl && (
              <div className="mt-2 flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-3 py-2">
                <span className="text-xs text-green-700 font-semibold">
                  Uploaded successfully
                </span>
                <button
                  type="button"
                  onClick={handlePdfView}
                  className="text-xs text-indigo-600 font-semibold hover:underline"
                >
                  View PDF →
                </button>
              </div>
            )}
            {pdfPreviewUrl && !uploadedPdfUrl && (
              <button
                type="button"
                onClick={handlePdfView}
                className="mt-2 text-xs text-indigo-600 font-semibold hover:underline"
              >
                Preview uploaded PDF →
              </button>
            )}
            {uploadError && (
              <p className="text-xs text-red-500 mt-1">{uploadError}</p>
            )}
          </div>
        </div>

        {/* ── Right Column ─────────────────────────────────────────────── */}
        <div className="space-y-6">
          {/* Territories */}
          <div>
            {" "}
            <div className="space-y-4">
              <div>
                <Label required>Included Territories</Label>
                <select
                  className={inputCls(ve.territories)}
                  onChange={(e) => {
                    handleTerritorySelect(e);
                    clearFieldError("territories");
                  }}
                  value=""
                >
                  <option value="" disabled>
                    + Add a territory
                  </option>
                  {availableTerritoriesForSelection.map((t) => (
                    <option key={t.TerrID} value={t.TerrID}>
                      {t.Territory}
                    </option>
                  ))}
                </select>
                <FieldError
                  msg={ve.territories && "At least one territory is required"}
                />
                {selectedTerritories.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedTerritories.map((t) => (
                      <Tag
                        key={t.TerrID}
                        label={t.Territory}
                        onRemove={() => handleRemoveTerritory(t.TerrID)}
                      />
                    ))}
                  </div>
                )}
              </div>
              <div>
                <Label>Excluded Territories</Label>
                <select
                  className={inputCls(false)}
                  onChange={handleExcludedTerritorySelect}
                  value=""
                >
                  <option value="" disabled>
                    + Exclude a territory
                  </option>
                  {availableTerritoriesForExclusion.map((t) => (
                    <option key={t.TerrID} value={t.TerrID}>
                      {t.Territory}
                    </option>
                  ))}
                </select>
                {excludedTerritories.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {excludedTerritories.map((t) => (
                      <Tag
                        key={t.TerrID}
                        label={t.Territory}
                        onRemove={() => handleRemoveExcludedTerritory(t.TerrID)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Contract Details */}
          <div>
            <div className="space-y-4">
              <div>
                <Label required>Term of Contract</Label>
                <input
                  type="text"
                  className={inputCls(ve.termOfContract)}
                  placeholder="e.g. 5 years"
                  value={termOfContract}
                  onChange={(e) => {
                    setTermOfContract(e.target.value);
                    clearFieldError("termOfContract");
                  }}
                />
                <FieldError
                  msg={ve.termOfContract && "Term of Contract is required"}
                />
              </div>
              <div>
                <Label required>Agreement Expiry Date</Label>
                <input
                  type="date"
                  className={inputCls(ve.agreementExpiryDate)}
                  value={agreementExpiryDate || ""}
                  onChange={(e) => {
                    setAgreementExpiryDate(e.target.value);
                    clearFieldError("agreementExpiryDate");
                  }}
                />
                <FieldError
                  msg={
                    ve.agreementExpiryDate &&
                    "Agreement Expiry Date is required"
                  }
                />
              </div>
              <div>
                <Label>Release Date</Label>
                <input
                  type="date"
                  className={inputCls(false)}
                  value={validTo || ""}
                  onChange={(e) => setValidTo(e.target.value)}
                />
              </div>
              <div>
                <Label>Unit Produce</Label>
                <input
                  type="number"
                  className={inputCls(false)}
                  placeholder="e.g. 1000"
                  value={unitProduce}
                  onChange={(e) => setUnitProduce(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );

    return (
      <>
        <style>{`
          @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
          .animate-fadeIn { animation: fadeIn 0.25s ease; }
          @keyframes modalIn { from { opacity: 0; transform: scale(0.97); } to { opacity: 1; transform: scale(1); } }
          .modal-enter { animation: modalIn 0.25s ease; }
        `}</style>
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            backgroundColor: "rgba(15,18,36,0.6)",
            backdropFilter: "blur(4px)",
          }}
          onClick={() => setShowRightsModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="modal-enter bg-gray-50 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[94vh] overflow-hidden flex flex-col"
            style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Rights Availability
                </h2>
              </div>
              <button
                onClick={() => setShowRightsModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
                aria-label="Close"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Body */}
            <div className="flex flex-1 overflow-hidden">
              <BookSidebar />

              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto px-6 py-6">
                  <FormContent />
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-white border-t border-gray-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowRightsModal(false)}
                    className="px-5 py-2.5 rounded-xl text-gray-700 text-sm font-semibold transition-all border border-gray-300 hover:bg-gray-100"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isUploadingPdf || isSaving}
                    className={`px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-all shadow-sm ${
                      isUploadingPdf || isSaving
                        ? "bg-indigo-300 cursor-not-allowed"
                        : "bg-indigo-600 hover:bg-indigo-700"
                    }`}
                  >
                    {isSaving ? "Saving…" : "Save Rights ✓"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  },
);

RightsModal.displayName = "RightsModal";
export default RightsModal;
