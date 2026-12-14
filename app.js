import { askBarista, baristaStatus } from './barista.js';
import { drawCup, steamFrom, timing } from './cup.js';
import { DRINKS, slug } from './drinks.js';
import { skyFor } from './sky.js';
import { playDrink } from './sounds.js';
import { createSteam } from './steam.js';
import { suits, summary, weatherHere } from './weather.js';

const THEME = { dawn: '#ffc3a8', day: '#bfe0f0', afternoon: '#ffcf77', evening: '#232650' };
const $ = (selector) => document.querySelector(selector);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const cup = $('#cup');
const name = $('#name');
const line = $('#line');
const button = $('#make');
const share = $('#share');
const mute = $('#mute');
const barista = $('#barista');
const mood = $('#mood');
const note = $('#note');
const weather = $('#weather');
const steam = createSteam($('#steam'));

let last;
let outside; // the weather, once the visitor has shared it
let busy = false;
let muted = read('muted') === 'yes';
let audio;

// Storage can be blocked, and that shouldn't break the button.
function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

// Any drink that suits the weather, except the one just served.
function pick() {
  const others = DRINKS.filter((drink) => drink !== last);
  const fitting = outside ? others.filter((drink) => suits(drink, outside.celsius)) : others;
  const choices = fitting.length ? fitting : others;
  return choices[Math.floor(Math.random() * choices.length)];
}

async function checkWeather() {
  weather.textContent = 'Looking outside…';
  try {
    outside = await weatherHere();
    weather.textContent = summary(outside);
    write('weather', 'yes');
  } catch (error) {
    console.warn(error);
    outside = undefined;
    weather.textContent = error.code === 1 ? 'Location is blocked' : 'No weather just now. Retry?';
  }
}

// Browsers only allow sound after a click, so this is made on the first one.
function wakeAudio() {
  if (muted) return;
  audio ??= new AudioContext();
  audio.resume();
}

function setBusy(value) {
  busy = value;
  // aria-disabled rather than disabled, so keyboard focus stays on the button.
  for (const control of document.querySelectorAll('#make, #barista button')) control.setAttribute('aria-disabled', value);
}

function serve(drink, words = drink.line, label = 'Make me another') {
  last = drink;
  setBusy(true);
  const clock = timing(drink);
  steam.from(null);
  cup.innerHTML = drawCup(drink, { pour: !calm.matches });
  name.textContent = 'Pouring…';
  line.textContent = '';
  share.hidden = true;
  if (!muted && audio) playDrink(audio, calm.matches ? { poured: 0, total: 0, ice: null, scoop: null } : clock);

  setTimeout(
    () => {
      name.textContent = drink.name;
      line.textContent = words;
      button.textContent = label;
      share.hidden = false;
      if (!calm.matches) steam.from(toCanvas(steamFrom(drink)));
      setBusy(false);
    },
    calm.matches ? 0 : clock.total * 1000,
  );
}

// The steam canvas is taller than the cup, to give the wisps room to rise.
function toCanvas(spot) {
  if (spot === null) return null;
  const drawing = $('#cup svg').getBoundingClientRect();
  const canvas = $('#steam').getBoundingClientRect();
  return { top: (drawing.top - canvas.top + spot.top * drawing.height) / canvas.height, shift: (spot.shift * drawing.width) / canvas.width };
}

// Once you order your own, a reload shouldn't bring back the shared cup.
function forgetShared() {
  const address = new URL(location.href);
  if (!address.searchParams.has('drink')) return;
  address.searchParams.delete('drink');
  history.replaceState(null, '', address);
}

button.addEventListener('click', () => {
  if (busy) return;
  wakeAudio();
  note.textContent = '';
  forgetShared();
  serve(pick());
});

barista.addEventListener('submit', async (event) => {
  event.preventDefault();
  const words = mood.value.trim();
  if (busy || !words) return;
  wakeAudio();
  forgetShared();
  setBusy(true);
  note.textContent = 'The barista is thinking…';
  try {
    const context = outside ? `${words} (Weather outside: ${summary(outside)}.)` : words;
    const answer = await askBarista(context, (done) => (note.textContent = `Getting the barista ready: ${Math.round(done * 100)}%`));
    note.textContent = '';
    $('#download').hidden = true;
    serve(answer.drink, answer.line);
  } catch (error) {
    console.warn(error);
    note.textContent = 'The barista stepped out, so this one is pot luck.';
    serve(pick());
  }
});

share.addEventListener('click', async () => {
  const text = `Today I'm having: ${last.name}.`;
  // The link carries only the drink, never anything typed to the barista.
  const url = `${location.origin}${location.pathname}?drink=${slug(last)}`;
  try {
    if (navigator.share) await navigator.share({ text, url });
    else {
      await navigator.clipboard.writeText(`${text} ${url}`);
      note.textContent = 'Copied. Paste it to a friend.';
    }
  } catch (error) {
    // Closing the share sheet is not a failure.
    if (error.name !== 'AbortError') note.textContent = 'Sharing did not work here.';
  }
});

function showMute() {
  mute.textContent = muted ? 'Sound off' : 'Sound on';
  mute.setAttribute('aria-pressed', !muted);
}

// Closing the context cuts off anything still playing or waiting to play.
function stopSound() {
  audio?.close();
  audio = undefined;
}

mute.addEventListener('click', () => {
  muted = !muted;
  write('muted', muted ? 'yes' : 'no');
  if (muted) stopSound();
  else wakeAudio();
  showMute();
});

addEventListener('storage', (event) => {
  if (event.key !== 'muted') return;
  muted = event.newValue === 'yes';
  if (muted) stopSound();
  showMute();
});

addEventListener('visibilitychange', () => document.hidden && stopSound());

// Add ?hour=7 to the address to preview another time of day.
function showSky() {
  const asked = new URLSearchParams(location.search).get('hour');
  const { sky, greeting } = skyFor(asked === null ? new Date().getHours() : Number(asked));
  document.documentElement.dataset.sky = sky;
  $('h1').textContent = greeting;
  $('meta[name="theme-color"]').content = THEME[sky];
}

weather.addEventListener('click', checkWeather);

showMute();
showSky();

// Returning visitors who already said yes get the weather without asking again.
if (read('weather') === 'yes') {
  navigator.permissions?.query({ name: 'geolocation' }).then((permission) => permission.state === 'granted' && checkWeather());
}
addEventListener('visibilitychange', () => document.hidden || showSky());
// A shared link opens on that cup. It stays silent until someone presses a button.
const asked = new URLSearchParams(location.search).get('drink');
const shared = DRINKS.find((drink) => slug(drink) === asked);
if (shared) serve(shared, `Shared with you. ${shared.line}`, 'Make me a coffee');
else cup.innerHTML = drawCup({ cup: 'mug', layers: [] });

baristaStatus().then((status) => {
  if (status === 'unavailable') return;
  barista.hidden = false;
  $('#download').hidden = status === 'available';
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
