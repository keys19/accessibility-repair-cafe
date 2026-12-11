export function WaveStitch({ id, fill, stroke, flip }: { id: string; fill: string; stroke: string; flip?: boolean }) {
  return (
    <svg aria-hidden="true" focusable="false" className={`block h-6 w-full ${flip ? "-scale-y-100" : ""}`}>
      <defs>
        <pattern id={id} width="240" height="24" patternUnits="userSpaceOnUse">
          <path fill={fill} d="M0 0V10Q60 0 120 10T240 10V0Z" />
          <path fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeDasharray="5 6" d="M0 17Q60 7 120 17T240 17" />
        </pattern>
      </defs>
      <rect width="100%" height="24" fill={`url(#${id})`} />
    </svg>
  );
}
