interface SectionHeadingProps {
  eyebrow: string
  title: string
  actionLabel?: string
  actionHref?: string
}

export default function SectionHeading({
  eyebrow,
  title,
  actionLabel,
  actionHref,
}: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      {actionLabel && actionHref ? (
        <a className="text-link" href={actionHref}>
          {actionLabel}
          <span aria-hidden="true">→</span>
        </a>
      ) : null}
    </div>
  )
}
