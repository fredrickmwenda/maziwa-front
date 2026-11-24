export default function Banner({ tone, children }) {
  return <div className={tone === "bad" ? "banner bad" : "banner"}>{children}</div>;
}
