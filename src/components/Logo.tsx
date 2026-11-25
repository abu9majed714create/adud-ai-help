export function Logo() {
  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden="true">
      <rect width="40" height="40" rx="12" className="fill-primary" />
      <path d="M12 22c0-5 3.5-9 8-9s8 4 8 9c0 3-2 5-4 5h-8c-2 0-4-2-4-5z" className="fill-primary-foreground" opacity=".9" />
      <path d="M20 17v8M16 21h8" className="stroke-primary" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
