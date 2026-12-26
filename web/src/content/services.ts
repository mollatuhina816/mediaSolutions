import type { ServiceSlug } from './serviceOptions'

export type Service = {
  slug: ServiceSlug
  name: string
  short: string
  headline: string
  intro: string
  included: { title: string; text: string }[]
  detail: { title: string; intro: string; items: { title: string; text: string }[] }
  faqs: { q: string; a: string }[]
  metaTitle: string
  metaDescription: string
}

export const SERVICES: Service[] = [
  {
    slug: 'web-development',
    name: 'Web Development',
    short: 'Fast websites and online stores that your own team can update.',
    headline: 'A website that earns its place on every phone',
    intro:
      'We design and build websites that open quickly, explain what you do and make it easy to call, message or buy.',
    included: [
      { title: 'Design made for your business', text: 'Drawn for phones first, then for tablets and computers. No bought templates.' },
      { title: 'An admin panel', text: 'Add pages, photos, products and articles yourself, without writing code.' },
      { title: 'Enquiry forms and WhatsApp', text: 'Every page gives visitors a clear way to reach you.' },
      { title: 'Search engine setup', text: 'Page titles, sitemap, speed and structure that Google can read.' },
      { title: 'Visitor tracking', text: 'See which pages and campaigns bring you enquiries.' },
      { title: 'Launch and handover', text: 'We put the site live, then show your team how to run it.' },
    ],
    detail: {
      title: 'What we build',
      intro: 'Most projects start as one of these, and grow from there.',
      items: [
        { title: 'Business websites', text: 'Services, projects, team and contact, in one clear place.' },
        { title: 'Online stores', text: 'Products, payments and order updates that customers can follow.' },
        { title: 'Landing pages', text: 'A single focused page for one campaign or one offer.' },
        { title: 'Web applications', text: 'Dashboards, booking systems and internal tools. We work mainly in React, Next.js, Python and PostgreSQL.' },
      ],
    },
    faqs: [
      { q: 'Can we update the website ourselves?', a: 'Yes. You get an admin panel for text, photos, articles and enquiries. We show your team how it works before we hand over.' },
      { q: 'Will it work well on phones?', a: 'Yes. We design the phone version first, because that is where most visitors arrive.' },
      { q: 'Can you improve a website we already have?', a: 'Often, yes. Send us the link and we will tell you whether to repair it or start again.' },
    ],
    metaTitle: 'Web Development in Kolkata',
    metaDescription: 'Fast, mobile-first websites and online stores with an admin panel your team can use. Designed and built in Kolkata.',
  },
  {
    slug: 'app-development',
    name: 'App Development',
    short: 'Android and iOS apps for your customers or your own staff.',
    headline: 'Apps that people keep using after the first day',
    intro:
      'From customer apps to tools for your own team, we design, build and publish for Android and iOS.',
    included: [
      { title: 'Screens before code', text: 'You try a clickable design and approve it before development begins.' },
      { title: 'One app, both platforms', text: 'A shared codebase for Android and iOS, so you do not pay for two builds.' },
      { title: 'Sign-in and roles', text: 'Managers and staff each see what they need, and nothing else.' },
      { title: 'Notifications', text: 'Reminders and updates that reach people at the right moment.' },
      { title: 'Connections', text: 'UPI and card payments, WhatsApp, maps and the systems you already use.' },
      { title: 'Store publishing', text: 'We prepare the listings and submit to Google Play and the App Store.' },
    ],
    detail: {
      title: 'Apps we make',
      intro: 'Some face your customers. Others quietly run the work behind the counter.',
      items: [
        { title: 'Calling and follow-up apps', text: 'Dialling, call notes and reminders for teams that work through long lists of leads.' },
        { title: 'Staff apps', text: 'Attendance, shifts, leave and daily work reports.' },
        { title: 'Customer apps', text: 'Ordering, booking and accounts for the people you serve.' },
        { title: 'First versions', text: 'A small, working app that tests an idea before you invest in all of it.' },
      ],
    },
    faqs: [
      { q: 'Do we pay separately for Android and iPhone?', a: 'Usually not. We build one app with React Native or Flutter that runs on both.' },
      { q: 'Will you publish it for us?', a: 'Yes. We test it, prepare the store pages and submit it. Google and Apple charge their own developer fees, which you pay to them.' },
      { q: 'Who looks after the app after launch?', a: 'We can. Phones and app stores change every year, so we recommend a small maintenance plan.' },
    ],
    metaTitle: 'Android and iOS App Development in Kolkata',
    metaDescription: 'Android and iOS apps for customers and staff: design, development and store publishing by one team in Kolkata.',
  },
  {
    slug: 'meta-ads',
    name: 'Meta Ads',
    short: 'Facebook and Instagram campaigns you can follow rupee by rupee.',
    headline: 'Facebook and Instagram ads with nothing hidden',
    intro:
      'We plan the campaign, make the ads and watch the numbers. You own the ad account and see exactly where the money goes.',
    included: [
      { title: 'A campaign plan', text: 'Your audience, area, offer and budget, agreed before anything is spent.' },
      { title: 'Ad design and video', text: 'Images, reels and copy made by our own designers and editors.' },
      { title: 'Audience setup', text: 'People likely to need you, and people who already know you.' },
      { title: 'Lead tracking', text: 'Forms, calls and messages tied back to the ad that brought them.' },
      { title: 'Regular testing', text: 'We compare versions, stop what is weak and put more behind what works.' },
      { title: 'Plain reports', text: 'What you spent, what came in and what we will change next.' },
    ],
    detail: {
      title: 'How a campaign runs',
      intro: 'Good results come from steady testing, so we work in short rounds.',
      items: [
        { title: 'Choose one goal', text: 'Calls, WhatsApp messages, form enquiries or sales. One campaign, one aim.' },
        { title: 'Make several ads', text: 'Different openings and pictures, so the audience picks the winner.' },
        { title: 'Read the first results', text: 'We look at cost for each enquiry, and at whether those enquiries are any good.' },
        { title: 'Adjust and repeat', text: 'Budget moves to the ads that bring real customers.' },
      ],
    },
    faqs: [
      { q: 'Who pays Facebook and Instagram?', a: 'You do, directly from your own ad account. Our fee is separate, so you always know what went on ads.' },
      { q: 'How much should we spend?', a: 'It depends on your area and what you sell. We suggest a starting budget after we understand both, and you decide.' },
      { q: 'Can you promise a number of leads?', a: 'No, and be careful with anyone who does. We can promise honest tracking and steady improvement.' },
    ],
    metaTitle: 'Meta Ads: Facebook and Instagram Campaigns',
    metaDescription: 'Facebook and Instagram ad campaigns planned, designed and managed in Kolkata, with clear tracking in your own ad account.',
  },
  {
    slug: 'video-editing',
    name: 'Video Editing',
    short: 'Reels, YouTube videos and brand films, cut to keep people watching.',
    headline: 'Your footage, cut so people stay to the end',
    intro:
      'Send clips from your phone or camera, or film with us. We cut, caption, colour and mix them for wherever they will be watched.',
    included: [
      { title: 'Editing and pacing', text: 'We find the strong moments and remove the rest.' },
      { title: 'Captions', text: 'Easy to read with the sound off, which is how many people watch.' },
      { title: 'Colour and sound', text: 'Natural skin tones, clear voices and balanced music.' },
      { title: 'Motion graphics', text: 'Titles, logos and callouts in your brand style.' },
      { title: 'Every size you need', text: 'Vertical for Reels and Shorts, wide for YouTube and your website.' },
      { title: 'Room for changes', text: 'You review a draft and tell us what to adjust before the final files.' },
    ],
    detail: {
      title: 'Formats we edit',
      intro: 'Each one has its own rhythm, so we cut for the place it will be seen.',
      items: [
        { title: 'Reels and Shorts', text: 'Vertical, captioned and quick to the point.' },
        { title: 'YouTube videos', text: 'Longer edits with chapters, graphics and clean sound.' },
        { title: 'Company films', text: 'Who you are, told by the people who do the work.' },
        { title: 'Testimonials and interviews', text: 'Honest answers, trimmed so they still sound like the speaker.' },
      ],
    },
    faqs: [
      { q: 'Can we send clips from a phone?', a: 'Yes. Record in good light, keep the phone steady and send the original files, not copies from WhatsApp.' },
      { q: 'How do we send large files?', a: 'We share a folder where you can upload them.' },
      { q: 'Can you film it too?', a: 'Yes, at our studio in Kolkata.' },
    ],
    metaTitle: 'Video Editing for Reels, YouTube and Brands',
    metaDescription: 'Video editing in Kolkata for reels, YouTube, company films and testimonials: captions, colour, sound and every format you need.',
  },
  {
    slug: 'studio',
    name: 'Studio Services',
    short: 'A photo and video studio in Rajdanga, Kolkata, with a crew to help.',
    headline: 'Walk in with an idea, leave with it filmed',
    intro:
      'Our studio is in Rajdanga, Kolkata. Bring your script, your product or just your questions, and our crew handles the rest.',
    included: [
      { title: '4K cameras', text: 'Set up and operated by our crew.' },
      { title: 'Studio lighting', text: 'Soft, even light for faces and products.' },
      { title: 'Wireless microphones', text: 'Clear voices, even when you move.' },
      { title: 'Teleprompter', text: 'Read your script while looking at the lens.' },
      { title: 'Backdrops', text: 'Clean backgrounds that suit your brand.' },
      { title: 'Editing in-house', text: 'Your footage goes straight to our editors, if you want it to.' },
    ],
    detail: {
      title: 'What people film here',
      intro: 'One visit can cover several videos, so plan more than one.',
      items: [
        { title: 'Doctors and clinics', text: 'Short, clear answers to the questions patients ask most.' },
        { title: 'Teachers and coaches', text: 'Lessons, course videos and introductions.' },
        { title: 'Food and products', text: 'Close-up photos and video for menus, stores and ads.' },
        { title: 'Founders and brands', text: 'Interviews, podcasts and a batch of reels in one session.' },
      ],
    },
    faqs: [
      { q: 'Where is the studio?', a: 'BB 71, Shantipally, Naskarhat, Rajdanga, Kolkata 700107.' },
      { q: 'What if we need to change the date?', a: 'Tell us at least 24 hours before and we will move it at no charge.' },
      { q: 'We have never been on camera. Is that a problem?', a: 'Not at all. We guide you through it, and there is a teleprompter for your script.' },
    ],
    metaTitle: 'Photo and Video Studio in Rajdanga, Kolkata',
    metaDescription: 'Book a 4K photo and video studio in Rajdanga, Kolkata, with crew, lighting, microphones, teleprompter and in-house editing.',
  },
]

export const findService = (slug: string) => SERVICES.find((s) => s.slug === slug)

export const PROCESS = [
  { title: 'Discover', text: 'We talk about your business, your customers and what success would look like. You get a clear plan and a price.' },
  { title: 'Design', text: 'You see screens, scripts or ad ideas early, and change them while changes are still easy.' },
  { title: 'Build', text: 'We develop, film and edit, and share working versions along the way.' },
  { title: 'Grow', text: 'After launch we watch what works, fix what does not and keep improving.' },
]
