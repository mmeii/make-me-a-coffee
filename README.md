# Make me a coffee

One button that picks your morning drink.

**Try it:** https://coffee.iammei.com

## Features

- Pour animation, steam that drifts from your cursor, and café sounds
- Sky and greeting that follow the time of day
- Optional weather matching (opt-in, location rounded to about 10 km)
- On-device AI barista using Chrome's Prompt API, where available
- Installable and works offline

## Run it

Plain HTML, CSS and JavaScript with no build step.

```bash
python3 -m http.server 8000
```

Add drinks in `drinks.js`, and list any new files in `sw.js` so they work offline.

## License

[MIT](LICENSE)
