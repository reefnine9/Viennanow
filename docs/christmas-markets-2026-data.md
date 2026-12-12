# ViennaNow — Vienna Christmas markets, 2026/27 (phase 1)

**Data file:** `public/data/vienna-christmas-markets-2026.json`

- Official city Market Authority (MA59) licensed markets: **15** (814 permitted stalls).
- Separate Advent/winter events listed in the city release: **7**.
- Total distinct records: **22**, all identified with stable IDs, Korean/German labels, venue addresses, operator links where supplied, source metadata, dates and weekly schedules where verified.
- Dates and times use **Europe/Vienna**, not UTC. This is **not a live-open feed**.
- The city permit notice and Vienna Tourism or organizer pages can disagree. Conflicts are preserved in `scheduleConflicts`; do not silently flatten them into one schedule.
- `location.lat/lon = null` and `verification: pending_exact_entrance_geocoding` means **DO NOT draw a pin yet**. Confirm coordinates, site footprint and entrance against reliable geospatial evidence first.
- `weekly` uses normal weekdays. Before implementing **open today / open now**, explicitly handle Austrian public holidays, exceptional hours, 24–26 December, New Year's Eve, crossing midnight, and market-specific overrides. Do not treat unknown dates as closed.
- English names are temporary German-name fallback labels; translate during bilingual UI work.
- No photographs are bundled. Obtain commercial-use rights/attribution before distributing images.

## Priority organizer cross-checks

1. **Stephansplatz:** city permit through 24 Dec versus Vienna Tourism through 26 Dec (additional holiday hours).
2. **Schönbrunn:** city permit notice through 24 Dec versus organizer/tourism event through **6 Jan 2027**; after Christmas hours differ.
3. **Karlsplatz:** city lists 11:00–21:00; tourism lists market 12:00–20:00, gastronomy to 21:00.
4. **Belvedere:** tourism weekend closing differs from city, and city wording about 24–31 Dec requires verification.
5. **Türkenschanzpark:** city lists until 22:00, tourism until 21:00.
6. **Am Hof:** city lists 22:00; tourism differentiates stall opening and food service closing.
7. For 5 additional events, dates/hours remain unknown: Almadvent, Remise, Böhmischer Prater, Hauptbahnhof and Enkplatz. Do not display unverified dates.

## Sources

- MA59 city announcement (29 October 2026): https://presse.wien.gv.at/presse/2026/10/29/wiener-weihnachtsmaerkte-2026-15-maerkte-mit-insgesamt-814-staenden
- Vienna Tourism: https://www.wien.info/de/aktuell/weihnachten/weihnachtsmaerkte-365008
- Schönbrunn organizer: https://www.weihnachtsmarkt-schoenbrunn.at/

## Future phases

Phase 2 may ingest the catalogue to produce the photo list, map with verified pins, and detail pages. Phase 3 adds the seasonal home banner. Phase 4 connects route plans and favorites. **Do not assume phase 1 makes any changes to the current app interface.**
