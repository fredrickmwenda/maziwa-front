/** Shows { text, err } feedback from a form action. */
export default function Message({ m }) {
  return m ? <p className={m.err ? "err" : "ok"}>{m.text}</p> : null;
}
