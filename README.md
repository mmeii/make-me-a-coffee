# Make me a coffee

One button that picks your morning drink. A tiny experiment from [iammei.com](https://iammei.com).

**Try it:** https://mmeii.github.io/make-me-a-coffee/

## What's in it

- A pour animation, and café sounds made with Web Audio (there is a mute button)
- Steam on a canvas that drifts away from your cursor or finger
- A sky and greeting that follow the time of day (preview with `?hour=7`)
- Optional weather matching with [Open-Meteo](https://open-meteo.com/): the visitor opts in, and only a location rounded to about 10 km is sent
- A layout that puts the cup beside the words on wide screens
- Sharing through the Web Share API, or copying where that is missing. The link opens on your drink
- An on-device barista using Chrome's Prompt API, shown only where it works
- Installable, and works offline

## Run it

Plain HTML, CSS and JavaScript, with nothing to install or build. It does need a local server:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Change the menu

Edit `drinks.js`. Each drink has a name, a line, a cup and its layers.
Add any new file to the list in `sw.js`, so it works offline.

## Deployment

GitHub Pages serves the root of `main`, so a push is a deploy.

## License

[MIT](LICENSE)
