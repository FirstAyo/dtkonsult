import { content } from './routes.js';

const { organization, pages, home } = content;

export function getMetadata(route) {
  const homePage = route.page === 'home';
  const notFound = route.page === 'not-found';
  const page = route.farm ?? pages[route.page];
  const title = homePage
    ? organization.name + ' | ' + home.title
    : route.label + ' | ' + organization.name;
  const description = homePage
    ? home.description
    : page?.description ?? 'Find computer skills and farming information at D+T Management Konsult.';
  const imagePath = page?.image?.src ?? page?.slides?.[0]?.image ?? home.slides[0].image;

  return {
    title,
    description,
    canonical: notFound ? null : new URL(route.path, organization.siteUrl).href,
    image: new URL(imagePath, organization.siteUrl).href,
    structuredData: homePage
      ? {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: organization.name,
          url: organization.siteUrl,
          email: organization.email,
          telephone: organization.phone,
          address: organization.offices[0].address,
        }
      : null,
  };
}
