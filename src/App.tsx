import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { Eye, Heart, Paperclip, X, MapPin, Sun, Moon, EnvelopeSimple, LinkedinLogo, GithubLogo, CaretLeft, CaretRight, CaretUp, ArrowRight, ArrowLeft, Pause, Play, ArrowCounterClockwise } from '@phosphor-icons/react';
import projects from './data/projects.json';
import { ProjectKeywords } from './ProjectKeywords';
import { SiteNav } from './SiteNav';
import { HeroCollaborators } from './HeroCollaborators';
import { ExpertiseTabs } from './ExpertiseTabs';
import { ReadingProgress } from './ReadingProgress';
import { usePersonaColumns } from './usePersonaColumns';
import { useHangingLine } from './useHangingLine';

const email = 'ellenwang918@gmail.com';
const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
type Theme = 'light' | 'dark';
type ProjectId = (typeof projects)[number]['id'];
const projectUrl = (id: ProjectId) => `${import.meta.env.BASE_URL}work/${id}`;
const projectNavTitle = (project: (typeof projects)[number]) => project.id === 'feature-improvement-sps' ? 'Solver' : project.title;

type InlineAccentProps = { tone: 'cyan' | 'lime' | 'yellow'; Icon: PhosphorIcon; className?: string };
type ProjectCardProps = { index: number };
type StorySection = { header: string; content: string; table?: { headers: string[]; rows: string[][] }; afterTable?: string };

