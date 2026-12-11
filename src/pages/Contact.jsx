import { useEffect, useState } from 'react';
import { FaWhatsapp } from 'react-icons/fa6';
import { LuCheck, LuChevronDown, LuClock, LuMail, LuMapPin, LuPhone } from 'react-icons/lu';
import { HeroBanner } from '../components/HeroBanner.jsx';
import { content, serviceGroups, services, whatsappLink } from '../routes.js';

const { organization, contact, pages } = content;

function ContactForm() {
  const [service, setService] = useState('');
  const [status, setStatus] = useState('idle');
  const hasEndpoint = Boolean(contact.formEndpoint);

  useEffect(() => {
    const incomingService = new URLSearchParams(window.location.search).get('service');
    if (services.some((item) => item.id === incomingService)) setService(incomingService);
  }, []);

  async function sendInquiry(event) {
    event.preventDefault();
    if (status === 'sending') return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = data.get('name').trim();
    const message = data.get('message').trim();
    const selection = services.find((item) => item.id === service);
    if (!name || !message || !selection) {
      setStatus('incomplete');
      return;
    }

    const subject = 'D+T inquiry about ' + selection.name;
    data.set('name', name);
    data.set('message', message);
    data.set('service', selection.name);
    data.set('_subject', subject);

    if (!hasEndpoint) {
      const body = [
        'Name: ' + name,
        'Email: ' + data.get('email'),
        'Service: ' + selection.name,
        '',
        message,
      ].join('\n');
      const draft = new URLSearchParams({ subject, body }).toString().replaceAll('+', '%20');
      window.location.href = 'mailto:' + organization.email + '?' + draft;
      setStatus('draft');
      return;
    }

    setStatus('sending');
    try {
      const response = await fetch(contact.formEndpoint, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error('Inquiry was not accepted');
      form.reset();
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  }

  return (
    <section className="contact-form-card" aria-labelledby="contact-form-heading" data-animate>
      <h2 id="contact-form-heading">Send an inquiry</h2>
      {!hasEndpoint && <p className="form-note" id="contact-form-note">This form opens a draft in your email app.</p>}
      <form
        action={contact.formEndpoint || 'mailto:' + organization.email}
        method="post"
        onSubmit={sendInquiry}
        aria-describedby={!hasEndpoint ? 'contact-form-note' : undefined}
      >
        <div className="field-pair">
          <div className="field">
            <label htmlFor="contact-name">Full name</label>
            <input id="contact-name" name="name" autoComplete="name" maxLength={100} required />
          </div>
          <div className="field">
            <label htmlFor="contact-email">Email address</label>
            <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} required />
          </div>
        </div>
        <div className="field">
          <label htmlFor="contact-service">Service</label>
          <div className="select-wrap">
            <select id="contact-service" name="service" value={service} onChange={(event) => setService(event.target.value)} required>
              <option value="">Choose a skill or farming activity</option>
              {serviceGroups.map((group) => (
                <optgroup key={group.label} label={group.label}>
                  {group.items.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </optgroup>
              ))}
            </select>
            <LuChevronDown aria-hidden="true" />
          </div>
        </div>
        <div className="field">
          <label htmlFor="contact-message">Message</label>
          <textarea id="contact-message" name="message" rows={5} maxLength={2000} required />
        </div>
        <button className="btn btn-primary form-button" type="submit" disabled={status === 'sending'}>
          <LuMail aria-hidden="true" />
          {status === 'sending' ? 'Sending…' : hasEndpoint ? 'Send inquiry' : 'Open in email app'}
        </button>
        <div role="status" className="form-feedback">
          {status === 'sent' && <p className="feedback-success"><LuCheck aria-hidden="true" /> Your inquiry was sent.</p>}
          {status === 'draft' && <p>Send the draft from your email app to deliver your inquiry.</p>}
        </div>
        <div role="alert" className="form-feedback">
          {status === 'error' && <p className="feedback-error">We couldn’t send your inquiry. Try again or contact us directly.</p>}
          {status === 'incomplete' && <p className="feedback-error">Enter your name and message, and choose a service.</p>}
        </div>
      </form>
    </section>
  );
}

function ContactDetails() {
  return (
    <aside className="contact-details" aria-labelledby="contact-details-heading" data-animate>
      <h2 id="contact-details-heading">Contact details</h2>
      <address className="contact-address">
        <div><LuMapPin aria-hidden="true" /><span><strong>{organization.offices[0].name}</strong>{organization.offices[0].address}</span></div>
        <div><LuPhone aria-hidden="true" /><span><strong>Phone</strong><a href={'tel:' + organization.phone}>{organization.phoneLabel}</a></span></div>
        <div><LuMail aria-hidden="true" /><span><strong>Email</strong><a href={'mailto:' + organization.email}>{organization.email}</a></span></div>
        <div><LuClock aria-hidden="true" /><span><strong>Office hours</strong>{organization.hours}</span></div>
      </address>
      <a className="btn btn-lime" href={whatsappLink()}><FaWhatsapp aria-hidden="true" /> Chat on WhatsApp</a>
    </aside>
  );
}

export function Contact() {
  return (
    <>
      <HeroBanner title={pages.contact.title} intro={pages.contact.intro} image={pages.contact.image} compact />
      <div className="container contact-grid">
        <ContactForm />
        <ContactDetails />
      </div>
    </>
  );
}
