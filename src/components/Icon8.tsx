import { useState, type ReactNode } from "react";

export default function Icon8({
  name,
  size = 18,
  className = "",
  fallback = null,
}: {
  name: string;
  size?: number;
  className?: string;
  fallback?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return <>{fallback}</>;
  return (
    <img
      src={`/icons8/${name}.png`}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      draggable={false}
      loading="lazy"
      decoding="async"
      className={`icon8 inline-block shrink-0 object-contain ${className}`.trim()}
      style={{ width: size, height: size }}
      onError={() => setFailed(true)}
    />
  );
}
