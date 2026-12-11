import content from './site-content.json';

export { content };

export const navigation = [
  { label: 'Home', path: '/', page: 'home' },
  { label: 'Computer Skills', path: '/computer-skills', page: 'skills' },
  { label: 'Agriculture', path: '/agriculture', page: 'agriculture' },
  { label: 'About Us', path: '/about', page: 'about' },
  { label: 'Contact Us', path: '/contact', page: 'contact' },
];

export const farmPath = (id) => '/agriculture/' + id;

export const routes = [
  ...navigation,
  ...content.farmingActivities.map((farm) => ({
    label: farm.name,
    path: farmPath(farm.id),
    page: 'farm',
    farm,
  })),
];

export const notFound = { label: 'Page not found', path: '/404', page: 'not-found' };

export function getRoute(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';
  return routes.find((route) => route.path === path) ?? notFound;
}

export const serviceGroups = [
  { label: 'Computer skills', items: content.computerSkills },
  { label: 'Agriculture', items: content.farmingActivities },
];

export const services = serviceGroups.flatMap((group) => group.items);

export function whatsappLink(message = 'Hello, I have a question for D+T Management Konsult.') {
  return 'https://wa.me/' + content.organization.whatsappNumber + '?text=' + encodeURIComponent(message);
}

export function inquiryLink(id) {
  return '/contact?service=' + encodeURIComponent(id);
}
