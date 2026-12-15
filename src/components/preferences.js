export function readStoredBoolean(key, fallback) {
  try {
    const value = window.localStorage.getItem(key);
    return value === null ? fallback : value === "true";
  } catch {
    return fallback;
  }
}

export function readStoredTheme() {
  try {
    const value = window.localStorage.getItem("portfolio-theme");
    if (value === "dark" || value === "light") return value;
  } catch {
    // Fall back to the operating system preference when storage is unavailable.
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
