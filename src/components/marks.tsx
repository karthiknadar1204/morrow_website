export function Bloom({ size = 28 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 34 34"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.15"
    >
      {[
        [17, 17],
        [4.95, 17],
        [29.05, 17],
        [11, 6.6],
        [23, 6.6],
        [11, 27.4],
        [23, 27.4],
      ].map(([x, y]) => (
        <circle key={x + "-" + y} cx={x} cy={y} r="3.25" />
      ))}
    </svg>
  );
}

export function Mac({ size = 19 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M17.1 1c.06 1.16-.47 2.53-1.32 3.55-.85.98-2.13 1.74-3.43 1.65-.16-1.18.44-2.56 1.23-3.43C14.4 1.76 15.84 1.06 17.1 1ZM21 17.26c-.53 1.34-.8 1.92-1.48 2.97-1.04 1.6-2.4 3.55-4.1 3.54-1.5-.02-1.89-.97-3.93-.96-1.98.01-2.44.98-3.95.97-1.7-.01-2.98-1.78-4.03-3.38C.62 15.94.3 10.73 3.67 8.06c1.3-1.02 2.83-1.61 4.26-1.61 1.54 0 2.52.93 3.8.93 1.24 0 2.01-.93 3.83-.93 1.63 0 3.35.74 4.53 2.21-3.97 2.34-3.31 7.01.91 8.6Z" />
    </svg>
  );
}

export function Meet({ size = 18 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 26">
      <path fill="#00832d" d="M19 13l4-4v8z" />
      <path fill="#00ac47" d="M23 9 30 3c1-1 2 0 2 1v18c0 1-1 2-2 1l-7-6z" />
      <path fill="#ea4335" d="M0 7 7 0v7z" />
      <path fill="#4285f4" d="M0 7h7v12H0z" />
      <path fill="#1967d2" d="M0 19h7v7H3q-3 0-3-3z" />
      <path fill="#fbbc04" d="M7 0h13q3 0 3 3v6l-4 4-3-3V7H7z" />
      <path fill="#34a853" d="M7 19h9v-3l3-3 4 4v6q0 3-3 3H7z" />
    </svg>
  );
}
