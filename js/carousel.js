import { characters } from './characters-data.js';

const carousel = document.querySelector('.character-carousel');
const stage = carousel.querySelector('.character-stage');
const template = carousel.querySelector('#character-slide');
const count = carousel.querySelector('#character-count');
const status = carousel.querySelector('#character-status');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const timing = { duration: 450, easing: 'cubic-bezier(.22,.7,.25,1)' };
const center = 'translate3d(0, 0, 0) rotateY(0)';
let current = template.content.firstElementChild.cloneNode(true);
let spare = current.cloneNode(true);
let index = 0;
let animations = [];

function fillSlide(slide, character) {
  slide.querySelector('.meta').textContent =
    `${character.element} · ${character.path}`;
  slide.querySelector('h2').textContent = character.name;
  slide.querySelector('.character-bio').textContent = character.story;
  const image = slide.querySelector('img');
  image.src = '/images/characters/' + character.image;
  image.alt = character.name;
}

function announceCharacter() {
  count.textContent = `${index + 1} / ${characters.length}`;
  status.textContent = `${characters[index].name}. ${count.textContent}`;
}

function distantPosition(offset, angle) {
  return `translate3d(${offset}%, 0, -520px) rotateY(${angle}deg)`;
}

function move(direction) {
  for (const animation of animations) {
    animation.onfinish = null;
    animation.cancel();
  }
  animations = [];

  index = (index + direction + characters.length) % characters.length;
  const previous = current;
  current = spare;
  spare = previous;

  fillSlide(current, characters[index]);
  current.hidden = false;
  current.removeAttribute('inert');
  previous.setAttribute('inert', '');

  previous.hidden = reducedMotion.matches;
  if (!reducedMotion.matches) {
    const travel = 40 * direction;
    const rotation = 26 * direction;
    const exit = previous.animate(
      [
        { transform: center, opacity: 1 },
        { transform: distantPosition(-travel, rotation), opacity: 0 },
      ],
      timing,
    );
    const entrance = current.animate(
      [
        { transform: distantPosition(travel, -rotation), opacity: 0 },
        { transform: center, opacity: 1 },
      ],
      timing,
    );
    exit.onfinish = () => {
      previous.hidden = true;
    };
    animations = [exit, entrance];
  }

  announceCharacter();
}

fillSlide(current, characters[index]);
current.hidden = false;
current.removeAttribute('inert');
stage.append(current, spare);
announceCharacter();

for (const arrow of carousel.querySelectorAll('[data-step]')) {
  arrow.addEventListener('click', () => move(Number(arrow.dataset.step)));
}

document.addEventListener('keydown', (event) => {
  if (
    event.defaultPrevented ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.target.closest('input, textarea, select, [contenteditable], dialog')
  )
    return;

  const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!direction) return;

  event.preventDefault();
  move(direction);
});