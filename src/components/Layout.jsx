import { useRef, useState } from 'react';
import {
  LuChevronRight, LuMail, LuMapPin, LuMenu, LuPhone, LuX,
} from 'react-icons/lu';
import { content, navigation } from '../routes.js';

const { organization } = content;

function Brand() {
  return (
    <a className="brand" href="/" aria-label={organization.name + ' home'}>
      <img className="brand-logo" src={organization.logo.src} srcSet={organization.logo.srcSet} sizes="(max-width: 784px) 52px, 68px" alt="" width="256" height="256" />
      <span className="brand-text">{organization.name}</span>
    </a>
  );
}

function Header({ route }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);

  function handleEscape(event) {
    if (event.key === 'Escape' && menuOpen) {
      setMenuOpen(false);
      menuButton.current?.focus();
    }
  }

  return (
    <header className="site-header" onKeyDown={handleEscape}>
      <div className="utility">
        <div className="container utility-inner">
          <span><LuMapPin aria-hidden="true" /> {organization.location}</span>
          <div className="utility-links">
            <a href={'tel:' + organization.phone}><LuPhone aria-hidden="true" /> {organization.phoneLabel}</a>
            <a href={'mailto:' + organization.email}><LuMail aria-hidden="true" /> {organization.email}</a>
          </div>
        </div>
      </div>
      <div className="container nav-inner">
        <Brand />
        <button
          ref={menuButton}
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <LuX aria-hidden="true" /> : <LuMenu aria-hidden="true" />}
        </button>
        <nav id="main-navigation" className={'main-nav' + (menuOpen ? ' is-open' : '')} aria-label="Main navigation">
          {navigation.map((item) => {
            const active = route.path === item.path;
            const areaActive = item.page === 'agriculture' && route.page === 'farm';
            const className = [
              'nav-link',
              item.page === 'contact' ? 'nav-contact' : '',
              active || areaActive ? 'is-current' : '',
            ].filter(Boolean).join(' ');

            return (
              <a
                key={item.path}
                className={className}
                href={item.path}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Brand />
          <p>{organization.tagline} in {organization.location}.</p>
        </div>
        <nav aria-label="Footer navigation">
          <h2>Explore</h2>
          <ul>
            {navigation.slice(1).map((item) => (
              <li key={item.path}><a href={item.path}>{item.label}</a></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>Get in touch</h2>
          <address className="footer-address">
            <span><LuMapPin aria-hidden="true" /> {organization.offices[0].address}</span>
            <a href={'tel:' + organization.phone}><LuPhone aria-hidden="true" /> {organization.phoneLabel}</a>
            <a href={'mailto:' + organization.email}><LuMail aria-hidden="true" /> {organization.email}</a>
          </address>
        </div>
      </div>
      <div className="container footer-bottom">
        <small>© {organization.name}</small>
      </div>
    </footer>
  );
}

export function Layout({ route, children }) {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header route={route} />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <Footer />
    </>
  );
}

export function Breadcrumb({ current, parent }) {
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li><a href="/">Home</a></li>
        {parent && (
          <li><LuChevronRight aria-hidden="true" /><a href={parent.path}>{parent.label}</a></li>
        )}
        <li><LuChevronRight aria-hidden="true" /><span aria-current="page">{current}</span></li>
      </ol>
    </nav>
  );
}

export function PageIntro({ title, intro, image, parent, children }) {
  return (
    <div className={'page-intro' + (image ? ' has-image' : '')}>
      <div className="container">
        <Breadcrumb current={title} parent={parent} />
        <div className="page-intro-grid">
          <div className="page-intro-copy" data-animate>
            <h1>{title}</h1>
            <p>{intro}</p>
            {children}
          </div>
          {image && (
            <img className="page-intro-image" src={image.src} alt={image.alt} width="1344" height="750" fetchPriority="high" data-animate />
          )}
        </div>
      </div>
    </div>
  );
}
