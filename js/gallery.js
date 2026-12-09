import { characters } from './characters-data.js';

const paths = [
  ['Разрушение', 'destruction'],
  ['Охота', 'hunt'],
  ['Эрудиция', 'erudition'],
  ['Гармония', 'harmony'],
  ['Небытие', 'nihility'],
  ['Сохранение', 'preservation'],
  ['Изобилие', 'abundance'],
  ['Память', 'remembrance'],
  ['Радость', 'elation'],
];

const gallery = document.querySelector('#character-gallery');
const cardTemplate = document.querySelector('#gallery-card');
const alphabetical = [...characters].sort((first, second) =>
  first.name.localeCompare(second.name, 'ru'),
);

function createCard(character) {
  const card = cardTemplate.content.firstElementChild.cloneNode(true);
  const image = card.querySelector('img');

  card.classList.add('rarity-' + character.rarity);
  card.setAttribute(
    'aria-label',
    `${character.name}, ${character.element}, редкость ${character.rarity}. Увеличить изображение`,
  );
  image.src = '/images/characters/' + character.image;
  image.alt = character.name;
  card.querySelector('.roster-rarity').textContent = '★'.repeat(
    character.rarity,
  );
  card.querySelector('strong').textContent = character.name;
  card.querySelector('.roster-element').textContent = character.element;

  return card;
}

for (const [path, slug] of paths) {
  const group = alphabetical.filter((character) => character.path === path);
  if (!group.length) continue;

  const section = document.createElement('section');
  section.className = 'gallery-section';
  section.setAttribute('aria-labelledby', slug);

  const heading = document.createElement('h2');
  heading.id = slug;
  heading.textContent = path;

  const grid = document.createElement('div');
  grid.className = 'roster-grid';
  grid.append(...group.map(createCard));
  section.append(heading, grid);
  gallery.append(section);
}