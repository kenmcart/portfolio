import React, { useEffect, useRef, useState } from 'react';
import me from './images/me.jpeg';
import me2 from './images/me2.png';
import me3 from './images/me3.jpg';
import me4 from './images/me4.jpg';

const photos = [me, me2, me3, me4];

export default function ProfilePhoto() {
  const [current, setCurrent] = useState(0);
  const [phase, setPhase] = useState('idle');
  const ready = useRef(new Set());
  const next = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const images = photos.map((src, index) => {
      const image = new Image();
      image.onload = async () => {
        try {
          await image.decode();
          if (!cancelled) ready.current.add(index);
        } catch {
          // Keep showing the current photo if another cannot be decoded.
        }
      };
      image.src = src;
      return image;
    });
    return () => {
      cancelled = true;
      images.forEach(image => { image.onload = null; });
    };
  }, []);

  function startSpin() {
    if (phase !== 'idle') return;
    const candidates = [...ready.current].filter(index => index !== current);
    if (!candidates.length) return;
    next.current = candidates[Math.floor(Math.random() * candidates.length)];
    setPhase('out');
  }

  function finishTurn(event) {
    if (event.target !== event.currentTarget) return;
    if (phase === 'out') {
      setCurrent(next.current);
      setPhase('in');
    } else {
      setPhase('idle');
    }
  }

  return (
    <div className="photo">
      <div
        id="change"
        className={`photo-turn-${phase}`}
        style={{ backgroundImage: `url(${photos[current]})` }}
        role="img"
        aria-label="Kennedy McCarthy"
        onMouseEnter={startSpin}
        onAnimationEnd={finishTurn}
      />
    </div>
  );
}
