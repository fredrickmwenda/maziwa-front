let token = localStorage.getItem("token");
let dairy = localStorage.getItem("dairy");

export const getToken = () => token;
export const getDairy = () => dairy;
export const hasToken = () => !!token;

export function setToken(t) {
  token = t;
  t ? localStorage.setItem("token", t) : localStorage.removeItem("token");
}
export function setDairy(d) {
  dairy = d;
  d ? localStorage.setItem("dairy", d) : localStorage.removeItem("dairy");
}
export function clearSession() {
  setToken(null);
  setDairy(null);
}
