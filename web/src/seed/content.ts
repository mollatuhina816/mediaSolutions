export const SCREENS = [
  { file: 'telecaller-screen-1-dashboard.jpg', alt: 'Telecaller App home screen with call totals, a lead overview chart and a Start Dialer button', caption: 'The day at a glance: calls made, leads waiting and follow-ups due.' },
  { file: 'telecaller-screen-2-dialer.jpg', alt: 'Automatic Dialer screen counting down to the next call, with Pause, Skip and Stop buttons', caption: 'The dialer moves to the next student by itself.' },
  { file: 'telecaller-screen-3-attendance.jpg', alt: 'Attendance and Shifts screen showing today’s shift and a monthly summary', caption: 'Shifts, attendance and leave in the same app.' },
  { file: 'telecaller-screen-4-mywork.jpg', alt: 'My Work screen where staff record a project, time spent and progress', caption: 'A daily work report that takes a minute to fill in.' },
]

export const CASE_STUDY = {
  title: 'Telecaller App',
  slug: 'telecaller-app',
  service: 'app-development' as const,
  featured: true,
  client: 'Innovation Education',
  summary: 'A phone app that lets education counsellors call through long student lists, note each result and never lose a follow-up.',
  features: [
    { title: 'Automatic dialer', text: 'Counts down and dials the next student. Counsellors can pause or skip at any time.' },
    { title: 'Lead overview', text: 'Pending, interested, call back and admission done, shown in one chart.' },
    { title: 'Follow-ups', text: 'Overdue calls are marked, so nobody waits for a promised call.' },
    { title: 'Attendance and shifts', text: 'Start and end a shift, ask for a change and see the month’s record.' },
    { title: 'Daily work report', text: 'Staff log the project, the time spent and what comes next.' },
  ],
  body: `## The job

Innovation Education's counsellors speak to students from lists that run into the thousands. They needed to move through a list quickly, record what each student said and call back when they promised to.

## What we made

We put the whole working day in one app. The home screen shows calls made, leads waiting and follow-ups that are due. One tap starts the dialer, which counts down and calls the next student.

The same app also handles attendance, shifts, leave and daily work reports, so staff do not switch between tools or fill in a separate sheet at the end of the day.`,
}

export const ARTICLES = [
  {
    title: 'The first three seconds decide who watches your reel',
    slug: 'first-three-seconds-of-a-reel',
    category: 'Video',
    excerpt: 'Three editing habits that give any business reel a better chance of being watched to the end.',
    publishedAt: '2026-11-28T06:30:00.000Z',
    body: `People scroll quickly. If the start of a reel does not give them a reason to stay, the rest is never seen. These three habits help with almost any business video.

## Start with the point

Skip the logo intro. Open with a question your customer asks, a finished result or a useful tip. The logo can wait until the end.

## Keep the picture moving

Change something every few seconds: a caption, a close-up, a new angle. Many people watch with the sound off, so make captions large and easy to read.

## Look like yourself every time

Use the same colours, similar light and the same framing in each reel. After a few videos, people recognise you before they read your name.

If you film on your phone, face a window and keep the camera steady. Those two changes improve a video more than any filter.`,
  },
  {
    title: 'Why a slow website loses enquiries',
    slug: 'why-a-slow-website-loses-enquiries',
    category: 'Websites',
    excerpt: 'Visitors leave before a slow page opens. Here is what usually causes the delay, and what to do about it.',
    publishedAt: '2026-11-20T06:30:00.000Z',
    body: `Most visitors arrive on a phone, often on a mobile connection. If the page takes too long, they go back and choose the next result.

## Keep pages light

Large photos are the most common cause. Resize them, use a modern format such as WebP and load the ones further down only when they are needed. Remove plugins you no longer use.

## Make contact easy

Speed only helps if the next step is clear. Put your phone number, a WhatsApp link and a short form where people can see them, not only on the contact page.

## Check it yourself

Open your website on an ordinary phone, using mobile data, and count. Then run it through Google's free PageSpeed Insights tool, which lists what to fix first.`,
  },
  {
    title: 'A monthly social media plan you can keep up with',
    slug: 'monthly-social-media-plan',
    category: 'Social media',
    excerpt: 'Four kinds of post and one filming day are enough to stay active all month.',
    publishedAt: '2026-10-15T06:30:00.000Z',
    body: `Festival greetings alone rarely bring customers. A simple mix of posts does more, and is easier to keep up.

## Use four kinds of post

- Short reels that help or explain something, to reach new people
- Tips that people save or send to a friend
- Real work and real customers, with their permission
- A clear offer, with one way to reply

Start with more of the first two. People need a reason to follow before they are ready to buy.

## Film once, post all month

Choose one day, write down the questions customers ask most and record the answers one after another. A single session can cover several weeks.

## Look back before you plan ahead

At the end of the month, see which posts brought messages, not only likes. Make more of those.`,
  },
]
