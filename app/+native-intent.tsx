import { routeFor } from "../src/links";
export function redirectSystemPath({
  path,
}: {
  path: string;
  initial: boolean;
}) {
  return routeFor(path);
}
