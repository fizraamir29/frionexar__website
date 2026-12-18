'use client';
// Centre-focused portfolio carousel (FutureDesks style): middle card big, sides smaller,
// arrows on the edges, dots + caption below. Every card has "Visit website" + "Project details".
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from './ui';

const host = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, '');

export default function Showcase({ items }) {
  const r = useRef(null);
  const [i, setI] = useState(0);
  const go = (n) => {
    const el = r.current; const k = Math.max(0, Math.min(items.length - 1, n));
    const c = el.children[k]; if (!c) return;
    el.scrollTo({ left: c.offsetLeft - (el.clientWidth - c.clientWidth) / 2, behavior: 'smooth' });
  };
  useEffect(() => {
    const el = r.current;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const mid = el.scrollLeft + el.clientWidth / 2;
        let best = 0, d = Infinity;
        [...el.children].forEach((c, k) => { const m = c.offsetLeft + c.clientWidth / 2; if (Math.abs(m - mid) < d) { d = Math.abs(m - mid); best = k; } });
        setI(best);
      });
    };
    el.addEventListener('scroll', on, { passive: true });
    on();
    return () => { el.removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, []);
  // autoplay: next card every 3.5s, pauses while the visitor hovers or touches the carousel
  const [pause, setPause] = useState(false);
  useEffect(() => {
    if (pause || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const t = setTimeout(() => go(i + 1 >= items.length ? 0 : i + 1), 3500);
    return () => clearTimeout(t);
  }, [i, pause]);
  const p = items[i];
  return (
    <div className="show" onMouseEnter={() => setPause(true)} onMouseLeave={() => setPause(false)} onTouchStart={() => setPause(true)} onFocus={() => setPause(true)} onBlur={() => setPause(false)}>
      <div className="show-track" ref={r} role="region" aria-label="Portfolio showcase" tabIndex={0}>
        {items.map((x, k) => (
          <article key={x.slug} className={`show-card ${k === i ? 'on' : ''}`} style={{ '--d': Math.max(-2, Math.min(2, k - i)), zIndex: 10 - Math.abs(k - i) }}>
            <div className="bar" aria-hidden="true"><i /><i /><i /><span>{host(x.url)}</span></div>
            <div className="show-img">
              <Image src={`/work/${x.slug}.webp`} alt={`${x.name} website by Frionexar Digital`} width={1280} height={800} sizes="(max-width: 700px) 90vw, 820px" priority={k < 2} />
              <div className="show-over">
                <a className="btn sm pillbtn" href={x.url} target="_blank" rel="noopener">Visit website <Icon n="ur" s={16} /></a>
                <Link className="btn sm line" href={`/portfolio/${x.slug}`}>Project details</Link>
              </div>
            </div>
            <div className="show-meta"><b>{x.name}</b><span className="tag">{x.type}</span></div>
          </article>
        ))}
      </div>
      <button className="circ show-prev" onClick={() => go(i - 1)} aria-label="Previous project"><Icon n="left" s={18} /></button>
      <button className="circ show-next" onClick={() => go(i + 1)} aria-label="Next project"><Icon n="arrow" s={18} /></button>
      <div className="dots" aria-hidden="true">{items.map((x, k) => <i key={x.slug} className={k === i ? 'on' : ''} />)}</div>
      <p className="show-cap"><b>{p.name}</b> — {p.industry}, {p.country}. <a href={p.url} target="_blank" rel="noopener">Visit {host(p.url)} ↗</a></p>
    </div>
  );
}
