# Website development plan

Status: approved. On 22 December 2026 the owner asked for the whole website before the hosting test, so it is built in `web/` and tested on a local computer. The hosting test, live services and launch are still to do.

Build the public website, backend and admin panel as one TypeScript application, using Next.js 16 with Payload CMS 3. Data lives in PostgreSQL, files in Cloudflare R2 and video in Bunny Stream.

| Area | Choice | Why |
|---|---|---|
| Language | TypeScript | One language for the website, backend and admin panel |
| Frontend | Next.js 16 (React), Tailwind CSS | Fast pages, strong SEO, mature animation support |
| Backend | Payload CMS 3 (stable, not the 4.0 beta), inside the same Next.js app | Full content system with nothing separate to host |
| API | Payload Local API for server pages; REST or GraphQL only where needed | No network call between the website and its content |
| Database | PostgreSQL: Amplify's built-in database first, Amazon RDS if it does not work well with Payload | Reliable and well suited to related content |
| Admin panel | Payload admin | Upload, edit, delete and organise content |
| Images and files | Cloudflare R2 with Payload's S3 storage adapter | S3-compatible, with no download bandwidth fees |
| Video | Bunny Stream (alternative: Mux) | Adaptive streaming and thumbnails at modest cost |
| Animation | GSAP, Motion, Lenis | Scroll effects, interface transitions, smooth scrolling |
| Hosting | The new AWS Amplify (relaunched 30 November 2026), deployed from GitHub, in Mumbai | One host for the whole app, close to visitors in India |
| Fallback hosting | Amazon Lightsail with Node.js, PM2 and Nginx | Same app on an ordinary server, if the week 1 test fails |
| Email and spam protection | Resend, Cloudflare Turnstile | Enquiry alerts without spam |

Do not use Docker or container services anywhere, including local development. Use Next.js 16.4.5 or later within version 16, which Payload 3 requires, and leave Next.js's Cache Components option off, because Payload does not fully guarantee it. Keep Payload, Next.js and Node.js patched.

## Sitemap

| Page | Address | Content |
|---|---|---|
| Home | / | Overview, work previews, calls to action |
| Services | /services | Index of all five |
| Service pages | /services/web-development, /app-development, /meta-ads, /video-editing, /studio | One page each |
| Portfolio | /portfolio and /portfolio/project-name | Filterable grid and case studies |
| Gallery | /gallery | Photo and video albums |
| Blog | /blog and /blog/article-name | Articles and categories |
| About Us | /about | Story, values, team |
| Contact Us | /contact | Form, phone, email, WhatsApp, map |
| Legal | /privacy and /terms | Needed for enquiry forms and ad tracking |

## Design and homepage

Aim for generous space, large type, a neutral palette with one accent colour, and motion that guides the eye. Design mobile screens first.

| Order | Section | Animation |
|---|---|---|
| 1 | Hero: one headline, one line, two buttons | Staggered text reveal and a light background effect |
| 2 | Five service cards | Fade and rise on scroll, subtle hover tilt |
| 3 | Featured web and app projects, from the backend | Pinned horizontal scroll on desktop, swipe on mobile |
| 4 | Video and studio showreel | Muted preview that expands on scroll |
| 5 | Process: discover, design, build, grow | A line that draws as you scroll |
| 6 | Client logos and testimonials, from the backend | Slow marquee |
| 7 | Latest articles | Simple reveal |
| 8 | Enquiry call to action | Magnetic button |

Hide any section that has no real content yet, such as testimonials at launch.

### Keeping it light

- Target Largest Contentful Paint under 2.5 s, Interaction to Next Paint under 200 ms and Cumulative Layout Shift under 0.1.
- Use GSAP with ScrollTrigger for scroll sequences, Motion for menus and page elements, and Lenis for smooth scrolling.
- Add Three.js only if the hero truly needs 3D, and load it after the page appears.
- Animate position and opacity rather than layout, and respect the reduced-motion setting.
- Load video only when it is near the screen, with a poster image first.

## Service pages

Each page shares one template: hero, what's included, process, related projects from the backend, frequently asked questions and an enquiry form with the service preselected.

| Service | Page-specific content |
|---|---|
| Web Development | Site types, technologies, live project links |
| App Development | Android and iOS work, screen mockups, store links |
| Meta Ads | Campaign approach, creative samples, results you are permitted to publish |
| Video Editing | Showreel, before and after comparisons, formats |
| Studio Services | Facilities, equipment, photos, booking enquiry |

## Backend and content management

Fixed wording such as headings and service descriptions can live in the code. All projects, samples, images and videos come from the backend.

| Collection | Main fields |
|---|---|
| Projects | Title, slug, service, summary, case study, cover, media, client, link, featured, order, status |
| Media | File, alt text, caption, type, dimensions |
| Videos | Title, streaming ID, poster, duration, service |
| Gallery albums | Title, photos, videos, category, order |
| Posts | Title, slug, body, cover, category, author, publish date, SEO fields |
| Team members | Name, role, photo, bio, order |
| Testimonials and client logos | Name, quote, logo, project |
| Enquiries | Name, email, phone, service, message, status, source, date |
| Page media and settings | Hero video, service banners, contact details, social links |
| Users | Name, email, role |

### Content access

