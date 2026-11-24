/** variant: "alt" for the outlined style. Everything else is passed to <button>. */
export default function Button({ variant, className = "", ...props }) {
  return <button className={["btn", variant, className].filter(Boolean).join(" ")} {...props} />;
}
