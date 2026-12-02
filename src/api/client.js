import { clearSession, getDairy, getToken } from "./session";

let pending = 0;
function busy(delta) {   // body[data-busy] shows the progress bar and "Loading..." in empty tables
  pending += delta;
  if (pending > 0) document.body.dataset.busy = "1"; else delete document.body.dataset.busy;
}

const headers = () => ({
  "Content-Type": "application/json",
  ...(getToken() ? { Authorization: `Token ${getToken()}` } : {}),
  ...(getDairy() ? { "X-Dairy": getDairy() } : {}),
});
const message = (data) => Object.values(data || {}).flat().join(" ") || "Request failed";

/** JSON request to the Django API. Lists are unwrapped from DRF pagination. */
export async function api(path, method = "GET", body) {
  busy(1);
  let res, data;
  try {
    res = await fetch(`/api/${path}`, { method, headers: headers(), body: body ? JSON.stringify(body) : undefined });
    data = res.status === 204 ? null : await res.json().catch(() => ({}));
  } finally { busy(-1); }
  if (res.status === 401 && getToken()) { clearSession(); location.reload(); }
  if (!res.ok) throw new Error(message(data));
  return data?.results ?? data;
}

/** Download a CSV / PDF / ZIP with the login attached. */
export async function download(path, filename) {
  busy(1);
  let res, blob;
  try {
    res = await fetch(`/api/${path}`, { headers: headers() });
    if (!res.ok) throw new Error(message(await res.json().catch(() => ({}))));
    blob = await res.blob();
  } finally { busy(-1); }
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Poll an M-Pesa request until the customer answers on their phone (about a minute). */
export async function waitTx(id, tries = 20) {
  for (let i = 0; i < tries; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    const s = await api(`mpesa/transactions/${id}/status/`);
    if (s.status !== "PENDING") return s;
  }
  return { status: "PENDING", message: "Still waiting. It will update when M-Pesa confirms." };
}
