import type { ImageSourcePropType } from "react-native";
import type { Service } from "./data/services";
// Metro needs literal paths to bundle local images.
export const logos: Record<Service["id"], ImageSourcePropType> = {
  pickle: require("../assets/logos/pickle.png"),
  muse: require("../assets/logos/muse.png"),
  duet: require("../assets/logos/duet.png"),
  guest: require("../assets/logos/guest.png"),
  manus: require("../assets/logos/manus.png"),
  cue: require("../assets/logos/cue.png"),
  crack: require("../assets/logos/crack.png"),
  dream: require("../assets/logos/dream.png"),
  aside: require("../assets/logos/aside.png"),
  vooy: require("../assets/logos/vooy.png"),
  keyring: require("../assets/logos/keyring.png"),
  pally: require("../assets/logos/pally.png"),
  instinct: require("../assets/logos/instinct.png"),
  momo: require("../assets/logos/momo.png"),
  bird: require("../assets/logos/bird.png"),
  click: require("../assets/logos/click.png"),
};
