import React, { useState } from "react";
import LayoutWithSidebar from "../components/Layout/LayoutWithSidebar";
import Swal from "sweetalert2";

const INITIAL = {
  titleName: "",
  isbn13: "",
  isbn10: "",
  language: "",
  edition: "",
  publishYear: "",
  binding: "",
  pages: "",
  category: "",
  subCategory: "",
  synopsis: "",
  authorName: "",
  authorEmail: "",
  publisherName: "",
  publisherEmail: "",
  publisherCountry: "",
  rightsHolder: "",
  rightsHolderEmail: "",
  translationRights: "",
  translationTerritory: "",
  translationLanguages: "",
  audioRights: "",
  filmTvRights: "",
  visualRights: "",
  digitalRights: "",
  merchandisingRights: "",
  rightsExpiryDate: "",
  rightsNotes: "",
  originalPrice: "",
  currency: "USD",
  rightsFee: "",
  coverImageUrl: "",
  sampleFileUrl: "",
};

const BASE_FIELD =
  "w-full px-4 py-2.5 rounded-xl border text-sm text-gray-800 outline-none transition";
const FIELD_STYLE = BASE_FIELD + " border-gray-200 bg-gray-50 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:bg-white";
const ERROR_FIELD_STYLE = BASE_FIELD + " border-red-400 bg-red-50 focus:border-red-500 focus:ring-2 focus:ring-red-100 focus:bg-white";
const SELECT_STYLE = FIELD_STYLE + " cursor-pointer";
const ERROR_SELECT_STYLE = ERROR_FIELD_STYLE + " cursor-pointer";
const LABEL_STYLE = "block text-[11px] font-bold uppercase tracking-[0.1em] text-gray-500 mb-1.5";

const Section = ({ title, children }) => (
  <div className="bg-white rounded-2xl px-7 py-6 shadow-sm space-y-4">
    <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-indigo-600 border-b border-gray-100 pb-3">
      {title}
    </h2>
    {children}
  </div>
);

const Row = ({ children }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{children}</div>
);

const Field = ({ label, required, error, children }) => (
  <div>
    <label className={LABEL_STYLE}>
      {label}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
    {children}
    {error && <p className="mt-1 text-[11px] text-red-500 font-medium">{error}</p>}
  </div>
);

