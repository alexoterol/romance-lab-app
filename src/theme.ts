export const colors = {
  background: "#FAFAF8",
  surface: "#FFFFFF",
  text: "#1C1C1E",
  textMuted: "#6B6B70",
  border: "#E5E5E0",
  primary: "#B8492F", // warm terracotta — evokes the Iberian/Italian peninsulas without leaning on any one flag
  primaryMuted: "#F3E3DE",
  success: "#3E7C4A",
  warning: "#C7862B",
  danger: "#B23B3B",
};

export const languageColors: Record<"es" | "pt" | "it" | "fr", string> = {
  es: "#C8102E",
  pt: "#046A38",
  it: "#008C45",
  fr: "#0055A4",
};

export const languageNames: Record<"es" | "pt" | "it" | "fr", string> = {
  es: "Spanish",
  pt: "Portuguese",
  it: "Italian",
  fr: "French",
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export const radius = { sm: 6, md: 12, lg: 20 };

export const typography = {
  title: { fontSize: 28, fontWeight: "700" as const },
  heading: { fontSize: 20, fontWeight: "600" as const },
  body: { fontSize: 16, fontWeight: "400" as const },
  caption: { fontSize: 13, fontWeight: "400" as const },
};