const socials = [
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/zi-wang-456923171/', Icon: LinkedinLogo },
  { label: 'GitHub', url: 'https://github.com/ellenWang918', Icon: GithubLogo },
  { label: 'Email', url: `mailto:${email}`, Icon: EnvelopeSimple },
];
const workPreviews: Partial<Record<ProjectId, { src: string; alt: string }>> = {
  'rapid-discovery-ism': { src: '/assets/configuration-update-prototype-flow-v5-horizontal.png', alt: 'Heritage Schedule configuration update prototype flow' },
  'business-process-improvement-plm': { src: '/assets/digital-checklist-original-blueprint-blurred-public.png', alt: 'Paperless Maintainer inspection service blueprint with sensitive details blurred' },
};
const coverSize = { width: 1672, height: 941 };
const workKeywords: Record<ProjectId, string[]> = {
  'design-system-palms': ['Design governance', 'Component consolidation', 'Design reviews', 'Design system'],
  'feature-improvement-sps': ['Kanban workflow', 'MVP trade-offs', 'Usability testing', 'Web'],
  'rapid-discovery-ism': ['Scheduling prototype', 'Configuration changes', 'Rapid design', 'Web'],
  'business-process-improvement-plm': ['Service blueprint', 'Inspection handovers', 'Process mapping'],
};
function InlineAccent({ tone, Icon, className = '' }: InlineAccentProps) {
  return <span className={`inline-accent accent-${tone} ${className}`} aria-hidden="true"><Icon weight="bold" /></span>;
}
function LeisureCollage() {
  const galleryRef = useHangingLine();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = selectedIndex !== null;
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!isOpen) {
      if (dialog.open) dialog.close();
      return;
    }
    if (!dialog.open) dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [isOpen]);
  const lines = [
    [
      { src: 'photo-01.webp', alt: 'A selfie with a cat', width: 1050, height: 1400 },
      { src: 'photo-03.webp', alt: 'A group selfie with friends', width: 1400, height: 1050 },
      { src: 'photo-07.webp', alt: 'A smiling selfie with a pink and grey bird perched on my head', width: 787, height: 1400 },
      { src: 'photo-06.webp', alt: 'Looking up at a circular skylight beside a colourful orange wall', width: 787, height: 1400 },
    ],
    [
      { src: 'photo-04.webp', alt: 'A sunny walk with a dog beneath palm trees', width: 1050, height: 1400 },
      { src: 'photo-05.webp', alt: 'Birds resting on a wooden jetty beside the water', width: 788, height: 1400 },
      { src: 'photo-02.webp', alt: 'Sharing a sunny afternoon with friends', width: 1400, height: 1050 },
    ],
  ];
  const photos = lines.flat();
  const currentPhoto = selectedIndex === null ? null : photos[selectedIndex];
  const navigatePhoto = (direction: number) => setSelectedIndex(current => current === null ? null : (current + direction + photos.length) % photos.length);
  return <><div ref={galleryRef} className="leisure-collage hanging-gallery" role="group" aria-label="Hanging photos of friends, animals and places I love">
    <canvas className="hanging-connector" aria-hidden="true" />
    {lines.map((rowPhotos, index) => <div className="hanging-row" key={index}>
      {rowPhotos.map(photo => <button type="button" className="hanging-photo" key={photo.src} aria-haspopup="dialog" onClick={() => setSelectedIndex(photos.indexOf(photo))} aria-label={`View full photo: ${photo.alt}`}>
        <span className="hanging-swing">
          <Paperclip className="hanging-clip" weight="light" aria-hidden="true" />
          <span className="hanging-frame"><img src={assetUrl(`/assets/leisure/${photo.src}`)} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" /></span>
        </span>
      </button>)}
    </div>)}
  </div><dialog ref={dialogRef} className="leisure-lightbox" aria-label="Leisure photo viewer" onCancel={() => setSelectedIndex(null)} onClose={() => setSelectedIndex(null)} onClick={event => {
    if (event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) setSelectedIndex(null);
  }} onKeyDown={event => {
    if (event.key === 'Tab') {
      const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>('button');
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      navigatePhoto(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }}>
    {currentPhoto && <>
      <button type="button" className="photo-viewer-control photo-viewer-close" aria-label="Close photo viewer" onClick={() => setSelectedIndex(null)}><X size={22} aria-hidden="true" /></button>
      <button type="button" className="photo-viewer-control photo-viewer-previous" aria-label="Previous photo" onClick={() => navigatePhoto(-1)}><CaretLeft size={26} aria-hidden="true" /></button>
      <figure className="photo-viewer-figure"><img src={assetUrl(`/assets/leisure/${currentPhoto.src}`)} alt={currentPhoto.alt} width={currentPhoto.width} height={currentPhoto.height} /><figcaption aria-live="polite" aria-atomic="true">Photo {(selectedIndex ?? 0) + 1} of {photos.length}</figcaption></figure>
      <button type="button" className="photo-viewer-control photo-viewer-next" aria-label="Next photo" onClick={() => navigatePhoto(1)}><CaretRight size={26} aria-hidden="true" /></button>
    </>}
  </dialog></>;
}
const heroGreeting = 'Hi, I’m Ellen Wang.';
const heroTitle = 'I design products that';
const heroPhrases = ['untangle chaos', 'feel natural', 'ship fast', 'put people first'];
const heroPhraseEmojis = ['🧩', '🌿', '🚀', '🤝'];
const heroStudies = [
  { position: 'system', src: '/assets/palms-button-states-cover.png' },
  { position: 'schedule', src: '/assets/heritage-schedule-cover-v1.png' },
  { position: 'service', src: '/assets/paperless-maintainer-sage-cover.png' },
  { position: 'board', src: '/assets/solver-kanban-cover.png' },
];

function HomeHero() {
  const [phraseTurn, setPhraseTurn] = useState(0);
  const phraseFrame = useRef<HTMLSpanElement>(null);
  const appaVideo = useRef<HTMLVideoElement>(null);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const phraseIndex = reducedMotion ? 0 : phraseTurn % heroPhrases.length;
  const previousPhraseIndex = reducedMotion || phraseTurn === 0 ? -1 : (phraseTurn - 1) % heroPhrases.length;

  useEffect(() => {
    const video = appaVideo.current;
    if (!video) return;
    video.defaultPlaybackRate = 0.2;
    video.playbackRate = 0.2;
    if (reducedMotion) {
      video.pause();
      video.currentTime = 0;
    } else {
      void video.play().catch(() => {});
    }
  }, [reducedMotion]);

  useLayoutEffect(() => {
    const frame = phraseFrame.current;
    const face = frame?.children[phraseIndex];
    if (!frame || !(face instanceof HTMLElement)) return;

    const updateWidth = () => frame.style.setProperty('--phrase-width', `${face.offsetWidth}px`);
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(face);
    return () => observer.disconnect();
  }, [phraseIndex]);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
      if (event.matches) setPhraseTurn(0);
    };
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => setPhraseTurn(current => current + 1), 3200);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const moveStudies = (event: ReactPointerEvent<HTMLElement>) => {
    if (reducedMotion || event.pointerType !== 'mouse') return;
    if (event.target instanceof Element && event.target.closest('.hero-study, .appa-preview')) return;
    const { currentTarget, clientX, clientY } = event;
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    currentTarget.style.setProperty('--hero-pointer-x', String((clientX - left) / width - .5));
    currentTarget.style.setProperty('--hero-pointer-y', String((clientY - top) / height - .5));
  };

  const resetStudies = ({ currentTarget }: ReactPointerEvent<HTMLElement>) => {
    currentTarget.style.removeProperty('--hero-pointer-x');
    currentTarget.style.removeProperty('--hero-pointer-y');
  };

  return <section className="hero" id="home" aria-labelledby="hero-title" onPointerMove={moveStudies} onPointerLeave={resetStudies}>
    <HeroCollaborators reducedMotion={reducedMotion} />
    <div className="container hero-layout">
      <div className="hero-artwork" aria-hidden="true">
        {heroStudies.map(({ position, src }) => <div key={position} className={`hero-study hero-study-${position}`}>
          <div className="hero-study-card">
            <img src={assetUrl(src)} alt="" decoding="async" {...coverSize} />
          </div>
        </div>)}
        <video ref={appaVideo} className="appa-preview" autoPlay={!reducedMotion} muted loop playsInline preload="auto">
          <source src={assetUrl('/assets/appa_motion.mp4')} type="video/mp4" />
          <a href={assetUrl('/assets/appa_motion.mp4')}>Watch the appa motion preview</a>
        </video>
      </div>
      <div className="hero-introduction">
        <h1 id="hero-title" aria-label={`${heroGreeting} ${heroTitle} ${heroPhrases.slice(0, -1).join(', ')} and ${heroPhrases.at(-1)}.`}>
          <span className="hero-greeting">{heroGreeting}</span>
          {heroTitle}
          <span className="hero-role-line" aria-hidden="true">
            <span ref={phraseFrame} className={previousPhraseIndex < 0 ? 'hero-roles' : 'hero-roles is-flipping'}>
              {heroPhrases.map((phrase, index) => {
                const faceClass = index === phraseIndex ? 'is-current' : index === previousPhraseIndex ? 'is-outgoing' : undefined;
                return <span className={faceClass} key={phrase}><span className="hero-phrase-emoji"><span>{heroPhraseEmojis[index]}</span></span>{phrase}</span>;
              })}
            </span>
          </span>
        </h1>
        <p className="hero-copy">AI makes design easy but good design takes judgement: why the problem matters, what’s worth building, and how to make it work for people.</p>
      </div>
    </div>
  </section>;
}
function HeritageCover() {
  return <div className="heritage-preview case-editorial">
    <div className="heritage-cover-art" aria-hidden="true">
      <img className="heritage-diamonds" src={assetUrl('/assets/heritage-schedule-diamonds-v2.png')} alt="" width={1672} height={941} />
    </div>
    <strong className="heritage-cover-title">Heritage Schedule</strong>
  </div>;
}
function PaperlessCover({ project, className, loading = 'lazy' }: {
  project: (typeof projects)[number];
  className: string;
  loading?: 'eager' | 'lazy';
}) {
  return <div className={`paperless-cover ${className}`}>
    <div className="paperless-cover-frame">
      <div className="paperless-cover-art">
        <img src={assetUrl(project.hero.src)} alt={project.hero.alt} width={1672} height={941} loading={loading} />
      </div>
      <strong className="paperless-cover-title" aria-hidden="true">Paperless<br />Maintainer</strong>
    </div>
  </div>;
}
function ProjectCard({ index }: ProjectCardProps) {
  const project = projects[index];
  const preview = workPreviews[project.id];
  const artwork = preview ?? project.hero;
  const year = project.metadata.find(item => item.label === 'Year')?.value;
  return <article className="project-card" data-project={project.id}>
    <div className="project-description">
      <div className="project-meta">RIO TINTO</div>
      <h3>{project.title}</h3>
      <p>{project.summary}</p>
      <div className="project-meta">{year}</div>
      <a className="read-case" href={projectUrl(project.id)} aria-label={`Read ${project.title}`}>
        <span className="text-button-label">Read the case study</span><ArrowRight size={16} aria-hidden="true" />
      </a>
    </div>
    <ProjectKeywords tags={workKeywords[project.id]} />
    <div className={`project-visual ${preview ? `project-visual-${index}` : 'project-visual-full'}`}>
      <img src={assetUrl(artwork.src)} alt={artwork.alt} loading="lazy" {...(!preview && coverSize)} />
    </div>
  </article>;
}

