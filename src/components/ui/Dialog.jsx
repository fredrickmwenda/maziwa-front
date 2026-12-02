import { useEffect, useRef } from "react";

/** Modal built on the native <dialog>: traps focus, closes on Esc and on a click outside. */
export default function Dialog({ title, children, onCancel }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => { if (d?.open) d.close(); };
  }, []);
  return (
    <dialog ref={ref} className="dialog" aria-label={title}
      onCancel={(e) => { e.preventDefault(); onCancel(); }}
      onClick={(e) => { if (e.target === ref.current) onCancel(); }}>
      <div className="dialog-body">
        <h3>{title}</h3>
        {children}
      </div>
    </dialog>
  );
}
