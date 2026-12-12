export function ManagementCommittee({ committee }) {
  return (
    <>
      <section className="section section-compact committee-section" aria-labelledby="committee-heading">
        <div className="container">
          <div className="committee-heading" data-animate>
            <span className="committee-eyebrow">{committee.eyebrow}</span>
            <h2 id="committee-heading">{committee.title}</h2>
            <p>{committee.intro}</p>
          </div>
          {committee.members.some((member) => member.image.isPlaceholder) && <p className="committee-notice">{committee.placeholderNotice}</p>}
          <ul className="committee-grid" role="list">
            {committee.members.map((member) => (
              <li key={member.id} data-animate>
                <figure className="member-portrait-card">
                  <div className="member-photo-wrap">
                    <img src={member.image.src} alt={member.image.alt} width="640" height="800" loading="lazy" decoding="async" style={{ objectPosition: member.image.position }} />
                    {member.image.isPlaceholder && <span className="member-photo-label">{committee.placeholderLabel}</span>}
                  </div>
                  <figcaption>
                    <span className="member-role">{member.role}</span>
                    <h3>{member.name}</h3>
                    <p className="member-description">{member.description}</p>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section section-compact section-tinted" aria-labelledby="committee-profiles-heading">
        <div className="container">
          <div className="committee-heading" data-animate>
            <span className="committee-eyebrow">{committee.profilesEyebrow}</span>
            <h2 id="committee-profiles-heading">{committee.profilesTitle}</h2>
          </div>
          <ul className="committee-grid" role="list">
            {committee.members.map((member) => (
              <li key={member.id} data-animate>
                <article className="member-bio-card">
                  <h3>{member.name}</h3>
                  <p>{member.description}</p>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