function HowIWork() {
  return <section className="how-i-work" id="how-i-work" aria-labelledby="how-i-work-title">
    <div className="container how-i-work-inner">
    <h2 id="how-i-work-title">How I work</h2>
    <ul className="work-principles" role="list">
      <li>
        <h3>Follow the work</h3>
        <p>I start with how people get the job done today. The spreadsheet they keep open, the shortcut they rely on and the handover that slows them down show me where design can help.</p>
      </li>
      <li>
        <h3>Get clear together</h3>
        <p>I bring user needs, business goals and engineering constraints into the same conversation so we can agree on what to solve and why it matters.</p>
      </li>
      <li>
        <h3>Make the first version count</h3>
        <p>On Solver, the board was the part we needed to test first. I worked with engineers to defer drag and drop so we could learn whether the core workflow made sense.</p>
      </li>
      <li>
        <h3>Build to learn</h3>
        <p>I use AI and code to try ideas while they’re still easy to change. When I built appa, that meant trying different ways to help someone turn a vague goal into a first step.</p>
      </li>
    </ul>
    </div>
  </section>;
}

function StoryDefinition({ term, children }: { term: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ left: 16, top: 16 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const tooltipId = useId();
  const cancelClose = () => window.clearTimeout(closeTimer.current);
  const show = () => { cancelClose(); setOpen(true); };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => {
      if (document.activeElement !== triggerRef.current) setOpen(false);
    }, 120);
  };
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);
  useLayoutEffect(() => {
    if (!open) return;
    const updatePosition = () => {
      const trigger = triggerRef.current?.getBoundingClientRect();
      const card = cardRef.current?.getBoundingClientRect();
      if (!trigger || !card) return;
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = window.innerHeight;
      const below = trigger.bottom + 10;
      const top = below + card.height <= viewportHeight - 16 ? below : trigger.top - card.height - 10;
      setPosition({
        left: Math.max(16, Math.min(trigger.left, viewportWidth - card.width - 16)),
        top: Math.max(16, Math.min(top, viewportHeight - card.height - 16)),
      });
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !triggerRef.current?.contains(event.target) && !cardRef.current?.contains(event.target)) setOpen(false);
    };
    const dismissOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') { cancelClose(); setOpen(false); } };
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('keydown', dismissOnEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('keydown', dismissOnEscape);
    };
  }, [open]);
  return <><button ref={triggerRef} type="button" className="story-definition-trigger" aria-describedby={open ? tooltipId : undefined} onMouseEnter={show} onMouseLeave={scheduleClose} onFocus={show} onBlur={() => setOpen(false)} onClick={show}>{term}</button>
    {open && createPortal(<div ref={cardRef} id={tooltipId} role="tooltip" className="story-definition-card" style={position} onMouseEnter={cancelClose} onMouseLeave={scheduleClose}>
      {children}
    </div>, document.body)}
  </>;
}
const storyDefinitions = new Map<string, ReactNode>([
  ['digital charter', <>
      <p>A <strong>charter</strong> is the plan that defines a Kaizen before the improvement event begins. It helps the team and sponsor agree on:</p>
      <ul>
        <li><strong>Problem:</strong> What needs to improve, and why?</li>
        <li><strong>Objectives:</strong> What results are expected, and how will success be measured?</li>
        <li><strong>Scope:</strong> What is included and excluded?</li>
        <li><strong>People:</strong> Who sponsors, leads, facilitates, and participates?</li>
        <li><strong>Timeline and resources:</strong> When will it happen, and what support is needed?</li>
      </ul>
  </>],
  ['checklist', <>
      <p>An <strong>inspection checklist</strong> used by maintainers or operators to check equipment and record its condition. It can include instructions, measurements, comments and photos.</p>
      <p>For example:</p>
      <ul>
        <li>Check whether a component is damaged.</li>
        <li>Record a temperature reading.</li>
        <li>Mark an item as “OK” or “Needs attention”.</li>
        <li>Add a photo of a defect.</li>
      </ul>
  </>],
]);
// Render story emphasis and definitions without executable HTML.
function InlineText({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((piece, i) => {
    if (i % 2 === 0) return piece;
    const term = piece.slice(2, -2);
    const definition = storyDefinitions.get(term);
    return definition ? <StoryDefinition key={i} term={term}>{definition}</StoryDefinition> : <strong key={i}>{term}</strong>;
  });
}
function ApproachCards({ content, results }: { content: string; results: string[] }) {
  const [active, setActive] = useState(0);
  const [drag, setDrag] = useState(0);
  const gesture = useRef<{ x: number; y: number; dragging: boolean } | null>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const focusTarget = useRef<number | null>(null);
  const descriptionId = useId();
  const blocks = content.split(/\n\s*\n/).filter(Boolean);
  const steps = blocks.flatMap(block => block.split('\n')).filter(line => /^\d+\. /.test(line));
  useLayoutEffect(() => {
    if (focusTarget.current === null) return;
    trackRef.current?.querySelectorAll<HTMLDivElement>('.result-card')[focusTarget.current]?.focus({ preventScroll: true });
    focusTarget.current = null;
  }, [active]);
  const select = (index: number, focus = false) => {
    const next = (index + steps.length) % steps.length;
    if (focus) focusTarget.current = next;
    setActive(next);
  };
  const activeTitle = steps[active]?.match(/\*\*(.*?)\*\*/)?.[1];
  return <><StoryContent content={blocks.filter(block => !/^\d+\. /.test(block)).join('\n\n')} />
    <div className="approach-coverflow" role="region" aria-roledescription="carousel" aria-label="PALMS approach steps" onKeyDown={event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      select(event.key === 'Home' ? 0 : event.key === 'End' ? steps.length - 1 : active + (event.key === 'ArrowRight' ? 1 : -1), true);
    }}>
    <div className="approach-coverflow-body"><div className={`approach-coverflow-stage ${drag ? 'is-dragging' : ''}`}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        gesture.current = { x: event.clientX, y: event.clientY, dragging: false };
      }}
      onPointerMove={event => {
        const start = gesture.current;
        if (!start) return;
        const dx = event.clientX - start.x;
        if (!start.dragging && Math.abs(event.clientY - start.y) > Math.max(8, Math.abs(dx))) { gesture.current = null; return; }
        if (!start.dragging && Math.abs(dx) > 8) {
          start.dragging = true;
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        if (start.dragging) setDrag(Math.max(-160, Math.min(160, dx)));
      }}
      onPointerUp={event => {
        const start = gesture.current;
        if (start?.dragging && Math.abs(event.clientX - start.x) > 40) select(active + (event.clientX < start.x ? 1 : -1));
        gesture.current = null;
        setDrag(0);
      }}
      onPointerCancel={() => { gesture.current = null; setDrag(0); }}>
    <ol ref={trackRef} className="result-cards" role="list">{steps.map((step, i) => {
    const match = step.match(/^\d+\. \*\*(.*?)\*\*\s*(.*)$/);
    if (!match) return null;
    const approachId = `${descriptionId}-${i}-approach`;
    const depth = (i - active + steps.length) % steps.length;
    return <li key={match[1]} className={depth === 0 ? 'is-current' : ''} aria-hidden={depth !== 0} inert={depth !== 0} style={{
      '--panel-x': `${Math.min(depth, 2) * 10}px`, '--panel-y': `${Math.min(depth, 2) * -10}px`,
      '--panel-scale': 1 - Math.min(depth, 2) * 0.02, '--drag-x': `${depth === 0 ? drag * 0.6 : 0}px`,
      zIndex: steps.length - depth, opacity: depth > 2 ? 0 : 1, visibility: depth > 2 ? 'hidden' : 'visible',
    } as CSSProperties}>
      <div className="result-card" role="group"
        tabIndex={depth === 0 ? 0 : -1}
        aria-label={`${i + 1}. ${match[1]}`}
        aria-describedby={`${approachId} ${descriptionId}-result`}>
          <span className="result-card-front">
            <span className="result-card-number">{String(i + 1).padStart(2, '0')}</span>
            <strong>{match[1]}</strong><span id={approachId}>{match[2]}</span>
          </span>
      </div>
    </li>;
  })}</ol>
    <div className="approach-viewfinder" aria-hidden="true"><span /><span /><span /><span /></div>
    </div>
    <div className="approach-result" aria-live="polite" aria-atomic="true"><h3>The result</h3><p id={`${descriptionId}-result`}>{results[active]}</p></div>
    </div>
    <div className="approach-coverflow-footer">
      <button type="button" aria-label="Previous approach step" onClick={() => select(active - 1)}><CaretLeft size={18} aria-hidden="true" /></button>
      <div aria-live="polite" aria-atomic="true"><strong>{activeTitle}</strong><span>{String(active + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}</span></div>
      <button type="button" aria-label="Next approach step" onClick={() => select(active + 1)}><CaretRight size={18} aria-hidden="true" /></button>
    </div>
    </div></>;
}
function StoryVideo({ src, label }: { src: string; label: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const play = () => { void videoRef.current?.play().catch(() => setPlaying(false)); };
  const togglePlayback = () => {
    if (videoRef.current?.paused) play();
    else videoRef.current?.pause();
  };
  const replay = () => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = 0;
    play();
  };
  return <div className="story-video-player">
    <video ref={videoRef} className="story-video" autoPlay muted loop playsInline preload="metadata" aria-label={label} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}>
      <source src={assetUrl(src)} type="video/mp4" />
      Your browser does not support embedded video. <a href={assetUrl(src)}>Watch {label}</a>.
    </video>
    <div className="story-video-controls" role="group" aria-label="Video playback">
      <button type="button" aria-label={playing ? 'Pause video' : 'Play video'} title={playing ? 'Pause' : 'Play'} onClick={togglePlayback}>{playing ? <Pause size={16} weight="fill" aria-hidden="true" /> : <Play size={16} weight="fill" aria-hidden="true" />}</button>
      <button type="button" aria-label="Replay video" title="Replay" onClick={replay}><ArrowCounterClockwise size={18} aria-hidden="true" /></button>
    </div>
  </div>;
}
function SolverApproach({ content }: { content: string }) {
  const blocks = content.split(/\n\s*\n/).filter(Boolean);
  const steps = blocks.filter(block => block.startsWith('**'));
  const introduction = blocks.filter(block => !block.startsWith('**')).join('\n\n');
  return <div className="solver-approach"><ol className="approach-timeline" role="list">{steps.map((step, i) => {
    const [title, ...description] = step.split('\n');
    return <li key={i}><strong>{title.replace(/^\*\*|\*\*$/g, '')}</strong><p>{description.join(' ')}</p></li>;
  })}</ol><div className="approach-layout"><div className="approach-narrative"><StoryContent content={introduction} /></div><img className="story-image solver-research-plan" src={assetUrl('/assets/solver-kaizen-research-plan.png')} alt="Kaizen concept research plan showing objectives, methodology, participants and questions across preparation, event and follow up phases, with sensitive details blurred." width={1727} height={911} loading="lazy" /></div></div>;
}
function StoryTable({ headers, rows, label }: { headers: string[]; rows: string[][]; label: string }) {
  const scrollable = headers.length > 2;
  const scrollRegion = scrollable ? { role: 'region', 'aria-label': `${label} table, scroll horizontally to view all columns`, tabIndex: 0 } : {};
  return <div className="story-table-scroll" {...scrollRegion}>
    <table className={scrollable ? 'story-table' : 'story-table story-table-compact'} aria-label={label}>
      <thead><tr>{headers.map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead>
      <tbody>{rows.map(([rowHeading, ...cells]) => <tr key={rowHeading}>
        <th scope="row"><InlineText text={rowHeading} /></th>
        {cells.map((cell, index) => <td key={index}><InlineText text={cell} /></td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}
function StoryContent({ content, showPalmsComparison = false }: { content: string; showPalmsComparison?: boolean }) {
  return content.split(/\n\s*\n/).filter(Boolean).map((block, i) => {
    if (block.startsWith('### ')) return <h3 className="story-subheading" key={i}><InlineText text={block.slice(4)} /></h3>;
    if (block.startsWith('**How might we ') && block.endsWith('**')) return <blockquote className="palms-problem-quote" key={i}><p>{block.slice(2, -2)}</p></blockquote>;
    if (/^\*[^*]+\*$/.test(block)) return <p key={i}><em>{block.slice(1, -1)}</em></p>;
    const lines = block.split('\n');
    if (lines.every(line => /^- /.test(line))) return <ul key={i}>{lines.map((line, j) => <li key={j}><InlineText text={line.slice(2)} /></li>)}</ul>;
    if (lines.every(line => /^\d+\. /.test(line))) return <ol key={i}>{lines.map((line, j) => <li key={j}><InlineText text={line.replace(/^\d+\. /, '')} /></li>)}</ol>;
    return <Fragment key={i}><p><InlineText text={block} /></p>{showPalmsComparison && block.startsWith('The initial interface prioritised speed to market.') && <img className="story-image" src={assetUrl('/assets/3-search.svg')} alt="Three different search patterns found across the product" loading="lazy" />}</Fragment>;
  });
}
function CaseStudy({ id }: { id: ProjectId }) {
  const articleRef = useRef<HTMLElement>(null);
  const defineLayoutRef = usePersonaColumns(id === 'rapid-discovery-ism');
  const index = projects.findIndex(p => p.id === id), project = projects[index];
  const previousProject = projects[index - 1], nextProject = projects[index + 1];
  const isPaperlessMaintainer = id === 'business-process-improvement-plm';
  const blueprintUrl = assetUrl('/assets/digital-checklist-original-blueprint-blurred-public.png');
  const sections: StorySection[] = project.story.filter(section => section.content || section.header === 'Solution' || (id === 'rapid-discovery-ism' && ['Research', 'Define', 'Design'].includes(section.header)));
  return <main id="main" className="case-page">
    <ReadingProgress key={id} articleRef={articleRef} />
    <div className="case-container container">
    <div className="case-toolbar"><span className="mono">ELLEN WANG / SELECTED WORK / 0{index + 1}</span><a className="text-button case-back" href={`${import.meta.env.BASE_URL}#home`}><ArrowLeft size={16} aria-hidden="true" /><span className="text-button-label">Back to Home</span></a></div>
    <div className="case-body">
      <details className="case-project-picker" key={id}>
        <summary>Projects <span>{projectNavTitle(project)}</span></summary>
        <nav aria-label="Case studies">
          {projects.map((p, i) => <a href={projectUrl(p.id)} aria-current={p.id === id ? 'page' : undefined} key={p.id}><span className="mono">0{i + 1}</span>{projectNavTitle(p)}</a>)}
        </nav>
      </details>
      <aside className="case-sidebar" aria-label="Case studies">
        <div className="case-sidebar-content">
          <div className="case-project-list">
            <p className="mono">CASE STUDIES</p>
            {projects.map((p, i) => <a className={p.id === id ? 'selected' : ''} href={projectUrl(p.id)} aria-current={p.id === id ? 'page' : undefined} key={p.id}><span className="mono">0{i + 1}</span>{projectNavTitle(p)}</a>)}
          </div>
        </div>
      </aside>
      <article id="case-article" className="case-content" ref={articleRef}>
        <header className="case-intro">
          <div className="project-tags">{project.tags.map(tag => <span className="badge" key={tag}>{tag}</span>)}</div>
          <h1 id="case-title">{project.title}</h1>
          <p className="case-summary">{project.caseIntro ?? project.summary}</p>
          <dl className="case-metadata">{project.metadata.map(m => <div key={m.label}><dt className="mono">{m.label}</dt><dd>{m.value}</dd></div>)}</dl>
        </header>
        {id === 'rapid-discovery-ism' ? <HeritageCover /> : isPaperlessMaintainer ? <PaperlessCover project={project} className="case-editorial" loading="eager" /> : <img className="case-editorial" src={assetUrl(project.hero.src)} alt={project.hero.alt} {...coverSize} />}
        <div className="case-copy">
    {sections.map((section, i) => <section className={`story-section ${id === 'design-system-palms' && section.header === 'Background' ? 'palms-background' : id === 'design-system-palms' && section.header === 'My approach' ? 'palms-approach' : ''}`} id={`case-section-${i}`} key={section.header}>
      <div className="story-heading"><span className="mono">0{i + 1}</span><h2>{section.header}</h2></div>
      {id === 'design-system-palms' && section.header === 'Background' ? <><StoryContent content={section.content.split('\n\n').slice(0, 2).join('\n\n')} showPalmsComparison /><div className="palms-background-insight"><div><StoryContent content={section.content.split('\n\n').slice(2).join('\n\n')} /></div><img src={assetUrl('/assets/palms-team-feedback.png')} alt="Quotes from the team about finding designs, component flexibility and design consistency." loading="lazy" /></div></>
        : id === 'design-system-palms' && section.header === 'My approach' ? <ApproachCards content={section.content} results={project.approachResults ?? []} />
        : id === 'feature-improvement-sps' && section.header === 'Background' ? <div className="solver-background-grid"><div><StoryContent content={section.content} /></div><img src={assetUrl('/assets/solver-kaizen-wireframe.png')} alt="Simplified Solver Kaizen wireframe showing search, filters and a list of improvements with status, lead, sponsor, site and creation date. Content is anonymised." width={1586} height={992} loading="lazy" /></div>
        : id === 'feature-improvement-sps' && section.header === 'Approach' ? <SolverApproach content={section.content} />
        : id === 'feature-improvement-sps' && section.header === 'Solution' ? <><StoryContent content={section.content} /><img className="story-image solver-solution-workflow" src={assetUrl('/assets/solver-kaizen-solution-workflow.png')} alt="Five stages of the Kaizen workflow: prepare charter, sponsor approval, run event, follow up actions, and complete and share." width={2055} height={765} loading="lazy" /></>
        : id === 'feature-improvement-sps' && section.header === 'My contribution' ? <><StoryContent content={section.content} /><StoryVideo src="/assets/kaizen-task-click-demo-v1.mp4" label="Kaizen task interaction demo" /></>
        : id === 'rapid-discovery-ism' && section.header === 'Executive summary' ? <><StoryContent content={section.content} /><StoryVideo src="/assets/heritage-schedule-flow-v2.mp4" label="Heritage Schedule: log in, open Annual baseline and explore the Gantt chart and configuration" /></>
        : id === 'rapid-discovery-ism' && section.header === 'Research' ? <><StoryContent content={section.content} /><figure className="ism-research-figure"><img className="story-image ism-research-canvas" src={assetUrl('/assets/ism-alignment-canvas-v2.png')} alt="Eight-section alignment canvas covering the problem, customer, current state, vision, priorities, deliverables, risks and next steps. Sticky-note answers and embedded images are blurred." width={1953} height={805} loading="lazy" /><figcaption>Product Alignment Canvas</figcaption></figure></>
        : id === 'rapid-discovery-ism' && section.header === 'Define' ? <div className="ism-define-layout" ref={defineLayoutRef}><div className="ism-define-copy"><StoryContent content={section.content} /></div><figure className="ism-persona-figure"><a href={assetUrl('/assets/planner_persona.png')} target="_blank" rel="noreferrer" aria-label="View full-size Heritage Planner persona"><img className="story-image ism-persona-image" src={assetUrl('/assets/planner_persona.png')} alt="Illustrative Heritage Planner persona wearing a safety helmet. Goals focus on keeping activities on track, coordinating changes and identifying at-risk work. Needs include current work requests, reliable schedules and clear handovers; pains include slow macros, manual rescheduling and fragmented data." width={752} height={1084} loading="lazy" /></a><figcaption>Heritage Planner persona</figcaption></figure></div>
        : id === 'rapid-discovery-ism' && section.header === 'Design' ? <><StoryContent content={section.content} /><a className="ism-prototype-link" href={assetUrl('/assets/configuration-update-prototype-flow-v5-horizontal.png')} target="_blank" rel="noreferrer" aria-label="View full-size configuration update prototype flow"><img className="story-image ism-prototype-flow" src={assetUrl('/assets/configuration-update-prototype-flow-v5-horizontal.png')} alt="Configuration update prototype flow: find the configuration, edit configuration, review changes and configuration updated, with supporting paths for invalid or missing fields and cancelling unsaved changes. Illustrative interaction with fictional content." width={2172} height={724} loading="lazy" /></a></>
        : <StoryContent content={section.content} />}
      {section.table && <><StoryTable headers={section.table.headers} rows={section.table.rows} label={section.header} />{section.afterTable && <StoryContent content={section.afterTable} />}</>}
      {isPaperlessMaintainer && section.header === 'Solution' && <a className="story-image-link" href={blueprintUrl} target="_blank" rel="noreferrer" aria-label="View full-size Digital Checklist service blueprint">
        <img className="story-image" src={blueprintUrl} alt="Digital Checklist service blueprint mapping inspection activities, customer journeys, people, systems and supporting processes. Details are blurred for public viewing." width={1530} height={1028} loading="lazy" />
      </a>}
      {index === 0 && section.header === 'Outcome' && <div className="case-gallery"><figure><img src={assetUrl('/assets/Group%2014.svg')} alt="Illustrative design system foundations" loading="lazy" /><figcaption>Design system foundations</figcaption></figure></div>}
    </section>)}
    <p className="confidential-note">{isPaperlessMaintainer ? 'Some project details are confidential. The original service blueprint is shown with sensitive details blurred.' : 'Some details and original project visuals are confidential. The images shown are illustrative mock-ups created for public viewing and do not represent the actual work.'} You’re welcome to <a href={`mailto:${email}`}>email me</a> for a chat.</p>
    <nav className="case-footer" aria-label="Case study navigation">
      <a className="button button-outline" href={previousProject ? projectUrl(previousProject.id) : `${import.meta.env.BASE_URL}#home`}>{previousProject && <CaretLeft size={16} aria-hidden="true" />}<span>{previousProject ? 'Previous case study' : 'Back to home'}</span></a>
      <a className="button" href={nextProject ? projectUrl(nextProject.id) : `${import.meta.env.BASE_URL}#home`}><span>{nextProject ? 'Next case study' : 'Back to home'}</span>{nextProject && <CaretRight size={16} aria-hidden="true" />}</a>
    </nav></div></article>    </div>
    </div>
    <button className="case-back-top" aria-label="Back to top" title="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>
      <CaretUp size={22} aria-hidden="true" />
    </button>
  </main>;
}
export function App() {
  const [activeSection, setActiveSection] = useState('home'), [activeTab, setActiveTab] = useState(0);
  const [theme, setTheme] = useState<Theme>(() => { try { return localStorage.getItem('ellen-theme') === 'dark' ? 'dark' : 'light'; } catch { return 'light'; } });
  const casePrefix = `${import.meta.env.BASE_URL}work/`;
  const requestedProject = window.location.pathname.startsWith(casePrefix)
    ? window.location.pathname.slice(casePrefix.length).replace(/\/$/, '')
    : new URLSearchParams(window.location.search).get('project');
  const projectId = projects.find(project => project.id === requestedProject)?.id ?? null;
  useEffect(() => { document.documentElement.dataset.theme = theme; try { localStorage.setItem('ellen-theme', theme); } catch { /* Preference storage is optional. */ } }, [theme]);
  useEffect(() => { const project = projects.find(p => p.id === projectId); document.title = project ? `${project.folderTitle} — Ellen Wang` : 'Ellen Wang — Product Designer'; }, [projectId]);
  useEffect(() => {
    if (projectId) return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section[id]'));
    let frame = 0;
    const updateActiveSection = () => {
      frame = 0;
      const readingLine = window.innerHeight * 0.35;
      let current = 'home';
      for (const section of sections) {
        if (section.getBoundingClientRect().top > readingLine) break;
        current = section.id;
      }
      // A short final section may never reach the reading line before scrolling ends.
      const atPageEnd = window.scrollY > 0
        && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (atPageEnd) current = sections.at(-1)?.id ?? current;
      setActiveSection(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(updateActiveSection); };
    updateActiveSection();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);
  const aboutTabs = [{ name: 'Professional' }, { name: 'Leisure' }];
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className={`site-header${projectId ? ' is-case-header' : ''}`}>
      <div className="container site-header-inner">
        <a className="brand" href={`${import.meta.env.BASE_URL}#home`} aria-label="Ellen Wang, home"><img src={assetUrl('/assets/logo_in_circle.svg')} alt="" width="32" height="32" /><span>Ellen Wang.</span></a>
        <div className="header-right">
          <span className="availability"><span className="availability-dot" aria-hidden="true" />Available for work</span>
          <button className="icon-button theme-toggle" aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}</button>
        </div>
      </div>
    </header>
    {projectId ? <CaseStudy id={projectId} /> : <>
    <SiteNav activeSection={activeSection} />
    <main id="main">
      <HomeHero />
      <section className="work-section" id="work" aria-labelledby="work-title">
        <div className="container">
          <h2 className="work-title" id="work-title">Selected work</h2>
          <div className="work-grid">{projects.map((p, index) => <ProjectCard key={p.id} index={index} />)}</div>
        </div>
      </section>
      <HowIWork />
      <section className="expertise-section container" id="about" aria-labelledby="expertise-title"><div className="expertise-card"><div className="expertise-top"><div><h2 id="expertise-title">About Ellen {activeTab === 1 ? <span className="inline-accent leisure-accent" aria-hidden="true"><Heart weight="bold" /></span> : <InlineAccent tone="cyan" Icon={Eye} />}</h2></div><ExpertiseTabs items={aboutTabs} activeTab={activeTab} onChange={setActiveTab} /></div><div id="expertise-panel" className="expertise-panel about-me-panel" role="tabpanel" aria-labelledby={`expertise-tab-${activeTab}`} tabIndex={0}>{activeTab === 0 ? <div className="about-me-content"><div className="about-layout"><div className="about-title"><h2 id="about-title">Curious by nature.<br />Practical by design.</h2><div className="about-signature"><img src={assetUrl('/assets/logo_in_circle.svg')} alt="" width="64" height="64" /><span>Ellen Wang<br /><span className="muted">Product designer | Design engineer | Specialty in Design system | Engineer background</span></span></div></div><div className="about-copy"><p className="about-lead">I’m a product designer with a technical background, specialising in complex digital products.</p><p>I work across research, product strategy, interaction design and design systems to turn complex workflows into scalable experiences that users and engineering teams can understand.</p><p className="about-location"><MapPin size={20} /> Based on the Gold Coast, Australia.</p><div className="about-links" id="contact">{socials.map(({ label, url, Icon }) => <a key={label} href={url} target={label === 'Email' ? undefined : '_blank'} rel="noreferrer"><Icon size={20} aria-hidden="true" />{label}</a>)}</div></div></div><div className="principle-row"><span>People first.</span><span>Clarity always.</span><span>Built together.</span></div></div> : <div className="about-me-content"><div className="about-layout leisure-layout"><div className="leisure-content"><div className="about-title"><h2 className="about-lead">Love nature.<br />Love connection.</h2></div><div className="about-copy leisure-copy"><p>Outside of designing, I love travelling, taking photos and playing mahjong. <span className="leisure-sticker leisure-sticker-mahjong" aria-hidden="true"><img src={assetUrl('/assets/leisure/mahjong-emoji.svg')} alt="" width="20" height="20" /></span></p><p>I love all kinds of animals, especially cats. <span className="leisure-sticker leisure-sticker-cat" aria-hidden="true">🐱</span> I currently volunteer at <a href="https://friendsofthepound.com/" target="_blank" rel="noreferrer">Friends of the Pound</a>, caring for the little ones and helping them find their forever homes.</p><p>I also love meeting people and building connections whenever I can. Some of my former colleagues have become friends, and we catch up regularly over coffee. <span className="leisure-sticker leisure-sticker-coffee" aria-hidden="true"><img src={assetUrl('/assets/leisure/coffee-emoji.svg')} alt="" width="20" height="20" /></span></p></div></div><LeisureCollage /></div></div>}</div></div></section>
    </main>
    <footer className="site-footer container"><span>© {new Date().getFullYear()} Ellen Wang</span><p>Designed by me. Built with Codex and shipped on Vercel</p><div>{socials.map(({ label, url }) => <a key={label} href={url} target={label === 'Email' ? undefined : '_blank'} rel="noreferrer">{label}</a>)}</div></footer>
    </>}
  </>;
}
