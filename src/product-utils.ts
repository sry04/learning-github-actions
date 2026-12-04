export type Product = {
  id: number;
  name: string;
  price: number;
};

export function parseProductId(
  pathname: string,
  prefix: string,
): number | null {
  if (!pathname.startsWith(prefix)) return null;
  const rawId = pathname.slice(prefix.length);
  if (!/^\d+$/.test(rawId)) return null;
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
