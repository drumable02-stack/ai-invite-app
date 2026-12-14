import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { Platform } from "react-native";
import type Purchases from "react-native-purchases";
const key = process.env.EXPO_PUBLIC_RC_ANDROID_KEY;
export const mockBilling =
  !key ||
  Platform.OS !== "android" ||
  Constants.executionEnvironment === "storeClient";
let sdk: typeof Purchases;
function client() {
  if (!sdk) {
    // Load only in a configured native build.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    sdk = require("react-native-purchases").default;
    sdk.configure({ apiKey: key! });
  }
  return sdk;
}
export async function restore() {
  if (mockBilling) return !!(await AsyncStorage.getItem("adfree"));
  return !!(await client().getCustomerInfo()).entitlements.active.remove_ads;
}
export async function purchase(id: "remove_ads" | "pin") {
  if (mockBilling) {
    if (id === "remove_ads") await AsyncStorage.setItem("adfree", "1");
    return true;
  }
  const rc = client();
  const [product] = await rc.getProducts(
    [id],
    rc.PRODUCT_CATEGORY.NON_SUBSCRIPTION,
  );
  const result = await rc.purchaseStoreProduct(product);
  return id === "pin" || !!result.customerInfo.entitlements.active.remove_ads;
}
