const TONE = {
  good: ["PAID", "RECEIVED", "DISBURSED", "CLEARED", "SUCCESS", "ACTIVE", "APPROVED", "TRIAL"],
  warn: ["PENDING", "REQUESTED", "OPEN", "PROCESSING", "PART", "ORDERED"],
  bad: ["REJECTED", "FAILED", "CANCELLED", "UNPAID", "EXPIRED", "SUSPENDED"],
};
const toneOf = (s) => Object.keys(TONE).find((t) => TONE[t].includes(String(s).toUpperCase())) || "";

export function Tag({ tone = "", children }) {
  return <span className={`tag ${tone}`.trim()}>{children}</span>;
}

/** Coloured status chip. `labels` can rename a status for people ({ PROCESSING: "Sending..." }). */
export function StatusTag({ status, labels = {} }) {
  const text = labels[status] || String(status).toLowerCase().replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
  return <Tag tone={toneOf(status)}>{text}</Tag>;
}

export default Tag;
