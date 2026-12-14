export const preset = {
  name: "초대장모아",
  categories: { all: "전체", hot: "인기", new: "신규", available: "바로 받기" },
  colors: {
    bg: "#F2F4F6",
    card: "#FFFFFF",
    blue: "#3182F6",
    mint: "#00C471",
    ink: "#191F28",
    muted: "#6B7684",
    line: "#E5E8EB",
    red: "#D83242",
    tint: "#EAF3FF",
  },
};
export type Filter = keyof typeof preset.categories;