- Server pages read content through Payload's Local API. It skips access checks by default, so every public query sets `overrideAccess: false`. Drafts and enquiries must never reach the public site.
- Keep GraphQL off, and open REST routes only where a feature needs them.
- Publishing, unpublishing or deleting content refreshes the affected pages, using Payload hooks with Next.js page revalidation.

### Admin panel

- Roles: Payload access rules give an Admin full control, an Editor content access and a Sales user enquiries only.
- Publishing: drafts, live preview of the Next.js pages, featured toggles and ordering.
- Media: bulk upload, required alt text, automatic image sizes and a warning before deleting files in use, which needs a small custom check.
- Video: uploads go directly to the video service, which needs a small custom integration.
- Security: strong passwords of at least 12 characters (Payload's default is 3), Payload's built-in login attempt limits, and two-step verification through a vetted plugin or a small custom addition.

### Admin accounts

- First admin: Payload's `onInit` hook creates one Admin from the `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables, only when no users exist. It never changes or resets an existing account, and it copes with two server instances starting at once.
- If no users exist and either variable is missing, the release stops with a clear message. Otherwise Payload would let any visitor register as the first user.
- Passwords are never written in the code, committed to GitHub or logged. `ADMIN_PASSWORD` is stored as an Amplify secret. After the first sign-in, change the password in the admin panel and delete the secret.
- Everyone can change their own password in the admin panel. "Forgot password" sends a single-use link by email through Resend, valid for one hour, and gives the same reply whether or not the address has an account.
- Only Admins can create, edit or delete other users, or change anyone's role. The server enforces this for the API as well as the screens. The last remaining Admin cannot be deleted or demoted.

## Media storage

The database stores only file details and links. Images and documents go to R2 and are served through a CDN as WebP or AVIF in several sizes. Videos go to Bunny Stream, which creates streaming versions for different connection speeds. Large uploads should go straight from the browser to storage, because serverless hosts limit request size (6 MB on Amplify). Keep original studio footage in separate archive storage, not on the website.

## Hosting

- Region: Asia Pacific (Mumbai), assuming most visitors are in India. The new Amplify is not offered in Hyderabad.
- Plan: Amplify Pro. The free plan has no database backups and pauses an unused database after 7 days.
- Deployment: pushing to GitHub deploys the site. Payload's committed migrations run before each new version goes live.
- Local development: PostgreSQL installed directly on the computer.

### Hosting test (week 1)

The full website is already built, so the test uses it. Do not move the domain until every row passes.

| Check | Passes when |
|---|---|
| Admin login | Sign-in, sign-out and lockout work on the live address, and the session survives a redeploy |
| Admin accounts | The first admin is created once on an empty database, a redeploy changes nothing, a reset email arrives and works, an Editor cannot manage users or roles through the screens or the API, and no password appears in build or server logs |
| Database connection | Payload stays connected for over 2 hours, through at least one renewal of Amplify's one-hour database password, and recovers after the database sleeps |
| Migrations | A first and a second schema change deploy from GitHub without manual steps, and a failed migration stops the release |
| Large uploads | A 25 MB image reaches R2 and gets all its sizes; a 1 GB video reaches Bunny Stream |
| Page refresh | An edit appears on the live page within a minute of publishing, and a draft does not |
| Versions | Amplify's Node.js 24 is at least 24.22.3, which Payload requires |
| Usage | A normal editing day, scaled to a month, fits the plan's database allowance |

If only the database checks fail, repeat them with Amazon RDS. If the test still fails, use the fallback: the same app on Amazon Lightsail in Mumbai with Node.js, PM2 and Nginx, without Docker. You will be told, and asked, before any switch.

## Timeline

10 weeks, plus about 2 weeks of buffer.

| Week | Work |
|---|---|
| 1 | Hosting test and decision |
| 2 | Page designs, mobile first; real content requested from the team |
| 3 to 4 | Collections, roles, media, video uploads and previews |
| 5 to 6 | Homepage and its animation |
| 7 | Service pages, portfolio and gallery |
| 8 | Blog, about, contact, legal pages and enquiry alerts |
| 9 | Content entry, SEO, speed and accessibility |
| 10 | Security checks, training and launch |
| 11 to 12 | Buffer |

## Running costs

US dollars per month before tax, checked 22 December 2026.

| Item | Expected cost |
|---|---|
| AWS Amplify Pro, including the built-in database | $20 |
| Cloudflare R2 | $0 up to 10 GB, then $0.015 per GB, rising to $0.0185 in 2027 |
| Bunny Stream | From $1, depending on video stored and watched |
| Resend | $0 up to 3,000 emails a month and 100 a day |
| Cloudflare Turnstile, Payload CMS | $0 |
| **Expected total** | **About $21 to $30** |
| Only if RDS is needed | Roughly $12 to $24 more, plus storage. The Mumbai price is to be confirmed |
| Only if Lightsail is needed | $24 for a 4 GB server plus $15 or more for a database, in place of Amplify |

Resend's free allowance covers both enquiry alerts and password emails.

Set an AWS Budgets alert before the first deployment, by email at 50%, 80% and 100% of $40 a month. Leave Amplify's paid overages off at first. That prevents surprise charges, but the site's database pauses if the allowance runs out, so review usage weekly in the first month.
