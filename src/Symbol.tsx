import React from "react";
import Svg, { Rect, Path } from "react-native-svg";
import { Service } from "./data/services";
// Original line symbols in a common 32-unit grid.
const icons: Record<string, [string, string, string]> = {
  pickle: [
    "#138C52",
    "M10 6C3 7 4 22 16 27C25 31 31 21 23 18Q16 16 16 10Q16 5 10 6ZM10 12h1M14 19h1M21 23h1",
    "나만의 가상 비서",
  ],
  muse: [
    "#6155DF",
    "M16 16C11 4 5 4 3 16S11 28 16 16S27 4 29 16S21 28 16 16Z",
    "아이디어와 창작 도우미",
  ],
  duet: [
    "#D96039",
    "M12 5V23M4 14H20M6 8L18 20M6 20L18 8M24 16V28M18 22H30M20 18L28 26M20 26L28 18",
    "클로드와 함께하는 작업",
  ],
  guest: [
    "#BA602A",
    "M4 7H28V13A3 3 0 0 0 28 19V25H4V19A3 3 0 0 0 4 13ZM20 10V12M20 15V17M20 20V22M9 16H15M12 13V19",
    "클로드 체험 초대권",
  ],
  manus: [
    "#242B39",
    "M8 17V9Q10 5 12 9V15V5Q14 2 16 5V15V7Q18 4 20 7V16V10Q22 7 24 10V20Q24 28 16 28Q11 28 8 23L4 17Q4 13 8 17Z",
    "여러 단계의 업무 도우미",
  ],
  cue: [
    "#1674DB",
    "M24 21A11 11 0 1 0 17 27L26 28ZM10 16H12L14 11L17 21L19 16H22",
    "대화로 찾는 답변",
  ],
  crack: ["#863ADC", "M18 3L6 18H15L13 29L26 13H17Z", "캐릭터와 나누는 대화"],
  dream: [
    "#5263CE",
    "M16 4A12 12 0 1 0 28 17Q13 20 16 4ZM24 4V12M20 8H28",
    "상상을 그림으로 표현",
  ],
  aside: [
    "#008C90",
    "M5 6H27V26H5ZM14 6V26M19 13H23M19 18H22",
    "곁에서 돕는 작업 비서",
  ],
  vooy: ["#0879BD", "M3 15L29 4L18 29L14 19ZM14 19L29 4", "여행과 일정 도우미"],
  keyring: [
    "#BB7000",
    "M18 17A8 8 0 1 0 14 13L4 23V28H9V25H13V22ZM21 10h1",
    "개인 정보를 연결하는 비서",
  ],
  pally: [
    "#D44178",
    "M16 26L5 15C-1 6 11 2 16 10C21 2 33 6 27 15ZM12 14V15M20 14V15",
    "친구와 소통하는 도우미",
  ],
  instinct: [
    "#DA5336",
    "M16 3L28 16L16 29L4 16ZM10 16L16 10L22 16L16 22Z",
    "맞춤 추천 도우미",
  ],
};
export const describe = (s: Service) => icons[s.id]?.[2] ?? "AI 비서";
export function SymbolIcon({ s }: { s: Service }) {
  const [color, path] = icons[s.id] ?? icons.instinct;
  return (
    <Svg width={48} height={48} viewBox="0 0 48 48">
      <Rect width={48} height={48} rx={16} fill={color} />
      <Path
        transform="translate(8 8)"
        d={path}
        stroke="#fff"
        strokeWidth={2.3}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}
