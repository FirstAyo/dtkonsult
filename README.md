# D+T Management Konsult

A Vite and React website for computer skills training and farming operations in Delta State. Production builds contain ten static pages, a 404 page, page-specific metadata, and a sitemap.

## Run locally

Use Node.js 22.12 or newer.

    npm ci
    npm run dev

The download includes a built **dist/** folder. To regenerate it and try the production version, run:

    npm run build
    npm run preview

## Edit the website copy

Open **src/site-content.json**. It contains the business details, slide text, all ten computer skills, all five farming activities, homepage selections, and testimonials.

- Edit the titles, summaries, and detail copy directly. Keep the existing IDs if you want existing links to keep working.
- Choose three skill IDs in **home.featuredSkillIds** and three farming IDs in **home.featuredFarmIds**. The lists control the homepage card order.
- Put replacement photos in **public/images/** and update the corresponding **image** or **image.src** value in the JSON. The source photos are illustrative placeholders. Update the alt text with each replacement image.
- Add approved quotes and names under **home.testimonials** and set **isPlaceholder** to false. Sample quotes are identified on the homepage.
- Check **organization.siteUrl**, **organization.whatsappNumber**, office details, phone, and public email before launch. The initial WhatsApp number uses the phone publicly listed by D+T. Confirm it accepts WhatsApp messages.

## Update the management committee

Edit `pages.about.committee.members` in `src/site-content.json`. Each member's `name`, `role`, and `description` supply the portrait card and the text-only profile card.

To replace a generated portrait, change `image.src` to your approved image URL or a path under `/images/`. Update `image.alt` to describe the approved photograph and set `image.isPlaceholder` to `false`. Set `image.position` (for example, `center 30%`) to adjust the crop. The placeholder notice disappears when all portraits have been replaced. Use a portrait of at least 640 by 800 pixels for best results.

Header and footer logo paths are in `organization.logo`. Browser icons are `public/favicon.ico`, `public/icon-192.png`, and `public/apple-touch-icon.png`, referenced in `index.html`.

## Enable form delivery

The Contact Us page selects the relevant service when visitors arrive from a card. With an empty endpoint, the form builds a draft in the visitor's email app.

To send inquiries directly from the site, create a form with Formspree, set its notification recipient to the admin inbox, and paste the form's HTTPS URL into **contact.formEndpoint** in the JSON. The form posts the visitor's email, selected service, and message. Confirm receipt in the admin inbox after deployment.

See the [Formspree’s JavaScript and React documentation](https://help.formspree.io/articles/working-with-react/building-a-form-with-javascript/).

## Deploy to Vercel

Import this project into Vercel. The included configuration uses Vite, runs **npm run build**, and serves **dist**. Each route has its own pre-rendered HTML file and extensionless URL. Connect the final domain and update **organization.siteUrl** if it differs from the original D+T domain.

Preview builds marked by Vercel's **VERCEL_ENV=preview** get a noindex directive. Production metadata and sitemap URLs use the value of **organization.siteUrl**.
