import { useLiquidPill } from './useLiquidPill';

const items = [
  ['home', 'Home'],
  ['work', 'Work'],
  ['how-i-work', 'How I work'],
  ['about', 'About'],
] as const;

export function SiteNav({ activeSection }: { activeSection: string }) {
  const pill = useLiquidPill<HTMLElement>(activeSection);
  return <nav ref={pill.containerRef} className="site-nav" aria-label="Main navigation" onPointerLeave={pill.onPointerLeave}>
    <span ref={pill.pillRef} className="nav-pill" aria-hidden="true" />
    {items.map(([id, label]) => <a key={id} href={`#${id}`}
      aria-current={activeSection === id ? 'location' : undefined}
      {...pill.getItemProps(id)}>
      <span>{label}</span>
    </a>)}
  </nav>;
}
