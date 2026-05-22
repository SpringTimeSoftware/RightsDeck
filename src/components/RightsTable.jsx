import React, { memo, useEffect, useState } from "react";
import { useUser } from "../store/hooks";
import {
  CreateGivenRights,
  FetchGivenRights,
  UpdateGivenRightsStatus,
} from "../services/api";
import { apiRupa } from "../services/axiosConfig";

const RightsTable = memo(({ rightsRows, setRefreshRights }) => {
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalRow, setModalRow] = useState(null);

  // Form state
  const initialForm = {
    OrganizationName: "",
    ContactPerson: "",
    Mobile: "",
    Email: "",
    ReleaseDate: "",
    TermOfContract: "",
    UnitProduce: "",
    AdvanceReceived: "",
    RoyaltyPercent: "",
    Notes: "",
  };
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  // State for saved rights
  const [savedRights, setSavedRights] = useState([]);
  // State for view modal
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewModalRow, setViewModalRow] = useState(null);
  const [viewRightsData, setViewRightsData] = useState([]);
  const userData = useUser();
  const [givenRightsByAvailability, setGivenRightsByAvailability] = useState(
    {}
  );
  const renderAvailabilityHeader = () => (
    <tr className="bg-indigo-600 text-white uppercase text-xs tracking-wide">
      <th className="px-4 py-3 text-left font-semibold border-b">Format</th>
      <th className="px-4 py-3 text-left font-semibold border-b">Languages</th>
      <th className="px-4 py-3 text-left font-semibold border-b">
        Territories
      </th>
      <th className="px-4 py-3 text-left font-semibold border-b">
        Agreement Expiry
      </th>
      <th className="px-4 py-3 text-left font-semibold border-b">
        Term of Contract
      </th>
      <th className="px-4 py-3 text-left font-semibold border-b text-center">
        Unit Produced
      </th>
      <th className="px-4 py-3 text-left font-semibold border-b">Rights PDF</th>
      <th className="px-4 py-3 text-left font-semibold border-b">Created On</th>
      {userData?.userType === "Publisher" && (
        <th className="px-4 py-3 text-left font-semibold border-b">Action</th>
      )}
    </tr>
  );

  // Open modal and set parent row
  const handleOpenModal = (row) => {
    setModalRow(row);
    setForm({
      ...initialForm,
      TermOfContract: row?.TermOfContract || "",
    });
    setErrors({});
    setModalOpen(true);
  };

  // Close modal
  const handleCloseModal = () => {
    setModalOpen(false);
    setModalRow(null);
    setForm(initialForm);
    setErrors({});
  };

  // Open view modal
  const handleOpenViewModal = async (row) => {
    // console.log(row.RightId,"")
    setViewRightsData([]);
    setViewModalRow(row);
    setViewModalOpen(true);
    const params = {
      id: row.RightId,
    };
    await FetchGivenRights(params).then((res) => {
      if (res.Status !== "Failed") {
        setViewRightsData(res.Data);
        setRefreshRights((prev) => prev + 1);
      } else {
        alert(res.Message);
      }
    });
  };

  const handleDeactivateRights = async (rightRow) => {
    try {
      const params = {
        RightAvailabilityId: viewModalRow?.RightId,
        CustomerId: rightRow.CustomerId,
        UpdatedBy: `${userData.CustID}`,
        Status: "Deactive",
      };
      const res = await UpdateGivenRightsStatus(params);
      if (res.Status !== "Failed") {
        alert("Rights deactivated!");
        setViewModalOpen(false);
        setRefreshRights((prev) => prev + 1);
        // Optionally refresh rights data here
      } else {
        alert(res.Message);
      }
    } catch (err) {
      alert("Failed to deactivate rights.");
    }
  };

  // Close view modal
  const handleCloseViewModal = () => {
    setViewModalOpen(false);
    setViewModalRow(null);
  };

  // Handle form input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Validate form
  const validate = () => {
    const newErrors = {};
    Object.entries(form).forEach(([key, val]) => {
      if (
        !val &&
        ![
          "TermOfContract",
          "UnitProduce",
          "AdvanceReceived",
          "RoyaltyPercent",
        ].includes(key)
      ) {
        newErrors[key] = "Required";
      }
    });
    if (form.AdvanceReceived && Number(form.AdvanceReceived) < 0) {
      newErrors.AdvanceReceived = "Must be a non-negative amount";
    }
    if (form.RoyaltyPercent) {
      const royalty = Number(form.RoyaltyPercent);
      const validFormat = /^\d+(\.\d{1,2})?$/.test(form.RoyaltyPercent);
      if (royalty < 0 || !validFormat) {
        newErrors.RoyaltyPercent =
          "Enter a non-negative number (max 2 decimals)";
      }
    }
    return newErrors;
  };

  // Handle form submit (add to savedRights)
  const handleSubmit = async (e) => {
    e.preventDefault();
    // console.log("[DEBUG] Submit clicked", form);
    const newErrors = validate();
    if (Object.keys(newErrors).length) {
      // console.log("[DEBUG] Validation errors", newErrors);
      setErrors(newErrors);
      return;
    }
    const unitValue = form.UnitProduce ? Number(form.UnitProduce) : null;
    const advanceValue = form.AdvanceReceived
      ? Number(form.AdvanceReceived)
      : null;
    const royaltyValue = form.RoyaltyPercent
      ? Number(form.RoyaltyPercent)
      : null;
    const normalizeTerm = (rawTerm) => {
      if (rawTerm === undefined || rawTerm === null) return null;
      const termString = rawTerm.toString().trim();
      if (!termString) return null;
      const numeric = Number(termString);
      return Number.isNaN(numeric) ? termString : numeric;
    };
    const termValue =
      normalizeTerm(form.TermOfContract) ??
      normalizeTerm(modalRow?.TermOfContract);

    const payload = {
      OrganizationName: form.OrganizationName,
      ContactPerson: form.ContactPerson,
      Mobile: form.Mobile,
      Email: form.Email,
      ReleaseDate: form.ReleaseDate, // yyyy-MM-dd
      TermOfContract: termValue,
      TermofContract: termValue, // backend sometimes expects different casing
      ContractTerm: termValue,
      Term: termValue,
      TermOfContractText: termValue,
      UnitProduce: unitValue,
      UnitProduced: unitValue, // some APIs use the past-tense key
      AdvanceReceived: advanceValue,
      RoyaltyPercent: royaltyValue,
      RightAvailabilityId: modalRow?.RightId || "",
      Notes: form.Notes,
      CreatedBy: userData?.CustID || "",
    };
    // console.log("[DEBUG] Payload to be sent", payload);
    try {
      const res = await CreateGivenRights(payload);
      // console.log("[DEBUG] API response", res);
      if (res.Status !== "Failed") {
        alert(res.Message);
        setRefreshRights((prev) => prev + 1);
        handleCloseModal();
      } else {
        alert(res.Message);
      }
    } catch (err) {
      // console.error("[DEBUG] API call failed", err);
      alert("Failed to submit rights. See console for details.");
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    if (isNaN(date)) return dateStr; // fallback for invalid date
    return date.toLocaleDateString("en-GB"); // DD/MM/YYYY
  };

  const openPdf = (row) => {
    // 1) Sare possible fields se raw value uthao
    let rawBase64 =
      row.RightsPdfBass64 ||
      row.RightsPdfBase64 ||
      row.RightPdfBass64 ||
      row.RightPdfBase64 ||
      row.PdfBase64 ||
      "";

    if (!rawBase64 || !rawBase64.trim()) {
      alert("No PDF data available.");
      return;
    }
    // 2) Agar prefix already laga ho to hata do
    rawBase64 = rawBase64.trim();
    const pdfBase64 = rawBase64.replace(/^data:application\/pdf;base64,/i, "");
    try {
      // 3) Base64 → binary → Blob
      const byteCharacters = atob(pdfBase64);
      const byteNumbers = new Array(byteCharacters.length);

      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: "application/pdf" });
      const blobUrl = URL.createObjectURL(blob);

      const win = window.open(blobUrl, "_blank");
      if (!win) {
        window.location.href = blobUrl;
      }

      // 5) Memory cleanup
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } catch (err) {
      console.error("Error decoding PDF base64:", err);
      alert("PDF data is invalid / corrupted.");
    }
  };

  // Fetch given rights for all availability rows once list changes
  useEffect(() => {
    const fetchAllGivenRights = async () => {
      if (!rightsRows?.length) {
        setGivenRightsByAvailability({});
        return;
      }

      const results = await Promise.all(
        rightsRows.map(async (row) => {
          try {
            const res = await FetchGivenRights({ id: row.RightId });
            if (res.Status !== "Failed") {
              return [row.RightId, res.Data];
            }
            return [row.RightId, []];
          } catch (err) {
            return [row.RightId, []];
          }
        })
      );

      setGivenRightsByAvailability(Object.fromEntries(results));
    };

    fetchAllGivenRights();
  }, [rightsRows]);

  if (!rightsRows?.length) return null;

  return (
    <div className="mt-8 mb-8 px-4">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="flex items-center gap-3">
            <span className="text-xl font-semibold text-gray-800">
              Rights Availability
            </span>
            {/* <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
          {rightsRows.length} record{rightsRows.length !== 1 && "s"}
        </span> */}
          </div>
        </div>
      </div>

      <div className="border border-gray-200 rounded-xl shadow-sm overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <tbody>
              {rightsRows.length === 0 && (
                <tr>
                  <td
                    colSpan={userData?.userType === "Publisher" ? 9 : 8}
                    className="px-4 py-8 text-center text-gray-500 bg-gray-50"
                  ></td>
                </tr>
              )}

              {rightsRows.map((row, idx) => {
                const givenRights =
                  givenRightsByAvailability[row.RightId] || [];

                return (
                  <React.Fragment key={idx}>
                    {renderAvailabilityHeader()}
                    {/* Main availability row */}
                    <tr className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="px-4 py-3 border-b align-top">
                        <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                          {row.Format || "-"}
                        </span>
                      </td>

                      <td className="px-4 py-3 border-b align-top">
                        <div className="space-y-1">
                          <span className="inline-flex rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
                            {row.LanguageName || "All Languages"}
                          </span>
                          {row.ExcludedLanguages && (
                            <div className="text-[11px] text-gray-500">
                              Excluded:{" "}
                              <span className="font-medium">
                                {row.ExcludedLanguageName}
                              </span>
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3 border-b align-top">
                        <div className="space-y-1">
                          <span className="inline-flex rounded-full bg-yellow-50 px-2.5 py-1 text-xs font-medium text-yellow-800">
                            {row.TerritoryName || "All Territories"}
                          </span>
                          {row.ExcludedTerritories && (
                            <div className="text-[11px] text-gray-500">
                              Excluded:{" "}
                              <span className="font-medium">
                                {row.ExcludedTerritoryName}
                              </span>
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3 border-b align-top">
                        {row.AgreementExpiryDate ? (
                          <span className="inline-flex rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
                            {formatDate(row.AgreementExpiryDate)}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">Not set</span>
                        )}
                      </td>

                      <td className="px-4 py-3 border-b align-top">
                        {row.TermOfContract ? (
                          <span className="text-sm text-gray-800">
                            {row.TermOfContract}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">
                            Not defined
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 border-b align-top text-center">
                        {row.UnitProduce ? (
                          <span className="inline-flex items-center rounded bg-gray-100 px-2 py-1 text-xs font-mono text-gray-800">
                            {row.UnitProduce}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">-</span>
                        )}
                      </td>

                      <td className="px-4 py-3 border-b align-top">
                        {row.RightsPdfUrl ||
                        row.RightsPdfBass64 ||
                        row.RightsPdfBase64 ||
                        row.RightPdfUrl ||
                        row.RightPdfBass64 ||
                        row.RightPdfBase64 ||
                        row.PdfUrl ||
                        row.PdfBase64 ? (
                          <button
                            className="inline-flex items-center text-sm font-medium text-blue-600 hover:underline"
                            onClick={() => openPdf(row)}
                          >
                            View PDF
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">No PDF</span>
                        )}
                      </td>

                      <td className="px-4 py-3 border-b align-top">
                        <span className="text-xs text-gray-600">
                          {formatDate(row.CreatedAt)}
                        </span>
                      </td>

                      {userData?.userType === "Publisher" && (
                        <td className="px-4 py-3 border-b align-top">
                          {row.Notes === "Not Sold" ? (
                            <button
                              className="inline-flex items-center rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
                              onClick={() => handleOpenModal(row)}
                            >
                              Give Rights
                            </button>
                          ) : (
                            <button
                              className="inline-flex items-center rounded-lg bg-gray-800 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-gray-900 transition-colors"
                              onClick={() => handleOpenViewModal(row)}
                            >
                              View Rights
                            </button>
                          )}
                        </td>
                      )}
                    </tr>

                    {/* Expanded "Rights Given" section */}
                    <tr className="bg-white">
                      <td
                        colSpan={userData?.userType === "Publisher" ? 9 : 8}
                        className="px-4 pb-4"
                      >
                        <div className="border rounded-lg bg-gray-50 p-3">
                          {/* Summary row (future: you can show small chips like Release Date, Notes etc.) */}
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs text-gray-600 mb-3">
                            {/* Blank for now – yahan baad me chhote summary chips add kar sakte ho */}
                          </div>

                          <div className="flex items-center justify-between mb-2">
                            <div className="text-sm font-semibold text-gray-800 bg-gray-200 inline-block px-2 py-1 rounded-md">
                              Rights Given
                            </div>
                          </div>

                          {givenRights.length === 0 ? (
                            <p className="text-sm text-gray-600"></p>
                          ) : (
                            <div className="overflow-x-auto">
                              <table className="min-w-full text-xs">
                                <thead>
                                  <tr className="text-left text-gray-800 border-b bg-gradient-to-r from-indigo-50 via-indigo-100 to-indigo-50">
                                    <th className="py-2 pr-3 font-semibold">
                                      Organization
                                    </th>
                                    <th className="py-2 pr-3 font-semibold">
                                      Contact
                                    </th>
                                    <th className="py-2 pr-3 font-semibold">
                                      Mobile
                                    </th>
                                    <th className="py-2 pr-3 font-semibold">
                                      Email
                                    </th>
                                    <th className="py-2 pr-3 font-semibold">
                                      Release Date
                                    </th>
                                    <th className="py-2 pr-3 font-semibold">
                                      Term
                                    </th>
                                    <th className="py-2 pr-3 font-semibold">
                                      Unit
                                    </th>
                                    <th className="py-2 pr-3 font-semibold">
                                      Advance
                                    </th>
                                    <th className="py-2 pr-3 font-semibold">
                                      Royalty %
                                    </th>
                                    <th className="py-2 pr-3 font-semibold">
                                      Status
                                    </th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {givenRights.map((gr, grIdx) => (
                                    <tr
                                      key={grIdx}
                                      className={
                                        grIdx % 2 === 0
                                          ? "bg-white"
                                          : "bg-gray-100"
                                      }
                                    >
                                      <td className="py-2 pr-3 font-medium text-gray-800">
                                        {gr.OrganizationName}
                                      </td>
                                      <td className="py-2 pr-3 text-gray-700">
                                        {gr.ContactPerson}
                                      </td>
                                      <td className="py-2 pr-3 text-gray-700">
                                        {gr.Mobile}
                                      </td>
                                      <td className="py-2 pr-3 text-blue-600">
                                        {gr.Email}
                                      </td>
                                      <td className="py-2 pr-3 text-gray-700">
                                        {gr.ReleaseDate}
                                      </td>
                                      <td className="py-2 pr-3 text-gray-700">
                                        {gr.TermOfContract || "-"}
                                      </td>
                                      <td className="py-2 pr-3 text-gray-700">
                                        {gr.UnitProduced}
                                      </td>
                                      <td className="py-2 pr-3 text-gray-700">
                                        {gr.AdvanceReceived ?? "-"}
                                      </td>
                                      <td className="py-2 pr-3 text-gray-700">
                                        {gr.RoyaltyPercent ?? "-"}
                                      </td>
                                      <td className="py-2 pr-3">
                                        <span
                                          className={`px-2 py-1 rounded-full text-[11px] font-semibold ${
                                            gr.Status === "Active"
                                              ? "bg-green-100 text-green-800"
                                              : "bg-red-100 text-red-800"
                                          }`}
                                        >
                                          {gr.Status}
                                        </span>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= Give Rights Modal ================= */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-[80vw] max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center rounded-t-xl">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  Give Rights
                </h2>
                <p className="mt-1 text-sm text-gray-500"></p>
              </div>
              <button
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                onClick={handleCloseModal}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Section: Party Details */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">
                    Party Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Organization Name
                      </label>
                      <input
                        name="OrganizationName"
                        value={form.OrganizationName}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                        placeholder="e.g. XYZ Publishers"
                      />
                      {errors.OrganizationName && (
                        <span className="text-red-500 text-xs">
                          {errors.OrganizationName}
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Contact Person
                      </label>
                      <input
                        name="ContactPerson"
                        value={form.ContactPerson}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                        placeholder="Person handling this deal"
                      />
                      {errors.ContactPerson && (
                        <span className="text-red-500 text-xs">
                          {errors.ContactPerson}
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Mobile
                      </label>
                      <input
                        name="Mobile"
                        value={form.Mobile}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                        type="tel"
                        placeholder="10 digit mobile number"
                      />
                      {errors.Mobile && (
                        <span className="text-red-500 text-xs">
                          {errors.Mobile}
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Email
                      </label>
                      <input
                        name="Email"
                        value={form.Email}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                        type="email"
                        placeholder="Official email ID"
                      />
                      {errors.Email && (
                        <span className="text-red-500 text-xs">
                          {errors.Email}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Section: Commercial Terms */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">
                    Commercial Terms
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Release Date
                      </label>
                      <input
                        name="ReleaseDate"
                        value={form.ReleaseDate}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                        type="date"
                      />
                      {errors.ReleaseDate && (
                        <span className="text-red-500 text-xs">
                          {errors.ReleaseDate}
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Term Of Contract
                        <span className="ml-1 text-xs text-gray-400">
                          (years/months)
                        </span>
                      </label>
                      <input
                        name="TermOfContract"
                        value={
                          form.TermOfContract || modalRow.TermOfContract || ""
                        }
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        type="number"
                        min="0"
                        placeholder="e.g. 3 years"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Units Allowed to be Produced
                        <span className="ml-1 text-xs text-gray-400">
                          (optional)
                        </span>
                      </label>
                      <input
                        name="UnitProduce"
                        value={form.UnitProduce}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        type="number"
                        placeholder="Leave blank if unlimited"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Advance Received (currency)
                        <span className="ml-1 text-xs text-gray-400">
                          (optional)
                        </span>
                      </label>
                      <input
                        name="AdvanceReceived"
                        value={form.AdvanceReceived}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="e.g. 50000"
                      />
                      {errors.AdvanceReceived && (
                        <span className="text-red-500 text-xs">
                          {errors.AdvanceReceived}
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Royalty % (up to 2 decimals)
                        <span className="ml-1 text-xs text-gray-400">
                          (optional)
                        </span>
                      </label>
                      <input
                        name="RoyaltyPercent"
                        value={form.RoyaltyPercent}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="e.g. 10.5"
                      />
                      {errors.RoyaltyPercent && (
                        <span className="text-red-500 text-xs">
                          {errors.RoyaltyPercent}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Section: Internal Notes */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">
                    Internal Notes
                  </h3>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Notes
                    </label>
                    <textarea
                      name="Notes"
                      value={form.Notes}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[70px]"
                      required
                      placeholder="Deal summary / special conditions "
                    />
                    {errors.Notes && (
                      <span className="text-red-500 text-xs">
                        {errors.Notes}
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t">
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold py-3 rounded-lg hover:from-blue-700 hover:to-blue-800 transform hover:scale-105 transition-all duration-200 shadow-lg text-sm"
                  >
                    Submit Rights Request
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ================= View Rights Modal ================= */}
      {viewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-7xl max-h-[95vh] overflow-hidden flex flex-col">
            <div className="border-b px-6 py-4 flex justify-between items-center bg-gray-50 rounded-t-xl">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  View Rights Details
                </h2>
              </div>
              <button
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                onClick={handleCloseViewModal}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6">
              <div className="overflow-x-auto">
                <table className="w-full bg-white border border-gray-200 rounded-lg shadow-sm text-sm">
                  <thead>
                    <tr className="bg-gradient-to-r from-gray-100 to-gray-200">
                      <th className="px-3 py-3 border-b text-left font-semibold text-gray-700 min-w-[140px]">
                        Organization Name
                      </th>
                      <th className="px-3 py-3 border-b text-left font-semibold text-gray-700 min-w-[120px]">
                        Contact Person
                      </th>
                      <th className="px-3 py-3 border-b text-left font-semibold text-gray-700 min-w-[100px]">
                        Mobile
                      </th>
                      <th className="px-3 py-3 border-b text-left font-semibold text-gray-700 min-w-[150px]">
                        Email
                      </th>
                      <th className="px-3 py-3 border-b text-left font-semibold text-gray-700 min-w-[110px]">
                        Release Date
                      </th>
                      <th className="px-3 py-3 border-b text-left font-semibold text-gray-700 min-w-[130px]">
                        Term Of Contract
                      </th>
                      <th className="px-3 py-3 border-b text-left font-semibold text-gray-700 min-w-[110px]">
                        Unit Produced
                      </th>
                      <th className="px-3 py-3 border-b text-left font-semibold text-gray-700 min-w-[100px]">
                        Notes
                      </th>
                      <th className="px-3 py-3 border-b text-left font-semibold text-gray-700 min-w-[110px]">
                        Created Date
                      </th>
                      <th className="px-3 py-3 border-b text-left font-semibold text-gray-700 min-w-[80px]">
                        Status
                      </th>
                      <th className="px-3 py-3 border-b text-left font-semibold text-gray-700 min-w-[100px]">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewRightsData.length === 0 ? (
                      <tr>
                        <td
                          colSpan={11}
                          className="text-center py-8 text-gray-500 bg-gray-50"
                        >
                          <div className="flex flex-col items-center space-y-2">
                            <svg
                              className="w-12 h-12 text-gray-400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                              />
                            </svg>
                            <span className="text-lg font-medium">
                              No rights given yet.
                            </span>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      viewRightsData
                        .filter(
                          (r) =>
                            !viewModalRow ||
                            r.RightAvailabilityId ===
                              viewModalRow.RightAvailabilityId
                        )
                        .map((r, i) => (
                          <tr
                            key={i}
                            className={`transition-colors hover:bg-blue-50 ${
                              i % 2 === 0 ? "bg-white" : "bg-gray-50"
                            }`}
                          >
                            <td className="px-3 py-3 border-b font-medium text-gray-800">
                              {r.OrganizationName}
                            </td>
                            <td className="px-3 py-3 border-b text-gray-700">
                              {r.ContactPerson}
                            </td>
                            <td className="px-3 py-3 border-b text-gray-700">
                              {r.Mobile}
                            </td>
                            <td className="px-3 py-3 border-b text-blue-600 hover:underline">
                              {r.Email}
                            </td>
                            <td className="px-3 py-3 border-b text-gray-700">
                              {r.ReleaseDate}
                            </td>
                            <td className="px-3 py-3 border-b text-center text-gray-700">
                              {r.TermOfContract ||
                                r.Term ||
                                r.ContractTerm ||
                                r.TermofContract ||
                                viewModalRow?.TermOfContract ||
                                viewModalRow?.Term ||
                                viewModalRow?.ContractTerm ||
                                rightsRows[0]?.TermOfContract ||
                                rightsRows[0]?.Term ||
                                rightsRows[0]?.ContractTerm ||
                                "-"}
                            </td>
                            <td className="px-3 py-3 border-b text-center">
                              <span className="font-mono bg-gray-100 px-2 py-1 rounded">
                                {r.UnitProduced}
                              </span>
                            </td>
                            <td className="px-3 py-3 border-b text-gray-700">
                              {r.Notes}
                            </td>
                            <td className="px-3 py-3 border-b text-gray-600 text-sm">
                              {formatDate(r.CreatedDate)}
                            </td>
                            <td className="px-3 py-3 border-b">
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                  r.Status === "Active"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                                }`}
                              >
                                {r.Status}
                              </span>
                            </td>
                            <td className="px-3 py-3 border-b">
                              {r.Status === "Active" && (
                                <button
                                  className="px-3 py-1 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs rounded-lg hover:from-red-600 hover:to-red-700 transform hover:scale-105 transition-all duration-200 shadow-sm"
                                  onClick={() => handleDeactivateRights(r)}
                                >
                                  Deactivate
                                </button>
                              )}
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

RightsTable.displayName = "RightsTable";

export default RightsTable;
