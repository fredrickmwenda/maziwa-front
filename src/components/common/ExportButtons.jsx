import { useState } from "react";
import { download } from "@/api";
import { Button } from "@/components/ui";

export default function ExportButtons({ dataset, params = "" }) {
  const [err, setErr] = useState();
  const get = async (fmt) => { try { await download(`export/${dataset}/?fmt=${fmt}${params}`, `${dataset}.${fmt}`); setErr(null); } catch (e) { setErr(e.message); } };
  return (<span>
    <Button type="button" variant="alt" onClick={() => get("csv")}>CSV</Button>{" "}
    <Button type="button" variant="alt" onClick={() => get("pdf")}>PDF</Button>
    {err && <span className="err"> {err}</span>}
  </span>);
}
