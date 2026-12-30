# Ascend Marquees: website design demo

Clickable design pages for the new Ascend Marquees hire shop and booking website.

**Live demo:** see the GitHub Pages link in the repository's About section.

## What's here

- `demo/index.html`: start page linking every page
- `demo/V5-*.html`: the website (homepage, marquee planner, hire shop, product page, checkout, about, gallery, delivery, terms, contact)
- `demo/V5-Booking.html`, `V5-Pay.html`, `V5-Emails.html`: customer booking pages, reached from a secure link in the customer's email
- `demo/B2-*.html`: the admin panel (sign in, overview, bookings, calendar, deliveries, holds, products, stock, customers, enquiries, payments, documents, SEO, articles, reports, team)
- `demo/V4-*.html`, `Shop.html`, `Info.html`, `Home.html`, `Main.html` and others: earlier website rounds
- `demo/AD-*.html`: the earlier admin design, replaced by `B2-*`

The pages are static HTML, CSS and JavaScript, rendered with [Preact](https://preactjs.com/) (MIT licence, see `demo/assets/PREACT-LICENSE`). No build step is needed. To run locally:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/demo/.

## Notes

- This is a design demo, not the production website. No real bookings or payments are made.
- Equipment prices, delivery rates, reviews and some text are placeholders until Ascend supplies them.
- Photos © Ascend Marquees. Heater photo "Patio heater", Wikimedia Commons, CC BY 2.0.
