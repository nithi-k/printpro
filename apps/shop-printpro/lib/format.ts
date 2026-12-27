export const thb = (n: number) => `฿${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} THB`;

/** Shown but not orderable yet: products tagged "Coming Soon" in WooCommerce (tag = badge). */
export const isComingSoon = (p: { badge?: string }) => /coming\s*soon/i.test(p.badge ?? "");
