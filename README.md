# Yadvendra Sharma — portfolio

Next.js (App Router) + Tailwind CSS v4 + Motion. Dark, monochrome with a red accent.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

- Content lives in `src/data/` (`profile.ts`, `notes.ts`). Edit text there, not in components.
- The FLOW v2 diagram is `src/components/flow/` (canvas animation) with its simulation in `src/lib/flowEngine.ts`. All data in it is illustrative.
- Contact form posts to `/api/contact`. Copy `.env.example` to `.env.local` and set a Resend key to enable email delivery; without it the form opens the visitor's mail app.
- Notes are marked `draft: true` in `notes.ts`: drafts are hidden from the sitemap and set to `noindex`.
- Replace `public/Yadvendra_Sharma_Backend_Developer.pdf` with the final resume.
