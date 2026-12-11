# Ameer Muaviya

![Ameer Muaviya, Full Stack Software Engineer](app/opengraph-image.jpg)

Full stack engineer who builds web platforms end to end: the product, its integrations and the servers it runs on.

**[ameermuaviya.me](https://ameermuaviya.me)** · [CV (PDF)](https://ameermuaviya.me/ameer-muaviya-cv.pdf) · [LinkedIn](https://www.linkedin.com/in/ameermuaviya/) · [hello@ameermuaviya.me](mailto:hello@ameermuaviya.me)

Open to remote work, available full-time. Based in Lahore, Pakistan.

---

## About this site

This repository is my portfolio. It's one page, built to be fast and to answer the person using it.

- **The hero is me.** My line portrait fills the first screen, lit by the cursor, with eyes that follow it and my name behind it.
- **Projects are drawings, not screenshots.** Each one shows what the product does and reacts to the visitor. On the e-signature project you can sign, change the wording and watch the seal break.
- **The About portrait is written in words.** It redraws itself from the skills and facts beside it as you read.
- **One source of facts.** Every line of copy comes from [`content/cv.ts`](content/cv.ts), so the page, search results, structured data and [`llms.txt`](https://ameermuaviya.me/llms.txt) never disagree.
- **Black and white only,** with League Gothic for headings and Hanken Grotesk for text.

### Quality

- Lighthouse on mobile, production build: Performance 96, Accessibility 100, Best Practices 100, SEO 100
- Works fully by keyboard, with a visible focus ring
- `prefers-reduced-motion` turns off drift, smoothing, magnetism and the cursor ring
- Phones get their own layout, with no sideways scroll at 360px

### Built with

Next.js (App Router), React Server Components, TypeScript and CSS Modules. No UI kit, no animation library and no 3D engine: the drawings are plain canvas and the icons are inline SVG ([Lucide](https://lucide.dev), [Simple Icons](https://simpleicons.org)). The contact form sends through [Resend](https://resend.com).

## Run it locally

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

The contact form needs three settings in `.env.local` (see [`.env.example`](.env.example)):

| Setting | What it is |
| --- | --- |
| `RESEND_API_KEY` | A Resend API key |
| `CONTACT_TO` | Where messages are delivered |
| `CONTACT_FROM` | The sender address, on a domain verified in Resend |

Other commands: `npm run build`, `npm start`, `npm run typecheck`.

---

The portrait, the copy and the drawings are mine. Please don't reuse them as your own portfolio.
