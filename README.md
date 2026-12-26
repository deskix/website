# Deskix Website

Static site for [deskix.dev](https://deskix.dev).

Total control over Linux fleets, at your fingertips. Powered by NixOS.

## Development

```sh
npm install
npm run dev
```

Check and build for production:

```sh
npm run check
npm run build
```

Output is written to `build/` (including `CNAME` and `.nojekyll` from `static/`) and deployed to GitHub Pages via `.github/workflows/pages.yml`.

## Waitlist form

Paste a Formspree endpoint URL into `WAITLIST_ENDPOINT` in `src/lib/config.ts` to enable direct inline submissions. While empty, the form falls back to a pre-filled `mailto:hello@deskix.dev` draft and copyable summary.

## Links

- Main repo: https://github.com/deskix/deskix
- Website: https://deskix.dev
- Contact: hello@deskix.dev
