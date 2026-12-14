import type { ImageSourcePropType } from "react-native";
import type { Service } from "./services";

type Card = { source: ImageSourcePropType; label: string };
// Static paths let Metro bundle both images for every service.
export const exampleImages: Record<Service["id"], [Card, Card]> = {
  pickle: [
    {
      source: require("../../assets/examples/pickle_1.png"),
      label: "전화를 대신 걸어줘요",
    },
    {
      source: require("../../assets/examples/pickle_2.png"),
      label: "장보기부터 결제까지",
    },
  ],
  muse: [
    {
      source: require("../../assets/examples/muse_1.png"),
      label: "중요한 메일부터 골라요",
    },
    {
      source: require("../../assets/examples/muse_2.png"),
      label: "예산 안에서 특가를 찾아요",
    },
  ],
  duet: [
    {
      source: require("../../assets/examples/duet_1.png"),
      label: "아침 브리핑으로 시작해요",
    },
    {
      source: require("../../assets/examples/duet_2.png"),
      label: "회의에 필요한 자료를 모아요",
    },
  ],
  guest: [
    {
      source: require("../../assets/examples/guest_1.png"),
      label: "초안을 읽기 쉽게 다듬어요",
    },
    {
      source: require("../../assets/examples/guest_2.png"),
      label: "코드를 함께 살펴봐요",
    },
  ],
  manus: [
    {
      source: require("../../assets/examples/manus_1.png"),
      label: "리서치부터 문서 작성까지",
    },
    {
      source: require("../../assets/examples/manus_2.png"),
      label: "표에서 매출 흐름을 읽어요",
    },
  ],
  cue: [
    {
      source: require("../../assets/examples/cue_1.png"),
      label: "일정 사이에 여행을 계획해요",
    },
    {
      source: require("../../assets/examples/cue_2.png"),
      label: "매일 조금씩 복습해요",
    },
  ],
  crack: [
    {
      source: require("../../assets/examples/crack_1.png"),
      label: "한 문장으로 세계를 만들어요",
    },
    {
      source: require("../../assets/examples/crack_2.png"),
      label: "대화로 결말을 바꿔요",
    },
  ],
  dream: [
    {
      source: require("../../assets/examples/dream_1.png"),
      label: "제품 사진을 영상으로 바꿔요",
    },
    {
      source: require("../../assets/examples/dream_2.png"),
      label: "원하는 장면만 고쳐요",
    },
  ],
  aside: [
    {
      source: require("../../assets/examples/aside_1.png"),
      label: "여러 탭의 정보를 비교해요",
    },
    {
      source: require("../../assets/examples/aside_2.png"),
      label: "지난 방문 기록을 찾아요",
    },
  ],
  vooy: [
    {
      source: require("../../assets/examples/vooy_1.png"),
      label: "모임에 맞는 식당을 골라요",
    },
    {
      source: require("../../assets/examples/vooy_2.png"),
      label: "이동 순서를 짜 줘요",
    },
  ],
  keyring: [
    {
      source: require("../../assets/examples/keyring_1.png"),
      label: "고객센터에 대신 문의해요",
    },
    {
      source: require("../../assets/examples/keyring_2.png"),
      label: "잊고 있던 구독을 정리해요",
    },
  ],
  pally: [
    {
      source: require("../../assets/examples/pally_1.png"),
      label: "메시지로 일정을 잡아요",
    },
    {
      source: require("../../assets/examples/pally_2.png"),
      label: "기념일을 미리 챙겨요",
    },
  ],
  instinct: [
    {
      source: require("../../assets/examples/instinct_1.png"),
      label: "친구들 여행 날짜를 맞춰요",
    },
    {
      source: require("../../assets/examples/instinct_2.png"),
      label: "조건에 맞는 항공편을 찾아요",
    },
  ],
};
