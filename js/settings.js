// ============================================================
// settings.js
// Theme customization: primary/accent colors, presets, and
// light/dark mode. Stored in Firestore at settings/theme so the
// look stays the same across every device.
// ============================================================

const themeDocRef = db.collection("settings").doc("theme");

// Preset name -> { primary, accent }
const THEME_PRESETS = {
  green: { primary: "#2F7A4D", accent: "#E0592A" },
  blue: { primary: "#2563A6", accent: "#F2A93B" },
  red: { primary: "#B23A32", accent: "#F2C230" },
  purple: { primary: "#6B4498", accent: "#F2994A" },
  orange: { primary: "#D9711A", accent: "#2F7A4D" }
};

const DEFAULT_THEME = {
  preset: "green",
  primaryColor: THEME_PRESETS.green.primary,
  secondaryColor: THEME_PRESETS.green.accent,
  darkMode: false
};

/**
 * Applies a theme object to the page immediately by setting CSS
 * variables on the root element. No refresh needed.
 */
function applyTheme(theme) {
  const root = document.documentElement;
  root.style.setProperty("--color-primary", theme.primaryColor || DEFAULT_THEME.primaryColor);
  root.style.setProperty("--color-accent", theme.secondaryColor || DEFAULT_THEME.secondaryColor);
  root.setAttribute("data-theme", theme.darkMode ? "dark" : "light");
}

/**
 * Subscribes to live theme changes so every open device re-themes
 * itself automatically when the admin changes it on another device.
 */
function watchTheme(callback) {
  return themeDocRef.onSnapshot(
    (doc) => {
      const theme = doc.exists ? doc.data() : DEFAULT_THEME;
      applyTheme(theme);
      callback(theme);
    },
    (error) => {
      console.error("Error loading theme:", error);
      applyTheme(DEFAULT_THEME);
      callback(DEFAULT_THEME);
    }
  );
}

/**
 * Saves a theme update. Only pass the fields you want to change;
 * they get merged with whatever is already saved.
 */
async function saveTheme(partialTheme) {
  await themeDocRef.set(partialTheme, { merge: true });
}

async function applyPreset(presetName) {
  const preset = THEME_PRESETS[presetName];
  if (!preset) return;
  await saveTheme({
    preset: presetName,
    primaryColor: preset.primary,
    secondaryColor: preset.accent
  });
}
