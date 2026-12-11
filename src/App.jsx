import { useEffect } from 'react';
import { Layout } from './components/Layout.jsx';
import { getMetadata } from './metadata.js';
import { Contact } from './pages/Contact.jsx';
import { About, Agriculture, FarmDetail, NotFound, Skills } from './pages/ContentPages.jsx';
import { Home } from './pages/Home.jsx';

const pages = {
  home: Home,
  skills: Skills,
  agriculture: Agriculture,
  farm: FarmDetail,
  about: About,
  contact: Contact,
  'not-found': NotFound,
};

export function App({ route }) {
  const Page = pages[route.page];

  useEffect(() => {
    document.title = getMetadata(route).title;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.13 });

    document.querySelectorAll('[data-animate]').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [route]);

  return <Layout route={route}><Page farm={route.farm} /></Layout>;
}
