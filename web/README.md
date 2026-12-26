# Aspiring Media Solutions website

One Next.js 16 app with Payload CMS 3: the public website and its admin panel. The plan is in `../WEBSITE_PLAN.md`.

## Work locally

Needs Node.js 24.22.3 or later and a PostgreSQL 17 database.

1. Copy `.env.example` to `.env` and fill in `DATABASE_URL`, `PAYLOAD_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
2. Run `npm ci`, `npm run migrate`, `npm run seed`, then `npm run dev`. The admin panel is at `/admin`.

`npm run seed` adds the first content (contact details, the Telecaller App project, one album, three articles).
It never overwrites anything, so it is safe to run again. It also brings back an entry of its own that was deleted.

After changing a collection: `npm run migrate:create <name>`, read the new file, commit it.
Checks: `npm run lint`, `npm run typecheck`, and `npm run build` followed by `npm test`.

## Where things are

| Change | Place |
| --- | --- |
| Service samples, projects, articles, albums, team, testimonials, logos, images, videos | Admin panel |
| Phone, address, social links, "Powered by" partner name and logo, showreel, service banners, studio photos, tracking IDs | Admin panel, Site settings |
| "Get Free Quote" form addresses | `src/content/quoteForm.ts` |
| Service page text and FAQs | `src/content/services.ts` |
| Pages | `src/app/(frontend)` |
| Shared page parts, animation, forms | `src/site` |
| Collections and access rules | `src/collections`, `src/access` |

## Import projects from a CSV

In the admin panel, open **Projects**. **Download template** gives a file to fill in, and **Import CSV** uploads it
(up to 200 rows at a time). The same import runs from this folder, with no limit on rows:

    npm run import:projects projects.csv

The file needs the columns `title`, `description`, `url` and `service`, all filled in. The description becomes the summary
(240 characters at most), the address starts with `https://`, and the service is one of the five on the website.
In Excel, save as "CSV UTF-8". Each row becomes a draft with its own review link. Rows whose title and service already
exist are skipped and never changed, so the file can be corrected and run again. Rows that fail are listed at the end.

The command adds projects to the database named by `DATABASE_URL` in `.env`.
The button adds them to the site it is on. Add a cover to each draft before publishing it.

## Service samples

**Service samples** in the admin panel holds what takes turns in each service section: the top of the homepage, the
homepage cards, the Services page and the service pages. Add a picture, or a silent MP4 (H.264) of up to 30 seconds and
30 MB, and choose its service. Drag rows to change the order; untick **Show on the website** to hide one. Upright
recordings appear in a phone, Meta Ads are always shown whole, and a service without samples shows its drawing.

Longer films with sound belong in **Videos**. One with a service also joins that section, as its cover picture.

`npm run seed:samples` adds the first samples, only to services that have none.

## Preview videos and the preview window

Website and app projects have a **Preview video** field: an MP4 (H.264) of 2 seconds, up to 10 MB. It plays silently over
the cover. Each project has its own; remove it with the X and upload another to replace it, then publish. The files are
listed under **Preview videos**, where one that a project still uses cannot be deleted.

A website or app project with a **Live link** opens in a browser-style window on this site. Projects without a link open
their case study. Some websites do not allow others to show them (`X-Frame-Options` or `frame-ancestors`). The server
checks this when the window opens and shows a message with a link instead. To allow it on a website you run, let it send
`Content-Security-Policy: frame-ancestors 'self' https://<this site>`.

## Client reviews

Each project has a private link, `/review/<token>`, shown on its page in the admin panel under **Client review link**,
with Copy, Regenerate and Disable. Reviews arrive in **Testimonials** as Pending. Set the status to Approved to publish one.
Every approved review is on the **Reviews** page (`/reviews`). Tick **Show on homepage** to feature one on the homepage too.
The link works for drafts too, and shows only the project's title and cover. The Projects list has a **Review link**
column and an **Export review links (CSV)** button.
Approving needs an Admin or Editor. Tokens are kept in the `review-links` collection, which the API refuses to everyone.

