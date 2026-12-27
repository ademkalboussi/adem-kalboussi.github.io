// Menu mobile
document.querySelectorAll('.navbar-burger').forEach((burger) => {
  const menu = document.getElementById(burger.dataset.target);
  const toggle = (open) => {
    burger.classList.toggle('is-active', open);
    menu.classList.toggle('is-active', open);
    burger.setAttribute('aria-expanded', String(open));
  };
  burger.addEventListener('click', () => toggle(!menu.classList.contains('is-active')));
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => toggle(false)));
});

// Fenêtres modales
const closeModals = () => {
  document.querySelectorAll('.modal').forEach((modal) => modal.classList.remove('is-active'));
};
document.querySelectorAll('.js-modal-trigger').forEach((button) => {
  button.addEventListener('click', () => {
    document.getElementById(button.dataset.target).classList.add('is-active');
  });
});
document.querySelectorAll('.modal-background, .modal .delete').forEach((element) => {
  element.addEventListener('click', closeModals);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeModals();
});

// Filtres du menu
const filters = document.querySelectorAll('.js-filter');
filters.forEach((button) => {
  button.addEventListener('click', () => {
    const { filter } = button.dataset;
    filters.forEach((other) => other.classList.toggle('is-link', other === button));
    document.querySelectorAll('.menu-group').forEach((item) => {
      item.classList.toggle('is-hidden', filter !== 'all' && item.dataset.category !== filter);
    });
  });
});

// Réservation (enregistrée dans le navigateur)
const form = document.getElementById('booking-form');
if (form) {
  const KEY = 'dar-zitouna-reservations';
  const message = document.getElementById('booking-message');
  const box = document.getElementById('booking-box');
  const list = document.getElementById('booking-list');
  const field = (id) => document.getElementById(id).value.trim();

  const now = new Date();
  const two = (n) => String(n).padStart(2, '0');
  document.getElementById('date').min =
    `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;

  let bookings = [];
  try {
    bookings = JSON.parse(localStorage.getItem(KEY)) || [];
  } catch (error) {
    bookings = [];
  }

  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(bookings));
    } catch (error) {
      // Stockage indisponible : la liste reste en mémoire
    }
  };

  const describe = (b) =>
    `${b.name}, le ${b.date.split('-').reverse().join('/')} à ${b.time}, ${b.guests} pers.`;

  const show = (text, ok) => {
    message.textContent = text;
    message.classList.remove('is-hidden', 'is-success', 'is-danger');
    message.classList.add(ok ? 'is-success' : 'is-danger');
  };

  const render = () => {
    list.replaceChildren();
    bookings.forEach((booking, index) => {
      const item = document.createElement('li');
      item.className = 'is-flex is-justify-content-space-between is-align-items-center mb-2';
      const text = document.createElement('span');
      text.textContent = describe(booking);
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'button is-small is-danger is-light ml-2';
      cancel.textContent = 'Annuler';
      cancel.addEventListener('click', () => {
        bookings.splice(index, 1);
        save();
        render();
        show('Réservation annulée.', true);
      });
      item.append(text, cancel);
      list.append(item);
    });
    box.classList.toggle('is-hidden', bookings.length === 0);
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const booking = {
      name: field('name'),
      email: field('email'),
      date: field('date'),
      time: field('time'),
      guests: field('guests'),
    };
    if (!booking.name) {
      show('Veuillez saisir votre nom.', false);
      return;
    }
    if (new Date(`${booking.date}T${booking.time}`) <= new Date()) {
      show('Choisissez une date et une heure à venir.', false);
      return;
    }
    bookings.push(booking);
    save();
    render();
    show(`Réservation enregistrée : ${describe(booking)}`, true);
    form.reset();
  });

  render();
}

// Photos personnelles : remplacent les images en ligne si le fichier existe
document.querySelectorAll('img[data-photo]').forEach((image) => {
  const photo = new Image();
  photo.addEventListener('load', () => { image.src = photo.src; });
  photo.src = image.dataset.photo;
});
