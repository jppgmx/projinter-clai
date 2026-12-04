interface LogoProps {
  className?: string
}

export function Logo({ className }: LogoProps) {
  return <img src="/logo.svg" alt="CLAI" width={128} height={128} className={className} />
}
