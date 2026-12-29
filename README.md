# islandpickleball.org

Static multi-page site for Island Pickleball. No build step — open any page locally to preview.

> **The public site is offline for upgrades (since December 24, 2026).** `main` holds only a holding page.
> This branch, `claude/project-thread-it1u9f`, holds the full site. Until David asks for the site
> back, target pull requests here, not at `main`. To relaunch, delete this note and merge this
> branch into `main`.

## Site structure

| Page | Purpose |
|---|---|
| `index.html` | Home — coaching first: lessons, gift certificates, recommended paddles |
| `coaching.html` | Lessons — sessions and booking |
| `gifts.html` | Gift certificates (sold through Gift Up) |
| `paddles.html` | Recommended Selkirk paddles and Demo Days |
| `partners.html` | Media kit page for brand partners |
| `courts.html` | Court building, by referral (footer only) |
| `academy.html` | Youth Academy (ages 10+) — pricing, wristband ladder, registration |
| `tournaments.html` | Island events calendar |
| `escapes.html` | Hosted getaways — interest list |
| `about.html` | David Kane, credentials, community |
| `contact.html` | Contact routes, QR code |

Shared files: `base.css` + `style.css` (styling), `app.js` (mobile menu + form behavior), `favicon.svg`, `images/`.
The logo lives in `images/logo/`: `logo.svg` (header), `logo-on-dark.svg` (footer) and `apple-touch-icon.png` (phone home screen).

## Editing

- **Content:** edit the HTML files directly — each section is commented.
- **Photos:** drop files into `images/` and reference as `./images/filename.jpg`. Every photo sits in a `<figure>` with a `<figcaption>` for the caption.
- **Phone number:** search-and-replace `605-0634` across all HTML files if it changes.

## Forms (Formspree)

All forms submit to [Formspree](https://formspree.io) — a form backend for static sites.
Submissions arrive in your inbox; no server needed. Until a form is connected, it shows a
friendly "not connected yet" message with your phone number — nothing ever fails silently.

### One-time setup

1. Create a free Formspree account and one form (free plan: 50 submissions/month across the whole site).
2. Copy the form's ID (the part after `/f/` in its endpoint, e.g. `xabcdwqk`) into `FORMSPREE_ID` in `app.js`.
3. Every form on the site now posts to that one form. Each email's subject line says which page it came from (see `FORM_SUBJECTS` in `app.js`).
4. Submit a test on the booking form and check your inbox.

### Academy payments (optional)

After a successful registration, the page shows a payment step. To enable direct payment:

1. In Stripe (Dashboard → Payment Links), create two links: $179 Standard Entry and $269 Academy Pro Tier.
2. Paste them into `PAYMENT_LINKS` in `app.js`.

Leave them blank and the page instead shows "we'll email you a secure payment link within 24 hours."

### Spam protection

Every form includes a hidden honeypot field (`_gotcha`) — bots that fill it are silently dropped by Formspree.

### Booking service upgrade path

The coaching form sends a request that you confirm by text — matching how the business runs today.
If you later want self-service scheduling, embed Calendly or Square Appointments on `coaching.html`;
both work fine alongside this setup.

## Hosting via GitHub Pages

Served from `main` via GitHub Pages with custom domain `islandpickleball.org`
(CNAME file in the repo root — do not delete). Merging a PR to `main` auto-deploys,
usually within a couple of minutes.

## Gift certificates (Gift Up)

Gift certificates are sold through [Gift Up](https://giftup.com). The checkout is embedded in the `#buy` section of `gifts.html` (look for the `GIFT UP CHECKOUT` comment), and every "Buy" button scrolls to it. Items and prices are managed in the Gift Up dashboard, not in the HTML.

Hosted checkout link (for texts, emails and social posts): https://checkout.yourgift.cards/821340a0-b3c3-4be4-b82e-b322c8f881d3

Payments only work once Stripe is connected in Gift Up → Settings → Payment methods.

The holiday banner on `index.html` and `coaching.html` is the `<aside class="promo-banner">` near the top of each page. Delete it after Dec 31.

## Placeholders still to fill

Anything David still needs to supply is outlined with a dashed orange border (`class="placeholder"`) and marked with an HTML comment starting `PLACEHOLDER:`. Search for `PLACEHOLDER` to find them all:

- `paddles.html` — David's personal Selkirk code or referral link (search for `SELKIRK CODE`)
- `partners.html` — social follower counts and monthly website visitors

Prices marked `PRICES: proposed` in `coaching.html` and `gifts.html` should be confirmed.


## Selkirk

David is a Selkirk Advocate. While that lasts:

- Show only Selkirk paddles, pickleball clothing, hats, bags and shoes. No links or codes for competing brands.
- Keep the disclosure next to any Selkirk recommendation.
- Write the name in plain text. Don't use the Selkirk logo unless Selkirk has agreed to it.
- The `-portrait` photos are crops that leave out other brands' paddles. Use those, not the originals.
- Prices in `paddles.html` are Selkirk's list prices from December 2026. Recheck them now and then.

## Payments setup (Venmo + optional Stripe)

All payment settings live at the top of `app.js` under **PAYMENT SETTINGS**:

- `VENMO_HANDLE` — the Venmo username (no @). Every Venmo button and QR code on the site uses it; QR codes are drawn in the browser, so there are no images to regenerate.
- `LESSON_RATES` — prices for the 1, 2, 3 and 4-player and weekly clinic buttons on `pay.html`. The same prices are typed into the lesson cards and the clinic sections on `index.html` and `coaching.html`, so change them together. `null` opens Venmo without an amount.
- `ACADEMY_PAYMENTS_OPEN` — keep `false` while Academy dates are TBA. Set to `true` to show the Venmo button and QR for the family's track after they register. Preview any time at `academy.html?payment-preview=pro`.
- `STRIPE_LINKS` — Stripe Payment Link per lesson; each set link shows a "Card or Apple Pay" button on that lesson. Blank links keep it hidden.
