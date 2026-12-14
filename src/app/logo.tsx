/** Logo FDT Services : trois piliers (Foi, Détermination, Travail) qui montent. */
export function LogoMark({ className = "size-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="FDT Services">
      <rect width="64" height="64" rx="15" fill="#0f1f1b" />
      <rect x="14" y="30" width="9" height="18" rx="3" fill="#d7e8d9" />
      <rect x="27.5" y="21" width="9" height="27" rx="3" fill="#8fc2a0" />
      <rect x="41" y="11" width="9" height="37" rx="3" fill="#e0b84c" />
      <rect x="12" y="52" width="40" height="3" rx="1.5" fill="#e0b84c" opacity=".55" />
    </svg>
  );
}
