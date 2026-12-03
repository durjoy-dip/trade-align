# TradeAlign

TradeAlign is a static prototype for documentation officers at Bangladesh garment exporters who reconcile commercial invoices with packing lists. In fictional shipment EC-026, the invoice bills 600 navy tees and the packing list accounts for 588. Reviewers can trace the 12-piece difference to its source rows, identify who can verify the count and review the issuer’s correction.

## Explore the sample shipment

1. **Documents** — Inspect the two-page invoice and packing list, then choose **Explore sample shipment** to compare the original versions.
2. **Compare** — Review style and quantity, invoice arithmetic, packing-list consistency, and agreement on cartons and weights. For the navy tees, follow invoice row I3 and packing rows P3–P4 across both packing pages. Open **T31 / R31 style match** to inspect the buyer’s cross-reference. **Confirm match** applies it and reveals the quantity mismatch. On mobile, the document tabs remember each source’s scroll position.
3. **Resolve** — Choose **Review findings**. The sample reviews the invoice first. Inspect the change from USD 13,300 to USD 13,200, confirm the revision and select **Rerun sample checks**. Then review either the corrected packing list or the unreadable replacement. If carton 60 is illegible, the quantity finding stays open. Choose **Review legible replacement** to continue.

Use browser Back to revisit a view or check. **Restart sample** restores the original document pair.

### Predefined outcomes

These results assume the reviewer confirmed the T31/R31 match. A pending or rejected match keeps the style-and-quantity check in manual review.

| Invoice / packing list | Conflicts | Manual review | Agree | Result |
| --- | ---: | ---: | ---: | --- |
| v1 / v1 | 2 | 0 | 2 | Quantity and invoice total differ |
| v2 / v1 | 1 | 0 | 3 | Invoice total corrected. Quantity remains open |
| v2 / v2 | 0 | 0 | 4 | Both findings resolved. Shipment total is 2,172 pieces |
| v2 / v2-U | 0 | 2 | 2 | Unreadable packing rows prevent quantity and internal consistency checks |

## Static prototype scope

All documents, source values and issuer responses are fictional. Extraction, matching, calculations, revisions and reruns use predefined results. Review choices live in browser memory and reset on reload. The prototype has no file uploads, parsing, OCR, validation engine, AI inference, external API integration, backend or database.

## Run locally

Use Node.js 22.12 or newer and npm. Install the locked dependencies and start the development server.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Build and preview the static site from `dist/` with Vite.

```sh
npm run build
npm run preview
```

## Tests

```sh
npx playwright install chromium
npm test
```

The browser suite runs against the production build and covers document navigation, review outcomes, keyboard accessibility and mobile layouts. To use an installed copy of Google Chrome, run `PLAYWRIGHT_CHANNEL=chrome npm test`.

## Project context

Team Odyssey built TradeAlign for Round 1 of the Aethermind 2026 National Innovation Challenge, in the Industry & Enterprise Automation category under *Slow Paperwork in Offices and Factories*. For SDG target 8.2, the team proposes measuring correctly reviewed document pairs per staff-hour alongside missed discrepancies. Productivity gains have yet to be measured.

## Acknowledgments

- OpenAI Codex assisted with interface design, code, transcription of the fictional shipment data, SVG artwork, tests, screenshot review and documentation. The hero illustration carries an AI-generated label.
- The interface uses React, React DOM, Lucide icons and Inter Variable by the Inter Project Authors, distributed through Fontsource. [Third-party notices](public/third-party-notices.txt)
- Development and verification used TypeScript, Vite, npm, Playwright, Google Chrome and axe-core. RTK, Poppler and the Sites skill supported local development.
- Interface references were [Draftable](https://www.draftable.com/compare), [Rossum](https://rossum.ai/) and [Linear](https://linear.app/).

## License

TradeAlign’s project code is available under the [MIT license](LICENSE).
