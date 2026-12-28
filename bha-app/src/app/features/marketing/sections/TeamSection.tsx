import { useState } from "react";
import { team } from "../data/marketing";
import type { TeamMember } from "../types/marketing";

function Portrait({ member }: { member: TeamMember }) {
  const [ready, setReady] = useState(false);

  return (
    <div className="team-portrait">
      {ready && <span className="portrait-letter" style={{ backgroundImage: `url(${member.initialImage})` }} />}
      {!ready && <img className="team-initial" src={member.initialImage} alt="" loading="lazy" />}
      <img
        className="team-photo"
        src={member.portrait}
        alt=""
        loading="lazy"
        onLoad={({ currentTarget }) => setReady(currentTarget.naturalWidth > 1)}
        onError={() => setReady(false)}
        style={{ ...member.framing, visibility: ready ? "visible" : "hidden" }}
      />
    </div>
  );
}

export function TeamSection() {
  return (
    <section
      id="team"
      data-nav-section="about"
      tabIndex={-1}
      className="team-section section-space"
      aria-labelledby="team-title"
    >
      <div className="container-shell">
        <h2 id="team-title" className="display-heading">
          The people behind BHA<span>.</span>
        </h2>
        <ul className="team-grid" role="list">
          {team.map((member) => (
            <li key={member.name} className="team-member">
              <Portrait member={member} />
              <div className="team-caption">
                <h3>{member.name}</h3>
                <p>{member.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
