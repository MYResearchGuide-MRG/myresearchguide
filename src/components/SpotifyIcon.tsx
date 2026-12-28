export default function SpotifyIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M5.8 9c4.3-1.3 9.2-.9 12.5 1.1" />
      <path d="M6.8 12.4c3.6-1.1 7.5-.7 10.3 1" strokeWidth="1.7" />
      <path d="M7.6 15.5c3-.8 6-.6 8.3.8" strokeWidth="1.5" />
    </svg>
  );
}
