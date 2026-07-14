export default function Spinner({ large = false, label }) {
  return (
    <div className="center-box stack" style={{ gap: 12 }}>
      <div className={`spinner${large ? ' lg' : ''}`} />
      {label ? <span className="muted">{label}</span> : null}
    </div>
  );
}
