/**
 * Utility Helpers
 */

import { formatDistanceToNow, format } from "date-fns";

/**
 * Format a date as a relative string (e.g., "2 hours ago")
 * Falls back to absolute format for dates older than 7 days.
 */
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  if (diffDays < 7) {
    return formatDistanceToNow(date, { addSuffix: true });
  }
  return format(date, "MMM d, yyyy");
};

/**
 * Truncate a string to a given length, appending ellipsis.
 */
export const truncate = (str, maxLength = 120) => {
  if (!str) return "";
  return str.length <= maxLength ? str : `${str.slice(0, maxLength).trim()}…`;
};

/**
 * Extract the hostname from a URL for display.
 */
export const getDomain = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/**
 * Check if a string is a valid URL.
 */
export const isValidUrl = (str) => {
  try {
    new URL(str);
    return true;
  } catch {
    return false;
  }
};

/**
 * Build a FormData object from item fields.
 * Handles file uploads for image type.
 */
export const buildItemFormData = ({ type, content, tags, imageFile }) => {
  const formData = new FormData();
  formData.append("type", type);
  if (content) formData.append("content", content);
  if (tags?.length) {
    tags.forEach((tag) => formData.append("tags[]", tag));
    // Express body-parser reads tags[] as array
    formData.set("tags", JSON.stringify(tags)); // fallback plain JSON
  }
  if (imageFile) formData.append("image", imageFile);
  return formData;
};

/**
 * Friendly label and colour for each item type.
 */
export const TYPE_META = {
  text:  { label: "Text",  icon: "📝", color: "var(--badge-text)",  bg: "var(--badge-text-bg)"  },
  link:  { label: "Link",  icon: "🔗", color: "var(--badge-link)",  bg: "var(--badge-link-bg)"  },
  image: { label: "Image", icon: "🖼️", color: "var(--badge-image)", bg: "var(--badge-image-bg)" },
};

/**
 * Extract API error message from an Axios error.
 */
export const getApiError = (error) =>
  error?.response?.data?.error ||
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong";
