import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Button, Dialog } from "@/components/ui";

const DialogContext = createContext(null);

function AskDialog({ dlg, onClose }) {
  const [vals, setVals] = useState(() => Object.fromEntries(dlg.fields.map((f) => [f.name, f.defaultValue ?? ""])));
  return (
    <Dialog title={dlg.title} onCancel={() => onClose(null)}>
      {dlg.message && <p className="hint">{dlg.message}</p>}
      <form onSubmit={(e) => { e.preventDefault(); onClose(vals); }}>
        {dlg.fields.map((f, i) => (
          <label key={f.name}>{f.label}
            <input autoFocus={i === 0} required={f.required} type={f.type || "text"} step={f.step} min={f.min}
              placeholder={f.placeholder} value={vals[f.name]} onChange={(e) => setVals({ ...vals, [f.name]: e.target.value })} />
          </label>
        ))}
        <div className="dialog-actions">
          <Button type="button" variant="alt" onClick={() => onClose(null)}>Cancel</Button>
          <Button>{dlg.confirmText || "Save"}</Button>
        </div>
      </form>
    </Dialog>
  );
}

function ConfirmDialog({ dlg, onClose }) {
  return (
    <Dialog title={dlg.title || "Are you sure?"} onCancel={() => onClose(false)}>
      <p>{dlg.message}</p>
      <div className="dialog-actions">
        <Button type="button" variant="alt" onClick={() => onClose(false)}>Cancel</Button>
        <Button type="button" variant={dlg.danger ? "danger" : undefined} autoFocus onClick={() => onClose(true)}>{dlg.confirmText || "Yes, continue"}</Button>
      </div>
    </Dialog>
  );
}

/**
 * dialogs.ask({ title, message, fields: [{ name, label, type, defaultValue, required }], confirmText }) -> values object or null
 * dialogs.confirm({ title, message, confirmText, danger }) -> true / false
 */
export function DialogProvider({ children }) {
  const [dlg, setDlg] = useState(null);
  const open = useCallback((cfg) => new Promise((resolve) => setDlg({ ...cfg, resolve })), []);
  const api = useMemo(() => ({
    ask: (cfg) => open({ kind: "ask", ...cfg }),
    confirm: (cfg) => open({ kind: "confirm", ...(typeof cfg === "string" ? { message: cfg } : cfg) }),
  }), [open]);
  const close = (value) => { dlg.resolve(value); setDlg(null); };
  return (
    <DialogContext.Provider value={api}>
      {children}
      {dlg?.kind === "ask" && <AskDialog dlg={dlg} onClose={close} />}
      {dlg?.kind === "confirm" && <ConfirmDialog dlg={dlg} onClose={close} />}
    </DialogContext.Provider>
  );
}

export function useDialogs() {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error("useDialogs must be used inside <DialogProvider>");
  return ctx;
}