const RightsBadge = ({ value }) => {
  const map = {
    available: "bg-green-50 text-green-700 border-green-200",
    "not-available": "bg-red-50 text-red-600 border-red-200",
    negotiable: "bg-yellow-50 text-yellow-700 border-yellow-200",
    "": "bg-gray-50 text-gray-400 border-gray-200",
  };
  const labels = { available: "Available", "not-available": "Not Available", negotiable: "Negotiable", "": "—" };
  return (
    <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${map[value] || map[""]}`}>
      {labels[value] || "—"}
    </span>
  );
};

const REQUIRED_FIELDS = {
  titleName:       "Title Name is required.",
  isbn13:          "ISBN-13 is required.",
  language:        "Language is required.",
  publishYear:     "Publication Year is required.",
  binding:         "Binding is required.",
  authorName:      "Author Name is required.",
  publisherName:   "Publisher Name is required.",
  publisherCountry:"Publisher Country is required.",
};

const MasterTitle = () => {
  const [form, setForm]         = useState(INITIAL);
  const [errors, setErrors]     = useState({});
  const [submitting, setSubmitting] = useState(false);

  const set = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const fs  = (field) => errors[field] ? ERROR_FIELD_STYLE  : FIELD_STYLE;
  const ss  = (field) => errors[field] ? ERROR_SELECT_STYLE : SELECT_STYLE;

  const validate = () => {
    const e = {};
    Object.entries(REQUIRED_FIELDS).forEach(([field, msg]) => {
      if (!String(form[field] || "").trim()) e[field] = msg;
    });
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      Swal.fire({
        icon: "warning",
        title: "Required Fields Missing",
        text: "Please fill in all fields marked with *.",
        confirmButtonColor: "#6366f1",
      });
      return;
    }
    setErrors({});
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 800));
    setSubmitting(false);
    Swal.fire({ icon: "success", title: "Master Title Saved", text: `"${form.titleName}" has been recorded successfully.`, confirmButtonColor: "#6366f1" });
  };

  const handleReset = () => {
    Swal.fire({
      icon: "question", title: "Reset Form?", text: "All entered data will be cleared.",
      showCancelButton: true, confirmButtonColor: "#6366f1", cancelButtonColor: "#e5e7eb",
      confirmButtonText: "Yes, reset",
    }).then((r) => { if (r.isConfirmed) { setForm(INITIAL); setErrors({}); } });
  };

  return (
    <LayoutWithSidebar>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">

        {/* ── Hero ── */}
        <div className="bg-white rounded-2xl px-7 py-6 shadow-sm flex items-start justify-between gap-4 flex-wrap">
          <div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.16em] text-indigo-600 mb-2">
              Rights Management
            </span>
            <h1 className="text-2xl font-black text-gray-900 mb-1">Create Master Title</h1>
            <p className="text-sm text-gray-400">
              Record a new title with complete book details and rights availability.
            </p>
          </div>
          <div className="flex gap-2 flex-shrink-0 self-center">
            <button type="button" onClick={handleReset}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition">
              Reset
            </button>
            <button type="submit" disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-bold text-white shadow-sm transition disabled:opacity-60">
              {submitting ? "Saving…" : "Save Title"}
            </button>
          </div>
        </div>

        {/* ── Basic Information ── */}
        <Section title="Basic Information">
          <Row>
            <Field label="Title Name" required error={errors.titleName}>
              <input value={form.titleName} onChange={set("titleName")}
                placeholder="Enter full title name" className={fs("titleName")} />
            </Field>
            <Field label="ISBN-13" required error={errors.isbn13}>
              <input value={form.isbn13} onChange={set("isbn13")}
                placeholder="978-XXXXXXXXXX" maxLength={17} className={fs("isbn13")} />
            </Field>
            <Field label="ISBN-10">
              <input value={form.isbn10} onChange={set("isbn10")}
                placeholder="XXXXXXXXXX" maxLength={10} className={FIELD_STYLE} />
            </Field>
          </Row>
          <Row>
            <Field label="Language" required error={errors.language}>
              <select value={form.language} onChange={set("language")} className={ss("language")}>
                <option value="">Select language</option>
                <option>English</option>
                <option>Japanese</option>
                <option>Hindi</option>
                <option>French</option>
                <option>German</option>
                <option>Spanish</option>
                <option>Chinese</option>
                <option>Korean</option>
                <option>Other</option>
              </select>
            </Field>
            <Field label="Edition">
              <input value={form.edition} onChange={set("edition")}
                placeholder="e.g. 1st, 2nd" className={FIELD_STYLE} />
            </Field>
            <Field label="Publication Year" required error={errors.publishYear}>
              <input type="number" value={form.publishYear} onChange={set("publishYear")}
                placeholder="YYYY" min="1900" max="2099" className={fs("publishYear")} />
            </Field>
          </Row>
          <Row>
            <Field label="Binding" required error={errors.binding}>
              <select value={form.binding} onChange={set("binding")} className={ss("binding")}>
                <option value="">Select binding</option>
                <option>Hardcover</option>
                <option>Paperback</option>
                <option>Softcover</option>
                <option>Board Book</option>
                <option>E-Book</option>
                <option>Audiobook</option>
              </select>
            </Field>
            <Field label="Number of Pages">
              <input type="number" value={form.pages} onChange={set("pages")}
                placeholder="e.g. 320" min="1" className={FIELD_STYLE} />
            </Field>
            <Field label="Category / Genre">
              <input value={form.category} onChange={set("category")}
                placeholder="e.g. Fiction, Children, Manga" className={FIELD_STYLE} />
            </Field>
          </Row>
          <Row>
            <Field label="Sub-Category">
              <input value={form.subCategory} onChange={set("subCategory")}
                placeholder="e.g. Romance, Thriller" className={FIELD_STYLE} />
            </Field>
          </Row>
          <Field label="Synopsis / Description">
            <textarea value={form.synopsis} onChange={set("synopsis")} rows={3}
              placeholder="Brief description of the title…"
              className={FIELD_STYLE + " resize-none"} />
          </Field>
        </Section>

        {/* ── Author & Publisher ── */}
        <Section title="Author & Publisher">
          <Row>
            <Field label="Author Name" required error={errors.authorName}>
              <input value={form.authorName} onChange={set("authorName")}
                placeholder="Full name" className={fs("authorName")} />
            </Field>
            <Field label="Author Email">
              <input type="email" value={form.authorEmail} onChange={set("authorEmail")}
                placeholder="author@email.com" className={FIELD_STYLE} />
            </Field>
          </Row>
          <Row>
            <Field label="Publisher Name" required error={errors.publisherName}>
              <input value={form.publisherName} onChange={set("publisherName")}
                placeholder="Publisher / Imprint" className={fs("publisherName")} />
            </Field>
            <Field label="Publisher Email">
              <input type="email" value={form.publisherEmail} onChange={set("publisherEmail")}
                placeholder="publisher@email.com" className={FIELD_STYLE} />
            </Field>
            <Field label="Publisher Country" required error={errors.publisherCountry}>
              <input value={form.publisherCountry} onChange={set("publisherCountry")}
                placeholder="e.g. India, Japan" className={fs("publisherCountry")} />
            </Field>
          </Row>
          <Row>
            <Field label="Rights Holder Name">
              <input value={form.rightsHolder} onChange={set("rightsHolder")}
                placeholder="Rights holder / Agent" className={FIELD_STYLE} />
            </Field>
            <Field label="Rights Holder Email">
              <input type="email" value={form.rightsHolderEmail} onChange={set("rightsHolderEmail")}
                placeholder="rights@email.com" className={FIELD_STYLE} />
            </Field>
          </Row>
        </Section>

        {/* ── Rights Availability ── */}
        <Section title="Rights Availability">
          <Row>
            <Field label={<span className="flex items-center gap-2">Translation Rights <RightsBadge value={form.translationRights} /></span>}>
              <select value={form.translationRights} onChange={set("translationRights")} className={SELECT_STYLE}>
                <option value="">Select status</option>
                <option value="available">Available</option>
                <option value="not-available">Not Available</option>
                <option value="negotiable">Negotiable</option>
              </select>
            </Field>
            <Field label={<span className="flex items-center gap-2">Audio Rights <RightsBadge value={form.audioRights} /></span>}>
              <select value={form.audioRights} onChange={set("audioRights")} className={SELECT_STYLE}>
                <option value="">Select status</option>
                <option value="available">Available</option>
                <option value="not-available">Not Available</option>
                <option value="negotiable">Negotiable</option>
              </select>
            </Field>
            <Field label={<span className="flex items-center gap-2">Film / TV Rights <RightsBadge value={form.filmTvRights} /></span>}>
              <select value={form.filmTvRights} onChange={set("filmTvRights")} className={SELECT_STYLE}>
                <option value="">Select status</option>
                <option value="available">Available</option>
                <option value="not-available">Not Available</option>
                <option value="negotiable">Negotiable</option>
              </select>
            </Field>
          </Row>
          <Row>
            <Field label={<span className="flex items-center gap-2">Visual / Adaptation Rights <RightsBadge value={form.visualRights} /></span>}>
              <select value={form.visualRights} onChange={set("visualRights")} className={SELECT_STYLE}>
                <option value="">Select status</option>
                <option value="available">Available</option>
                <option value="not-available">Not Available</option>
                <option value="negotiable">Negotiable</option>
              </select>
            </Field>
            <Field label={<span className="flex items-center gap-2">Digital / E-Book Rights <RightsBadge value={form.digitalRights} /></span>}>
              <select value={form.digitalRights} onChange={set("digitalRights")} className={SELECT_STYLE}>
                <option value="">Select status</option>
                <option value="available">Available</option>
                <option value="not-available">Not Available</option>
                <option value="negotiable">Negotiable</option>
              </select>
            </Field>
            <Field label={<span className="flex items-center gap-2">Merchandising Rights <RightsBadge value={form.merchandisingRights} /></span>}>
              <select value={form.merchandisingRights} onChange={set("merchandisingRights")} className={SELECT_STYLE}>
                <option value="">Select status</option>
                <option value="available">Available</option>
                <option value="not-available">Not Available</option>
                <option value="negotiable">Negotiable</option>
              </select>
            </Field>
          </Row>
          <Row>
            <Field label="Translation Territory">
              <input value={form.translationTerritory} onChange={set("translationTerritory")}
                placeholder="e.g. Worldwide, Asia, Europe" className={FIELD_STYLE} />
            </Field>
            <Field label="Target Translation Languages">
              <input value={form.translationLanguages} onChange={set("translationLanguages")}
                placeholder="e.g. Japanese, French, German" className={FIELD_STYLE} />
            </Field>
            <Field label="Rights Expiry Date">
              <input type="date" value={form.rightsExpiryDate} onChange={set("rightsExpiryDate")} className={FIELD_STYLE} />
            </Field>
          </Row>
          <Field label="Rights Notes">
            <textarea value={form.rightsNotes} onChange={set("rightsNotes")} rows={2}
              placeholder="Any special conditions, restrictions or additional notes about rights…"
              className={FIELD_STYLE + " resize-none"} />
          </Field>
        </Section>

        {/* ── Pricing ── */}
        <Section title="Pricing">
          <Row>
            <Field label="Original Price">
              <input type="number" value={form.originalPrice} onChange={set("originalPrice")}
                placeholder="0.00" min="0" step="0.01" className={FIELD_STYLE} />
            </Field>
            <Field label="Currency">
              <select value={form.currency} onChange={set("currency")} className={SELECT_STYLE}>
                <option value="USD">USD — US Dollar</option>
                <option value="EUR">EUR — Euro</option>
                <option value="JPY">JPY — Japanese Yen</option>
                <option value="INR">INR — Indian Rupee</option>
                <option value="GBP">GBP — British Pound</option>
                <option value="CNY">CNY — Chinese Yuan</option>
              </select>
            </Field>
            <Field label="Rights Licensing Fee">
              <input type="number" value={form.rightsFee} onChange={set("rightsFee")}
                placeholder="0.00" min="0" step="0.01" className={FIELD_STYLE} />
            </Field>
          </Row>
        </Section>

        {/* ── Media & Files ── */}
        <Section title="Media & Files">
          <Row>
            <Field label="Cover Image URL">
              <input value={form.coverImageUrl} onChange={set("coverImageUrl")}
                placeholder="https://…" className={FIELD_STYLE} />
            </Field>
            <Field label="Sample File URL">
              <input value={form.sampleFileUrl} onChange={set("sampleFileUrl")}
                placeholder="https://… (PDF or link)" className={FIELD_STYLE} />
            </Field>
          </Row>
          {form.coverImageUrl && (
            <div className="mt-2">
              <p className={LABEL_STYLE}>Cover Preview</p>
              <img src={form.coverImageUrl} alt="Cover preview"
                className="h-40 w-28 object-cover rounded-xl border border-gray-200 shadow-sm"
                onError={(e) => { e.currentTarget.style.display = "none"; }} />
            </div>
          )}
        </Section>

        {/* ── Submit Bar ── */}
        <div className="bg-white rounded-2xl px-7 py-5 shadow-sm flex items-center justify-between gap-4 flex-wrap">
          <p className="text-xs text-gray-400">Fields marked <span className="text-red-500 font-bold">*</span> are required.</p>
          <div className="flex gap-2">
            <button type="button" onClick={handleReset}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition">
              Reset
            </button>
            <button type="submit" disabled={submitting}
              className="px-8 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-bold text-white shadow-sm transition disabled:opacity-60">
              {submitting ? "Saving…" : "Save Master Title"}
            </button>
          </div>
        </div>

      </form>
    </LayoutWithSidebar>
  );
};

export default MasterTitle;