Photos become 400 x 400 WebP files. With R2 set up, the browser uploads the original straight to R2 under
`review-uploads/`, and the server deletes it after the review is sent.

Sections with nothing to show (team, testimonials, logos, showreel, gallery link) stay hidden until content is added.

Search engines are told to stay away until `SERVER_URL` holds the real address.

## Put the site on Amplify

Run these in the `web` folder. Region: Mumbai (`ap-south-1`).

1. Install the latest AWS CLI v2, sign in, and choose the region for this window:

       aws login
       $env:AWS_REGION = "ap-south-1"

2. Create the app and its database. This does not deploy yet:

       aws amplifygen3 create --name aspiring-media-site

3. Store each value from the table below as a secret. The value is typed when asked, never in the command:

       aws amplifygen3 var set ADMIN_PASSWORD --secret --env production

4. Connect GitHub:

       aws amplifygen3 app edit --app aspiring-media-site --git <repository-url> --git-branch hosting-test

5. In the Amplify console, open Settings, Build settings, Source configuration, and set **Root directory** to `web`.
6. Push to `hosting-test`. Each push runs the migrations, builds the site and releases it.

| Variable | Needed for |
| --- | --- |
| `PAYLOAD_SECRET` | Everything. A random value of 24 characters or more |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | The first Admin. Only used while there are no users. 12 characters or more |
| `RESEND_API_KEY`, `EMAIL_FROM` | Password reset emails. The sender's domain must be verified in Resend |
| `R2_ACCOUNT_ID`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_PUBLIC_URL` | Images, preview videos and service samples |
| `BUNNY_LIBRARY_ID`, `BUNNY_API_KEY`, `BUNNY_CDN_HOST` | Videos. In Bunny, set the webhook to `<site>/api/videos/webhook` |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | The spam check on enquiry forms. Set both together |
| `SERVER_URL` | Only once a custom domain is in use |
| `QUOTE_FORM` | `demo` on a test site, so "Get Free Quote" opens the demo form. Leave out on the live site |

R2 also needs a CORS rule on the bucket: allow `PUT` from the site's address, with the headers
`content-type` and `if-none-match`.

Also add a lifecycle rule in R2 that deletes objects starting with `review-uploads/` after 1 day. It clears original
photos from people who chose one but never finished the review form.

Do not set `DATABASE_URL` on Amplify. The app signs in to Amplify's database by itself.

## Hosting checks

All must pass before the domain is moved to the new site.

| Check | How | Pass |
| --- | --- | --- |
| Admin login | Open `/admin`, sign in, sign out, sign in again | Works |
| First Admin | Look at Users, then deploy again | Still one Admin, password not in any log |
| Password reset | "Forgot password" with your address | Email arrives, link opens this site, old password stops working |
| Database for 2+ hours | Reload `/api/hosting-status` every 10 minutes while signed in as Admin | Never an error; `connection_opened` changes |
| Database wake-up | Leave the site alone for 15 minutes, then open `/admin` | Loads; note the seconds |
| Migrations | Add a field, `npm run migrate:create`, push | Field appears, old entries intact |
| Failed migration | Push a migration with a wrong table name | Deployment stops, live site unchanged |
| Large image | Upload a 25 MB photo in Media | Saved in R2 with both smaller sizes |
| Large video | Upload a 1 GB file in Videos | Reaches 100% and plays in Bunny |
| Client review | Open a project's review link on a phone, send a review with a 6 to 10 MB photo and one with a HEIC photo, then approve it | Pending first, then shown on the homepage and project page; nothing left under `review-uploads/` in R2 |
| Page refresh | Publish, edit, unpublish and delete an article | Public page follows within a minute; drafts never show |
| Private tables | `aws amplifygen3 db lint --env production` | No table is open to `anon` |
| Node version | `node` in `/api/hosting-status` | 24.22.3 or later |
| Usage | Amplify usage page after the tests | Within the plan |

If a check fails and cannot be fixed, the fallback is Amazon Lightsail, only after you agree.
