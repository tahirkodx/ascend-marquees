# Ascend Marquees: website design demo

Clickable design pages for the new Ascend Marquees hire shop and booking website.

**Live demo:** see the GitHub Pages link in the repository's About section.

## What's here

- `demo/index.html`: overview page linking every design version
- `demo/V5-*.html`: Version 5, the current direction (homepage, marquee planner, hire shop, product page, checkout)
- `demo/V4-*.html`: Version 4, four homepage directions
- `demo/Shop.html`, `demo/Info.html`: Version 3
- `demo/Home.html`: Version 2
- `demo/Main.html`, `Marquees.html`, `Equipment.html`, `Product.html`, `Basket.html`: Version 1

The pages are static HTML, CSS and JavaScript, rendered with [Preact](https://preactjs.com/) (MIT licence, see `demo/assets/PREACT-LICENSE`). No build step is needed. To run locally:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/demo/.

## Notes

- This is a design demo, not the production website. No real bookings or payments are made.
- Equipment prices, delivery rates, reviews and some text are placeholders until Ascend supplies them.
- Photos © Ascend Marquees. Heater photo "Patio heater", Wikimedia Commons, CC BY 2.0.
