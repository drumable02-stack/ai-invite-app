export function normalizeRequest(input: string, description: string) {
  const name = input.trim().replace(/\s+/g, " ");
  const details = description.trim();
  if (!name) throw Error("AI 서비스 이름을 입력해 주세요.");
  if (Array.from(name).length > 80 || Array.from(details).length > 500)
    throw Error("이름은 80자, 설명은 500자까지 입력해 주세요.");
  return { name, details };
}
export async function submitAfterAd(
  check: () => Promise<void>,
  watch: () => Promise<boolean>,
  save: () => Promise<void>,
) {
  await check();
  if (!(await watch()))
    throw Error("광고를 끝까지 봐야 제안을 보낼 수 있어요.");
  await save();
}
