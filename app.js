import { drawCup } from './cup.js';
import { DRINKS } from './drinks.js';

const BREW_MS = 900;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const cup = document.querySelector('#cup');
const name = document.querySelector('#name');
const line = document.querySelector('#line');
const button = document.querySelector('#make');

let last;

// Any drink except the one just served.
function pick() {
  const others = DRINKS.filter((drink) => drink !== last);
  last = others[Math.floor(Math.random() * others.length)];
  return last;
}

function serve(drink) {
  cup.classList.remove('brewing');
  cup.innerHTML = drawCup(drink);
  name.textContent = drink.name;
  line.textContent = drink.line;
  button.textContent = 'Make me another';
  button.removeAttribute('aria-disabled');
}

button.addEventListener('click', () => {
  if (button.getAttribute('aria-disabled')) return;
  const drink = pick();
  if (calm.matches) return serve(drink);

  // aria-disabled rather than disabled, so keyboard focus stays on the button.
  button.setAttribute('aria-disabled', 'true');
  button.textContent = 'Brewing…';
  cup.classList.add('brewing');
  setTimeout(serve, BREW_MS, drink);
});

cup.innerHTML = drawCup({ cup: 'mug', layers: [] });
