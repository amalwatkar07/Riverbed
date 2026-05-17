/* ── Sticker Library with FA icons ── */
export const STICKER_LIBRARY = [
  { id: "s1", name: "Star", icon: "fa-star", type: "foreground", color: "#feeac9" },
  { id: "s2", name: "Heart", icon: "fa-heart", type: "foreground", color: "#fd7979" },
  { id: "s3", name: "Feather", icon: "fa-feather-alt", type: "background", color: "#ffcdc9" },
  { id: "s4", name: "Sparkle", icon: "fa-wand-magic-sparkles", type: "foreground", color: "#feeac9" },
  { id: "s5", name: "Flower", icon: "fa-seedling", type: "wrap", color: "#ffcdc9" },
  { id: "s6", name: "Ribbon", icon: "fa-ribbon", type: "foreground", color: "#fdacac" },
  { id: "s7", name: "Moon", icon: "fa-moon", type: "background", color: "#feeac9" },
  { id: "s8", name: "Cloud", icon: "fa-cloud", type: "background", color: "#ffcdc9" },
  { id: "s9", name: "Bolt", icon: "fa-bolt", type: "foreground", color: "#feeac9" },
  { id: "s10", name: "Leaf", icon: "fa-leaf", type: "wrap", color: "#fdacac" },
  { id: "s11", name: "Fire", icon: "fa-fire", type: "foreground", color: "#fd7979" },
  { id: "s12", name: "Gem", icon: "fa-gem", type: "foreground", color: "#ffcdc9" },
];

export const STICKER_TYPES = {
  foreground: { label: "Foreground", desc: "Sits on top", icon: "fa-layer-group", color: "#fd7979" },
  background: { label: "Background", desc: "Behind text", icon: "fa-image", color: "#ffcdc9" },
  wrap: { label: "Wrap-around", desc: "Text reflows", icon: "fa-text-width", color: "#feeac9" },
};

export const FONT_OPTIONS = [
  { value: "'Crimson Pro', serif", label: "Crimson Pro" },
  { value: "'Nunito', sans-serif", label: "Nunito" },
  { value: "'Georgia', serif", label: "Georgia" },
  { value: "'Inter', sans-serif", label: "Inter" },
  { value: "'Playfair Display', serif", label: "Playfair Display" },
  { value: "'Lora', serif", label: "Lora" },
  { value: "'Merriweather', serif", label: "Merriweather" },
  { value: "'Roboto', sans-serif", label: "Roboto" },
  { value: "'Open Sans', sans-serif", label: "Open Sans" },
  { value: "'Poppins', sans-serif", label: "Poppins" },
  { value: "'Dancing Script', cursive", label: "Dancing Script" },
  { value: "'Pacifico', cursive", label: "Pacifico" },
  { value: "'JetBrains Mono', monospace", label: "JetBrains Mono" },
];

export const FONT_SIZES = [10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 42, 48, 56, 64, 72];
