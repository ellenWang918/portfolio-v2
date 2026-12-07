import { useEffect, useRef } from 'react';
import { Cursor } from '@phosphor-icons/react';

const collaborators = [
  { role: 'Engineer', position: 'top-left', comment: 'We can build this! 💪' },
  { role: 'Business analyst', position: 'top-right', comment: 'Love the workflow 💕' },
  { role: 'Stakeholder', position: 'bottom-left', comment: 'This is great! Approved ✅' },
  { role: 'User', position: 'bottom-right', comment: 'I like this ❤️' },
];
const characterInterval = 60;
const commentCharacters = new Intl.Segmenter();
const splitComment = (comment: string) => Array.from(commentCharacters.segment(comment), ({ segment }) => segment);

function CollaboratorCursor({ role, position, comment, reducedMotion }: {
  role: string;
  position: string;
  comment: string;
  reducedMotion: boolean;
}) {
  const cursorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const frame = cursor?.parentElement;
    if (!cursor || !frame || reducedMotion) return;

    const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);
    let timer: number;
    let typingTimer: number;
    let commentObserver: ResizeObserver | undefined;
    let movesUntilComment = 0;
    let pendingComment = role !== 'User';
    const commentInProgress = () => frame.querySelector('[data-comment], [data-approaching-comment]') !== null;
    const typeComment = (bubble: HTMLElement, onComplete: () => void) => {
      const letters = Array.from(bubble.children) as HTMLElement[];
      letters.forEach(letter => delete letter.dataset.revealed);
      let index = 0;
      const reveal = () => {
        letters[index].dataset.revealed = '';
        index += 1;
        if (index < letters.length) typingTimer = window.setTimeout(reveal, characterInterval);
        else timer = window.setTimeout(onComplete, 4500);
      };
      reveal();
    };
    const goTo = (x: number, y: number, bounds: DOMRect, duration: number) => {
      cursor.style.setProperty('--cursor-x', `${x / bounds.width * 100}%`);
      cursor.style.setProperty('--cursor-y', `${y / bounds.height * 100}%`);
      cursor.style.setProperty('--cursor-duration', `${duration}ms`);
    };
    const move = () => {
      const bounds = frame.getBoundingClientRect();
      const current = cursor.getBoundingClientRect();
      const intro = frame.parentElement?.querySelector('.hero-introduction')?.getBoundingClientRect();
      const bubble = cursor.querySelector<HTMLElement>('.hero-cursor-comment');
      const margin = 14;
      if (role === 'User' && movesUntilComment === 0 && intro && !commentInProgress()) {
        const phrase = frame.parentElement?.querySelector('.hero-roles');
        if (phrase && bubble) {
          const positionComment = (duration: number) => {
            const hero = frame.getBoundingClientRect();
            const anchor = phrase.getBoundingClientRect();
            const headline = frame.parentElement?.querySelector('.hero-introduction')?.getBoundingClientRect() ?? intro;
            const besideX = anchor.right - hero.left + 10;
            const maxX = Math.max(margin, hero.width - bubble.offsetWidth - 16 - margin);
            const x = Math.min(besideX, maxX);
            const y = (besideX <= maxX ? anchor.top + 4 : headline.bottom + 12) - hero.top;
            goTo(x, y, hero, duration);
          };
          const duration = 1200;
          cursor.dataset.approachingComment = '';
          positionComment(duration);
          movesUntilComment = 3;
          timer = window.setTimeout(() => {
            delete cursor.dataset.approachingComment;
            cursor.dataset.comment = '';
            const align = () => positionComment(0);
            align();
            commentObserver = new ResizeObserver(align);
            commentObserver.observe(phrase);
            commentObserver.observe(frame);
            typeComment(bubble, () => {
              commentObserver?.disconnect();
              delete cursor.dataset.comment;
              timer = window.setTimeout(move, randomBetween(7500, 14000));
            });
          }, duration + 160);
          return;
        }
      }
      movesUntilComment = Math.max(0, movesUntilComment - 1);
      const footprintWidth = pendingComment ? Math.max(current.width, (bubble?.offsetWidth ?? 0) + 16) : current.width;
      const footprintHeight = pendingComment ? Math.max(current.height, (bubble?.offsetHeight ?? 0) + 20) : current.height;
      let duration = 0;
      for (let attempt = 0; attempt < 16; attempt += 1) {
        const x = randomBetween(margin, Math.max(margin, bounds.width - footprintWidth - margin));
        const y = randomBetween(margin, Math.max(margin, bounds.height - footprintHeight - 68));
        const left = bounds.left + x;
        const top = bounds.top + y;
        const distance = Math.hypot(left - current.left, top - current.top);
        const coversIntro = intro && left < intro.right + 12 && left + footprintWidth > intro.left - 12
          && top < intro.bottom + 12 && top + footprintHeight > intro.top - 12;
        if (coversIntro || distance < 36) continue;

        duration = Math.min(2100, 250 + distance * randomBetween(1.1, 2));
        goTo(x, y, bounds, duration);
        break;
      }
      if (pendingComment && duration > 0 && bubble) {
        pendingComment = false;
        const showComment = () => {
          if (commentInProgress()) {
            timer = window.setTimeout(showComment, randomBetween(900, 1800));
            return;
          }
          cursor.dataset.comment = '';
          typeComment(bubble, () => {
            delete cursor.dataset.comment;
            timer = window.setTimeout(move, randomBetween(7500, 14000));
          });
        };
        timer = window.setTimeout(showComment, duration + randomBetween(1200, 6500));
        return;
      }
      timer = window.setTimeout(move, duration + randomBetween(7500, 14000));
    };
    const firstMove = window.requestAnimationFrame(move);

    return () => {
      window.cancelAnimationFrame(firstMove);
      window.clearTimeout(timer);
      window.clearTimeout(typingTimer);
      commentObserver?.disconnect();
      delete cursor.dataset.comment;
      delete cursor.dataset.approachingComment;
      cursor.style.removeProperty('--cursor-x');
      cursor.style.removeProperty('--cursor-y');
      cursor.style.removeProperty('--cursor-duration');
    };
  }, [comment, reducedMotion, role]);

  return (
    <span className={`hero-cursor hero-cursor-${position}`} ref={cursorRef}>
      <Cursor weight="fill" size={21} />
      <span>{role}</span>
      <span className="hero-cursor-comment">
        {splitComment(comment).map((character, index) => (
          <span key={index}>{character}</span>
        ))}
      </span>
    </span>
  );
}

export function HeroCollaborators({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="hero-cursors" aria-hidden="true">
      {collaborators.map(collaborator => <CollaboratorCursor key={collaborator.role} {...collaborator} reducedMotion={reducedMotion} />)}
    </div>
  );
}
