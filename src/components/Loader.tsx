export default function Loader({ visible }: { visible: boolean }) {
  return (
    <div
      className={`coffee-loader-overlay ${visible ? "is-visible" : ""}`}
      aria-hidden={!visible}
      aria-live="polite"
    >
      <div className="coffee-loader-stack">
        <div className="loader">
          <div className="cup">
            <div className="cup-handle" />
            <div className="smoke one" />
            <div className="smoke two" />
            <div className="smoke three" />
          </div>
          <div className="load">Loading...</div>
        </div>
        <p className="loader-description">
          <span className="loader-brand-en">ATI COFFEE</span>
          <span className="am loader-brand-am">አቲ ቡና</span>
        </p>
      </div>
    </div>
  );
}
