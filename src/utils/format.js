export const kes = (n) => `KES ${Number(n || 0).toLocaleString()}`;
export const today = () => new Date().toISOString().slice(0, 10);
export const day = (s) => (s ? String(s).slice(0, 10) : "");

/** Drops empty values so blank form fields are not sent to the API as "". */
export const clean = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== "" && v !== undefined && v !== null));
