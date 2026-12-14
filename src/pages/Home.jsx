import { LuQuote } from 'react-icons/lu';
import { FarmCards, SkillCards } from '../components/Cards.jsx';
import { HeroCarousel } from '../components/HeroCarousel.jsx';
import { content } from '../routes.js';

const { home, computerSkills, farmingActivities } = content;
const featuredSkills = home.featuredSkillIds.map((id) => computerSkills.find((skill) => skill.id === id));
const featuredFarms = home.featuredFarmIds.map((id) => farmingActivities.find((farm) => farm.id === id));
const testimonials = home.showTestimonials ? home.testimonials.filter((testimonial) => !testimonial.isPlaceholder) : [];

export function Home() {
  return (
    <>
      <HeroCarousel slides={home.slides} slideDurationMs={home.slideDurationMs} label="Computer skills and agriculture" />
      <section className="section" aria-labelledby="home-skills">
        <div className="container">
          <div className="section-heading" data-animate>
            <div><h2 id="home-skills">Computer skills</h2><p>{home.skillsIntro}</p></div>
            <a className="btn btn-outline section-link" href="/computer-skills">View all skills</a>
          </div>
          <SkillCards skills={featuredSkills} />
        </div>
      </section>
      <section className="section section-tinted" aria-labelledby="home-farming">
        <div className="container">
          <div className="section-heading" data-animate>
            <div><h2 id="home-farming">Agriculture</h2><p>{home.farmingIntro}</p></div>
            <a className="btn btn-outline section-link" href="/agriculture">View all farming activities</a>
          </div>
          <FarmCards farms={featuredFarms} />
        </div>
      </section>
      {testimonials.length > 0 && <section className="section" aria-labelledby="home-testimonials">
        <div className="container">
          <div className="section-heading" data-animate><h2 id="home-testimonials">{home.testimonialHeading}</h2></div>
          <ul className="quote-grid" role="list">
            {testimonials.map((testimonial) => (
              <li key={testimonial.quote} data-animate>
                <figure className="quote-card">
                  <LuQuote className="quote-icon" aria-hidden="true" />
                  <blockquote><p>{testimonial.quote}</p></blockquote>
                  <figcaption>
                    <strong>{testimonial.name}</strong>
                    {testimonial.context && <span>{testimonial.context}</span>}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>}
    </>
  );
}
