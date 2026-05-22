const STORAGE_KEY = "selectedCategoryIds";
const EVENT_NAME = "category-selection-change";

export const saveCategoryIds = (ids) => {
  const safeIds = Array.isArray(ids) ? ids : [];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(safeIds));
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: safeIds }));
};

export const clearCategoryIds = () => {
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: [] }));
};

export const getCategoryIds = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
};

export { STORAGE_KEY, EVENT_NAME };
