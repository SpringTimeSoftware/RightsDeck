import { useState, useEffect } from "react";
import { EVENT_NAME, getCategoryIds } from "../utils/categoryStorage";

const useSelectedCategory = () => {
  const [selectedIds, setSelectedIds] = useState(getCategoryIds);

  useEffect(() => {
    const handler = (e) => {
      setSelectedIds(Array.isArray(e.detail) ? e.detail : getCategoryIds());
    };
    window.addEventListener(EVENT_NAME, handler);
    return () => window.removeEventListener(EVENT_NAME, handler);
  }, []);

  return [selectedIds, setSelectedIds];
};

export default useSelectedCategory;
