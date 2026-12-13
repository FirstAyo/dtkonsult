export function ManagementCommittee({ committee }) {
  return (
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
  );
}
