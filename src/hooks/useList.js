import { useCallback, useEffect, useState } from "react";
import { api } from "@/api";

/** Loads a list endpoint. Pass null to skip. Returns [rows, reload]. */
export function useList(path) {
  const [rows, setRows] = useState([]);
  const load = useCallback(() => (path ? api(path).then(setRows).catch(() => {}) : Promise.resolve()), [path]);
  useEffect(() => { load(); }, [load]);
  return [rows, load];
}
