type BannerVariant = 'error' | 'warn' | 'info'

interface BannerProps {
  variant: BannerVariant
  title: string
  children?: React.ReactNode
}

export function Banner({ variant, title, children }: BannerProps) {
  return (
    <div className={`banner banner-${variant}`} role={variant === 'error' ? 'alert' : 'status'}>
      <strong>{title}</strong>
      {children && <div className="banner-body">{children}</div>}
    </div>
  )
}