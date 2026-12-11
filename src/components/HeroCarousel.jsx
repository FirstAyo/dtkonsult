import { useEffect, useState } from 'react';
import { LuChevronLeft, LuChevronRight, LuPause, LuPlay } from 'react-icons/lu';
export function HeroCarousel({ slides, slideDurationMs = 6500, heading, label = 'Featured highlights' }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(slides.length > 1);
  const [hovered, setHovered] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [announcement, setAnnouncement] = useState('');
  const slide = slides[index];
  const canRotate = slides.length > 1;

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    function respectMotionPreference() {
      if (motion.matches) setPlaying(false);
    }
    function updateVisibility() {
      setPageVisible(!document.hidden);
    }
    respectMotionPreference();
    updateVisibility();
    motion.addEventListener('change', respectMotionPreference);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      motion.removeEventListener('change', respectMotionPreference);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!playing || hovered || !pageVisible || !canRotate) return undefined;
    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, slideDurationMs);
    return () => window.clearTimeout(timer);
  }, [playing, hovered, pageVisible, canRotate, index, slideDurationMs, slides.length]);

  function chooseSlide(next) {
    const nextIndex = (next + slides.length) % slides.length;
    setPlaying(false);
    setIndex(nextIndex);
    setAnnouncement('Slide ' + (nextIndex + 1) + ' of ' + slides.length + ': ' + slides[nextIndex].label);
  }

  function stopOnFocus(event) {
    if (!event.target.closest('.rotation-control') || event.target.matches(':focus-visible')) {
      setPlaying(false);
    }
  }

  return (
    <section
      className="hero"
      aria-label={label}
      aria-roledescription={canRotate ? 'carousel' : undefined}
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={stopOnFocus}
      onKeyDown={(event) => {
        if (!canRotate || event.altKey || event.ctrlKey || event.metaKey) return;
        const destinations = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: slides.length - 1 };
        if (event.key in destinations) {
          event.preventDefault();
          chooseSlide(destinations[event.key]);
        }
      }}
    >
      {canRotate && (
        <div className="hero-control-position">
          <div className="container hero-controls">
            <div className="slide-controls">
              <button
                type="button"
                className="icon-button rotation-control"
                aria-label={playing ? 'Pause slide rotation' : 'Start slide rotation'}
                onClick={() => {
                  setHovered(false);
                  setPlaying(!playing);
                }}
              >
                {playing ? <LuPause aria-hidden="true" /> : <LuPlay aria-hidden="true" />}
              </button>
              <div className="slide-dots" role="group" aria-label="Choose a slide">
                {slides.map((item, slideIndex) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={'Show ' + item.label + ' slide'}
                    aria-pressed={index === slideIndex}
                    onClick={() => chooseSlide(slideIndex)}
                  ><span /></button>
                ))}
              </div>
            </div>
            <div className="slide-arrows">
              <button type="button" className="icon-button" aria-label="Previous slide" onClick={() => chooseSlide(index - 1)}>
                <LuChevronLeft aria-hidden="true" />
              </button>
              <button type="button" className="icon-button" aria-label="Next slide" onClick={() => chooseSlide(index + 1)}>
                <LuChevronRight aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="hero-slide" key={slide.id} role={canRotate ? 'group' : undefined} aria-roledescription={canRotate ? 'slide' : undefined} aria-label={canRotate ? slide.label + ', ' + (index + 1) + ' of ' + slides.length : undefined}>
        <img className="hero-image" src={slide.image} alt="" width="1536" height="512" fetchPriority="high" style={{ '--hero-image-position': slide.position }} />
        <div className="hero-overlay" />
        <div className="container hero-content">
          {heading ? (
            <>
              <h1>{heading}</h1>
              <h2 className="hero-skill-name">{slide.title}</h2>
            </>
          ) : <h1>{slide.title}{slide.emphasis && <><br /><span>{slide.emphasis}</span></>}</h1>}
          <p>{slide.description}</p>
          <div className="hero-actions">
            <a className="btn btn-lime" href={slide.primary.href}>{slide.primary.label}</a>
            {slide.secondary && <a className="btn btn-ghost" href={slide.secondary.href}>{slide.secondary.label}</a>}
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</p>
    </section>
  );
}
