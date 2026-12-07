import { useLiquidPill } from './useLiquidPill';

const items = [
  ['home', 'Home'],
  ['work', 'Work'],
  ['how-i-work', 'How I work'],
  ['about', 'About'],
] as const;

export function SiteNav({ activeSection, isAboutPage, hidden }: { activeSection: string; isAboutPage: boolean; hidden: boolean }) {
  const pill = useLiquidPill<HTMLElement>(activeSection);
  return <nav ref={pill.containerRef} className="site-nav" hidden={hidden} aria-label="Main navigation" onPointerLeave={pill.onPointerLeave}>
    <span ref={pill.pillRef} className="nav-pill" aria-hidden="true" />
    {items.map(([id, label]) => <a key={id} href={id === 'about' ? `${import.meta.env.BASE_URL}about/` : `${isAboutPage ? import.meta.env.BASE_URL : ''}#${id}`}
      aria-current={activeSection === id ? (isAboutPage ? 'page' : 'location') : undefined}
      {...pill.getItemProps(id)}>
      <span>{label}</span>
    </a>)}
  </nav>;
}
