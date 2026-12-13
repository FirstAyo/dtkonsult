import { LuLaptop, LuMapPin, LuSprout } from 'react-icons/lu';
import { FarmCards, InquiryActions, SkillCards } from '../components/Cards.jsx';
import { PageIntro } from '../components/Layout.jsx';
import { HeroCarousel } from '../components/HeroCarousel.jsx';
import { HeroBanner } from '../components/HeroBanner.jsx';
import { ManagementCommittee } from '../components/ManagementCommittee.jsx';
import { content } from '../routes.js';

export function Skills() {
  const { title, slides, slideDurationMs } = content.pages.skills;
  return (
    <>
      <HeroCarousel slides={slides} slideDurationMs={slideDurationMs} heading={title} label="Computer skills training" />
      <section id="skills-catalogue" className="section section-compact" aria-labelledby="skills">
        <div className="container">
          <div className="section-heading" data-animate><h2 id="skills">Browse Our Computer Skills</h2></div>
          <SkillCards skills={content.computerSkills} />
        </div>
      </section>
    </>
  );
}

export function Agriculture() {
  const { title, slides, slideDurationMs } = content.pages.agriculture;
  return (
    <>
      <HeroCarousel slides={slides} slideDurationMs={slideDurationMs} heading={title} label="Farming activities in Delta State" />
      <section className="section section-compact" aria-labelledby="farming-activities">
        <div className="container">
          <div className="section-heading" data-animate><h2 id="farming-activities">Farming activities</h2></div>
          <FarmCards farms={content.farmingActivities} />
        </div>
      </section>
    </>
  );
}

export function FarmDetail({ farm }) {
  return (
    <>
      <PageIntro
        title={farm.name}
        intro={farm.summary}
        image={farm.image}
        parent={{ label: 'Agriculture', path: '/agriculture' }}
      >
        <InquiryActions service={farm} isFarm />
      </PageIntro>
      <section className="section section-compact">
        <div className="container detail-grid">
          <article className="detail-copy" data-animate>
            <h2>About the operation</h2>
            <p>{farm.detail}</p>
            <a className="text-link" href="/agriculture">Browse all farming activities</a>
          </article>
          <aside className="detail-aside" data-animate>
            <h2>What you can ask us</h2>
            <ul>{farm.inquiryTopics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
          </aside>
        </div>
      </section>
    </>
  );
}

export function About() {
  const { title, intro, image, story, training, farming } = content.pages.about;
  return (
    <>
      <HeroBanner title={title} intro={intro} image={image} />
      <section className="section section-compact" aria-labelledby="story-heading">
        <div className="container">
          <div className="section-heading" data-animate><h2 id="story-heading">{story.title}</h2></div>
          <div className="about-story" data-animate>
            {story.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
      </section>
      <section className="section section-compact" aria-labelledby="work-heading">
        <div className="container">
          <div className="section-heading" data-animate><h2 id="work-heading">What we do</h2></div>
          <div className="about-grid">
            <article className="about-card" data-animate>
              <div className="skill-icon"><LuLaptop aria-hidden="true" /></div>
              <h3>Computer training</h3>
              <p>{training}</p>
              <a className="text-link" href="/computer-skills">Explore computer skills</a>
            </article>
            <article className="about-card" data-animate>
              <div className="skill-icon"><LuSprout aria-hidden="true" /></div>
              <h3>Agriculture</h3>
              <p>{farming}</p>
              <a className="text-link" href="/agriculture">Explore our farming activities</a>
            </article>
          </div>
        </div>
      </section>
      <ManagementCommittee committee={content.pages.about.committee} />
      <section className="section section-compact" aria-labelledby="locations">
        <div className="container">
          <div className="section-heading" data-animate><h2 id="locations">Our locations</h2></div>
          <ul className="card-grid office-grid" role="list">
            {content.organization.offices.map((office) => (
              <li className="about-card" key={office.name} data-animate>
                <LuMapPin aria-hidden="true" />
                <h3>{office.name}</h3>
                <address>{office.address}</address>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

export function NotFound() {
  return (
    <div className="container not-found">
      <h1>Page not found</h1>
      <p>Explore our computer skills and farming activities from the homepage.</p>
      <a className="btn btn-primary" href="/">Back to home</a>
    </div>
  );
}
