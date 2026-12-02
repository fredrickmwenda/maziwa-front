import Icon from "./Icon";

export default function Logo({ size = 26 }) {
  return (
    <span className="brand" style={{ padding: 0 }}>
      <Icon name="drop" size={size} />
      <span>Maziwa Cloud</span>
    </span>
  );
}
