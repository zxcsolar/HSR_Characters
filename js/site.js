const menuToggle = document.querySelector('.menu-toggle');

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  menuToggle.textContent = open ? '×' : '☰';
}

menuToggle.hidden = false;
menuToggle.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') === 'false');
});

document.querySelector('.top').addEventListener('keydown', (event) => {
  if (
    event.key === 'Escape' &&
    menuToggle.getAttribute('aria-expanded') === 'true'
  ) {
    setMenu(false);
    menuToggle.focus();
  }
});

const theme = document.querySelector('#theme');
const root = document.documentElement;
const storage = {
  read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
};

function setTheme() {
  const dark = root.dataset.theme === 'dark';
  const label = dark ? 'Включить светлую тему' : 'Включить тёмную тему';
  theme.textContent = dark ? '☀' : '☾';
  theme.title = label;
  theme.setAttribute('aria-label', label);
}
setTheme();
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme();
  try {
    localStorage.setItem('astral-theme', root.dataset.theme);
  } catch {
    // The theme can still change while storage is unavailable.
  }
});

const lightbox = document.querySelector('#lightbox');
const largeImage = lightbox.querySelector('img');
document.addEventListener('click', (event) => {
  const photo = event.target.closest('[data-photo]');
  if (!photo) return;

  const image = photo.querySelector('img');
  largeImage.src = image.src;
  largeImage.alt = image.alt;
  lightbox.querySelector('#picture-title').textContent = image.alt;
  lightbox.showModal();
});
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});

const noteForm = document.querySelector('#note-form');
if (noteForm) {
  const list = document.querySelector('#notes');
  const empty = document.querySelector('#empty-notes');
  const status = document.querySelector('#note-status');
  const editor = document.querySelector('#editor-title');
  const submit = document.querySelector('#note-submit');
  const cancel = document.querySelector('#cancel-edit');
  const fields = noteForm.elements;
  const colors = ['sand', 'lilac', 'mint'];
  const storageKey = 'astral-notes';
  const saved = storage.read(storageKey, []);
  let notes = Array.isArray(saved) ? saved : [];
  let editing = null;

  function resetEditor() {
    editing = null;
    noteForm.reset();
    editor.textContent = 'Новый стикер';
    submit.textContent = 'Добавить стикер';
    cancel.hidden = true;
  }

  function saveNotes(next, message) {
    if (!storage.write(storageKey, next)) {
      status.classList.remove('sr');
      status.textContent = 'Браузер заблокировал сохранение стикеров.';
      return false;
    }
    status.classList.add('sr');
    notes = next;
    renderNotes();
    status.textContent = message;
    return true;
  }

  function noteButton(text, title, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.setAttribute('aria-label', text + ' «' + title + '»');
    button.addEventListener('click', action);
    return button;
  }

  function renderNotes() {
    list.replaceChildren();
    empty.hidden = notes.length !== 0;
    for (const note of notes) {
      const card = document.createElement('article');
      card.classList.add(
        'note',
        colors.includes(note.color) ? note.color : 'sand',
      );
      const heading = document.createElement('h3');
      heading.textContent = note.title;
      const body = document.createElement('p');
      body.textContent = note.body;
      const actions = document.createElement('div');
      actions.className = 'actions';
      actions.append(
        noteButton('Изменить', note.title, () => {
          editing = note.id;
          fields.namedItem('title').value = note.title;
          fields.namedItem('body').value = note.body;
          fields.namedItem('color').value = note.color;
          editor.textContent = 'Редактировать стикер';
          submit.textContent = 'Сохранить';
          cancel.hidden = false;
          fields.namedItem('title').focus();
        }),
        noteButton('Удалить', note.title, () => {
          if (!window.confirm('Удалить стикер «' + note.title + '»?')) return;
          const removed = saveNotes(
            notes.filter((item) => item.id !== note.id),
            'Стикер удалён.',
          );
          if (removed && editing === note.id) resetEditor();
          if (removed) fields.namedItem('title').focus();
        }),
      );
      card.append(heading, body, actions);
      list.append(card);
    }
  }

  noteForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(noteForm);
    const title = data.get('title').trim();
    const body = data.get('body').trim();
    if (!title || !body) {
      status.classList.remove('sr');
      status.textContent = 'Заполни заголовок и текст стикера.';
      fields.namedItem(title ? 'body' : 'title').focus();
      return;
    }
    const note = {
      id: editing ?? crypto.randomUUID(),
      title,
      body,
      color: data.get('color'),
    };
    const next = editing
      ? notes.map((item) => (item.id === editing ? note : item))
      : [note, ...notes];
    if (saveNotes(next, 'Стикер сохранён.')) resetEditor();
  });
  cancel.addEventListener('click', () => {
    resetEditor();
    fields.namedItem('title').focus();
  });
  renderNotes();
}

const login = document.querySelector('#login-form');
if (login) {
  const profile = document.querySelector('#profile');
  const greeting = document.querySelector('#greeting');
  const aliasField = login.elements.namedItem('alias');
  const logout = document.querySelector('#signout');
  const key = 'astral-alias';
  function showProfile(alias) {
    login.hidden = Boolean(alias);
    profile.hidden = !alias;
    greeting.textContent = alias
      ? 'Добро пожаловать на борт, ' + alias + '!'
      : '';
  }
  aliasField.addEventListener('input', () => aliasField.setCustomValidity(''));
  login.addEventListener('submit', (event) => {
    event.preventDefault();
    const alias = aliasField.value.trim();
    if (!alias || !storage.write(key, alias)) {
      aliasField.setCustomValidity(
        alias ? 'Браузер заблокировал сохранение профиля.' : 'Введи никнейм.',
      );
      aliasField.reportValidity();
      return;
    }
    showProfile(alias);
    profile.querySelector('a').focus();
  });
  logout.addEventListener('click', () => {
    storage.write(key, '');
    login.reset();
    showProfile('');
    aliasField.focus();
  });
  showProfile(storage.read(key, ''));
}