export const preset = {
  name: "초대장모아",
  categories: { all: "전체", hot: "인기", new: "신규", available: "바로 받기" },
  colors: {
    bg: "#FAF7F2",
    card: "#FFFFFF",
    coral: "#FF6B4A",
    rust: "#AF4026",
    softMint: "#EFF9F5",
    amber: "#F5B942",
    mint: "#1B7F5C",
    ink: "#1F1C18",
    muted: "#6E655B",
    line: "#E9E1D6",
    red: "#D83242",
    tint: "#FFF4EB",
  },
};
export type Filter = keyof typeof preset.categories;
