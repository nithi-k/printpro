export const thb = (n: number) => `฿${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} THB`;

/** base64url of the cart, read by the PrintPro WordPress plugin (?pp_checkout=) */
export const encodeCart = (items: { id: number; size: string; qty: number }[]) => {
  const bytes = new TextEncoder().encode(JSON.stringify(items));
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
