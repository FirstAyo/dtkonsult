import { FaWhatsapp } from 'react-icons/fa6';
import {
  LuChartNoAxesCombined, LuCodeXml, LuDatabase, LuFileSpreadsheet, LuGlobe,
  LuLaptop, LuMail, LuPalette, LuPanelsTopLeft, LuWrench, LuWifi,
} from 'react-icons/lu';
import { farmPath, inquiryLink, whatsappLink } from '../routes.js';

const skillIcons = {
  chart: LuChartNoAxesCombined,
  code: LuCodeXml,
  computer: LuLaptop,
  database: LuDatabase,
  design: LuPanelsTopLeft,
  graphics: LuPalette,
  hardware: LuWrench,
  network: LuWifi,
  office: LuFileSpreadsheet,
  web: LuGlobe,
};

export function InquiryActions({ service, isFarm = false }) {
  const subject = isFarm ? 'your ' + service.name + ' operation' : 'the ' + service.name + ' training';
  const message = 'Hello D+T Management Konsult, I would like to ask about ' + subject + '.';

  return (
    <div className="inquiry-actions" aria-label={'Contact options for ' + service.name} role="group">
      <a
        className="btn btn-whatsapp"
        href={whatsappLink(message)}
        aria-label={'WhatsApp about ' + service.name}
      >
        <FaWhatsapp aria-hidden="true" /> WhatsApp
      </a>
      <a
        className="btn btn-outline"
        href={inquiryLink(service.id)}
        aria-label={'Email inquiry about ' + service.name}
      >
        <LuMail aria-hidden="true" /> Email inquiry
      </a>
    </div>
  );
}

export function SkillCards({ skills }) {
  return (
    <ul className="card-grid" role="list">
      {skills.map((skill) => {
        const Icon = skillIcons[skill.icon] ?? LuLaptop;
        return (
          <li key={skill.id} data-animate>
            <article className="skill-card">
              <div className={'skill-icon skill-icon-' + skill.icon}><Icon aria-hidden="true" /></div>
              <h3>{skill.name}</h3>
              <p>{skill.summary}</p>
              <InquiryActions service={skill} />
            </article>
          </li>
        );
      })}
    </ul>
  );
}

export function FarmCards({ farms }) {
  return (
    <ul className="card-grid farm-grid" role="list">
      {farms.map((farm) => (
        <li key={farm.id} data-animate>
          <article className="farm-card">
            <img src={farm.image.src} alt={farm.image.alt} width="560" height="350" loading="lazy" decoding="async" />
            <div className="farm-card-body">
              <h3><a className="farm-card-link" href={farmPath(farm.id)}>{farm.name}</a></h3>
              <p>{farm.summary}</p>
              <InquiryActions service={farm} isFarm />
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
