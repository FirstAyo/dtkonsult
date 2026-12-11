export function HeroBanner({ title, intro, image, compact = false }) {
  return (
    <section className={compact ? 'hero hero-compact' : 'hero'} aria-label={title}>
      <div className="hero-slide">
        <img className="hero-image" src={image.src} alt={image.alt} width="1672" height="941" fetchPriority="high" style={{ '--hero-image-position': image.position }} />
        <div className="hero-overlay" />
        <div className="container hero-content">
          <h1>{title}</h1>
          <p>{intro}</p>
        </div>
      </div>
    </section>
  );
}
