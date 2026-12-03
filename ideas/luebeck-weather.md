# Idea: the elves talk about the weather in Lübeck

Status: parked (2026-12-03). Not built yet.

## What it would be

An elf (umbrella or scarf as prop) talks about the real weather in Lübeck, once
per visit and again later, comparing today with yesterday and turning to the
visitor:

- „Heute ist es in Lübeck richtig schön – gestern hat's nur geregnet! ☔ Ich hoffe, bei dir war's besser!"
- „3 °C und Wind von der Ostsee – perfektes Kakaowetter! ☕"
- „Schnee in Lübeck! ❄️ Endlich passt das Wetter zur Karte!"
- A second elf answers, e.g. „Ich hol schon mal die Schneeschaufel! 🧹"

"Hope it was better where you are" stays generic: no geolocation (that would
mean a permission prompt and more privacy questions).

If the weather can't be fetched, the elves simply don't talk about it.

## Data source

[Open-Meteo](https://open-meteo.com): free, no API key, CORS allowed, so a
browser can call it directly (also from `file://`).

- One request gives current weather plus yesterday and today:
  `https://api.open-meteo.com/v1/forecast?latitude=53.87&longitude=10.69&current=temperature_2m,weather_code,wind_speed_10m,precipitation&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum,wind_speed_10m_max&past_days=1&forecast_days=1&timezone=Europe%2FBerlin`
- Only numbers and WMO weather codes come back. The elves pick their own
  sentences from those, so no outside text reaches the page (no XSS risk).
- Free for non-commercial use; attribution required (CC BY 4.0): a small line
  „Wetterdaten: Open-Meteo.com" on the card.

## Where to fetch it

1. **From the visitor's browser** – about 30 lines in the card. But every
   visitor's IP address goes to a third party without being asked (the same
   issue German courts raised with Google Fonts). Probably fine for a
   Christmas card, but a cost.
2. **Through our own server (preferred)** – a small `weather.php` on Strato
   fetches Lübeck's weather at most every 30 minutes, caches it in a file and
   returns only the numbers. The card asks only its own server: visitors stay
   private, Open-Meteo gets very few requests, it's faster.
   - The card's first server-side code; keep it to ~30 lines that only
     forward numbers.
   - Needs PHP on the Strato plan – check first with a harmless test file
     (uploading it needs André's OK).
   - Opened from `file://`, the card simply has no weather.

## If built

- A scene in `scenes.js` (weight/cooldown like `dayFact`), lines de/en in
  `team.js` shared lines, keyed by weather type (rain, snow, sun, wind, cold,
  fog) and by the today-vs-yesterday contrast.
- `weather.php` added to `FILES` in `scripts/deploy.sh`.
- Attribution line in the card's footer; docs in CLAUDE.md.
