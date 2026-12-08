import { useState, type CSSProperties } from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';

export function StillframeComparison() {
  const [split, setSplit] = useState(50);
  const assets = `${import.meta.env.BASE_URL}assets/`;

  return <figure className="stillframe-comparison">
    <div className="stillframe-comparison-labels" aria-hidden="true">
      <span>Without Modern8-bits</span>
      <span>With Modern8-bits</span>
    </div>
    <div className="stillframe-imac">
      <div className="stillframe-imac-chassis">
        <div className="stillframe-comparison-frame" style={{ '--split': `${split}%` } as CSSProperties}>
          <img src={`${assets}stillframe-with-modern8-bits.webp`} alt="Stillframe with Modern8-bits, showing a monochrome interface and a compact photo grid" loading="lazy" />
          <img className="stillframe-comparison-before" src={`${assets}stillframe-without-modern8-bits.webp`} alt="Stillframe without Modern8-bits, showing a warm palette and a large pixel-style heading" loading="lazy" />
          <input
            className="stillframe-comparison-range"
            type="range" min={0} max={100} value={split}
            aria-label="Compare Stillframe without and with Modern8-bits"
            aria-valuetext={`${split}% without Modern8-bits, ${100 - split}% with Modern8-bits`}
            onChange={event => setSplit(event.currentTarget.valueAsNumber)}
          />
          <div className="stillframe-comparison-divider" aria-hidden="true">
            <span className="stillframe-comparison-handle"><CaretLeft size={16} /><CaretRight size={16} /></span>
          </div>
        </div>
      </div>
      <div className="stillframe-imac-stand" aria-hidden="true" />
    </div>
  </figure>;
}
