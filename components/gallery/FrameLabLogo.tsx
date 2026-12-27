interface FrameLabLogoProps {
  size?: number;
  className?: string;
}

export function FrameLabLogo({ size = 28, className }: FrameLabLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="3"
        y="3"
        width="15"
        height="15"
        rx="2.5"
        stroke="#E8986E"
        strokeWidth="1.5"
      />
      <rect
        x="10"
        y="10"
        width="15"
        height="15"
        rx="2.5"
        stroke="#53BBBA"
        strokeWidth="1.5"
      />
    </svg>
  );
}
