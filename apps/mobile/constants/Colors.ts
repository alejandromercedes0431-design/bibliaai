export const Colors = {
  brand: {
    50:  "#EAE6FF",
    100: "#D3CCFF",
    200: "#AA9EFF",
    300: "#806DFF",
    400: "#5B42FF",
    500: "#3D24E6",
    600: "#2B16B8",
    700: "#1C0D8A",
    800: "#10065C",
    900: "#06012E",
  },
  gold: {
    100: "#FFF6D6",
    200: "#FFEA9E",
    300: "#FFDC66",
    400: "#FFD033",
    500: "#F4D03F",
    600: "#D4A017",
    700: "#99730E",
  },
  dark: {
    900: "#06040A", // Almost pure black for deepest layers
    800: "#0D0A14", // Very dark purple/black
    700: "#130E1F", // Dark modal background
    600: "#191229",
    500: "#211833",
  },
  surface: {
    default:  "rgba(19, 14, 31, 0.4)", // Translucent for glassmorphism
    elevated: "rgba(33, 24, 51, 0.5)", // Higher translucency
    glass:    "rgba(255, 255, 255, 0.04)",
    border:   "rgba(255, 255, 255, 0.08)",
  },
  text: {
    primary:   "#FFFFFF",
    secondary: "#B8B3C4",
    muted:     "#7D768A",
    inverse:   "#06040A",
  },
  semantic: {
    success: "#34D399",
    warning: "#FBBF24",
    error:   "#F87171",
    info:    "#60A5FA",
  },
} as const;

export const Gradients = {
  brand:   ["#5B42FF", "#2B16B8"] as const,
  gold:    ["#FFD033", "#D4A017"] as const,
  dark:    ["#06040A", "#0D0A14"] as const,
  surface: ["rgba(25, 18, 41, 0.6)", "rgba(13, 10, 20, 0.6)"] as const,
  splash:  ["#06040A", "#0D0A14", "#10065C"] as const,
};
