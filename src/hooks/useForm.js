import { useState } from "react";

/** Form state helper. Returns [values, field(name) -> onChange handler, setValues]. */
export function useForm(initial = {}) {
  const [values, setValues] = useState(initial);
  const field = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));
  return [values, field, setValues];
}
