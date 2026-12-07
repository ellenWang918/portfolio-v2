// Rectangle scene adapted from Fancy Components Gravity by Daniel Petho (MIT).
// https://www.fancycomponents.dev/docs/components/physics/gravity
import { useEffect, useRef } from 'react';
import Matter from 'matter-js';

const desktopMotion = '(min-width: 901px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export function ProjectKeywords({ tags }: { tags: string[] }) {
  const panel = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const element = panel.current;
    if (!element) return;

    const preference = window.matchMedia(desktopMotion);
    let visible = false;
    let dispose = () => {};

    function sync() {
      dispose();
      dispose = () => {};
      if (!element || !visible || !preference.matches) return;

      const width = element.clientWidth;
      const height = element.clientHeight;
      const leadStart = 26 + (tags.length - 1) * 52;
      if (width === 0 || height < leadStart + 32) return;

      element.dataset.gravity = 'true';
      const engine = Matter.Engine.create({ enableSleeping: true });
      const runner = Matter.Runner.create();
      const pills = Array.from(element.querySelectorAll('li'), (pill, index) => {
        const pillWidth = pill.offsetWidth;
        const pillHeight = pill.offsetHeight;
        const shift = Math.max(0, Math.min(12, (width - pillWidth) / 2 - 4));
        const body = Matter.Bodies.rectangle(
          width / 2 + shift * (index - 1),
          leadStart - index * 52,
          pillWidth,
          pillHeight,
          { friction: 0.45, restitution: 0.28, angle: (index - 1) * 0.06 },
        );
        return { pill, body, pillWidth, pillHeight };
      });
      const wall = { isStatic: true, friction: 1 };
      const walls = [
        Matter.Bodies.rectangle(width / 2, height + 3, width + 40, 20, wall),
        Matter.Bodies.rectangle(-8, height / 2, 20, height + 40, wall),
        Matter.Bodies.rectangle(width + 8, height / 2, 20, height + 40, wall),
        Matter.Bodies.rectangle(width / 2, -8, width + 40, 20, wall),
      ];

      const surface = document.createElement('canvas');
      const inputLayer = document.createElement('li');
      inputLayer.className = 'project-keyword-input';
      inputLayer.setAttribute('aria-hidden', 'true');
      surface.width = width;
      surface.height = height;
      inputLayer.append(surface);
      element.append(inputLayer);
      const mouse = Matter.Mouse.create(surface) as Matter.Mouse & { mousewheel: EventListener };
      surface.removeEventListener('wheel', mouse.mousewheel);
      const drag = Matter.MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2 } });
      const bodies = pills.map(({ body }) => body);
      Matter.Composite.add(engine.world, [...bodies, ...walls, drag]);

      function updateElements() {
        for (const { pill, body, pillWidth, pillHeight } of pills) {
          const { x, y } = body.position;
          pill.style.transform = `translate(${x - pillWidth / 2}px, ${y - pillHeight / 2}px) rotate(${body.angle}rad)`;
        }
        surface.style.cursor = drag.body ? 'grabbing' : Matter.Query.point(bodies, mouse.position).length ? 'grab' : 'default';
      }

      updateElements();
      Matter.Events.on(engine, 'afterUpdate', updateElements);
      Matter.Runner.run(runner, engine);

      dispose = () => {
        Matter.Runner.stop(runner);
        Matter.Events.off(engine, 'afterUpdate', updateElements);
        Matter.Mouse.clearSourceEvents(mouse);
        Matter.Composite.clear(engine.world, false);
        Matter.Engine.clear(engine);
        inputLayer.remove();
        for (const { pill } of pills) pill.style.removeProperty('transform');
        delete element.dataset.gravity;
      };
    }

    const intersection = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === visible) return;
      visible = entry.isIntersecting;
      sync();
    });
    const resize = new ResizeObserver(sync);
    intersection.observe(element);
    resize.observe(element);
    preference.addEventListener('change', sync);
    return () => {
      intersection.disconnect();
      resize.disconnect();
      preference.removeEventListener('change', sync);
      dispose();
    };
  }, [tags]);

  return <ul ref={panel} className="project-keywords" aria-label="Project keywords">
    {tags.map((tag, index) => <li key={tag} className={index === 0 ? 'project-keyword-lead' : undefined}>
      <span>{tag}</span>
    </li>)}
  </ul>;
}
