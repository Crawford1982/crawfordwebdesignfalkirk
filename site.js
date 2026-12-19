// Everything needed to read the project is in the HTML.
const one = (s, root = document) => root.querySelector(s);
const all = (s, root = document) => [...root.querySelectorAll(s)];

function choose(group, current) {
  for (const button of all('button', group)) {
    button.setAttribute('aria-pressed', String(button === current));
  }
}

const light = one('[data-light]')?.parentElement;
if (light) {
  const scene = one('.scene');
  const source = one('.print source');
  const original = scene.alt;
  const day = source.srcset;
  let request = 0;
  light.hidden = false;
  for (const button of all('button', light)) {
    button.onclick = async () => {
      const id = ++request;
      const mode = button.dataset.light;
      const night = mode === 'night';
      const next = new Image();
      next.sizes = source.sizes;
      next.srcset = day.replaceAll('day-', mode + '-');
      const fallback = '/assets/' + mode + '-1440.jpg';
      next.src = fallback;
      try { await next.decode(); } catch {
        next.removeAttribute('srcset');
        next.src = fallback;
        try { await next.decode(); } catch { return; }
      }
      if (id !== request) return;
      source.srcset = next.srcset;
      scene.src = fallback;
      scene.alt = night ? 'The Kelpies under a full moon, with stars and pale reflections in the canal.' : original;
      document.documentElement.classList.toggle('moonlit', night);
      choose(light, button);
    };
  }
}

for (const views of all('.devices, .compare')) {
  const controls = all('button', views);
  const show = active => {
    choose(views, active);
    for (const button of controls) {
      document.getElementById(button.getAttribute('aria-controls')).hidden = button !== active;
    }
  };
  for (const button of controls) button.onclick = () => show(button);
  const handset = views.classList.contains('devices') && matchMedia('(max-width: 600px)').matches;
  show(controls[handset ? 1 : 0]);
  views.hidden = false;
}

const notes = all('.note');
if (notes.length) {
  function openNote(number) {
    notes.forEach((note, i) => {
      const active = i + 1 === number;
      one('button', note).setAttribute('aria-expanded', String(active));
      one('p', note).hidden = !active;
    });
    for (const pin of all('.hot')) {
      const active = Number(pin.dataset.number) === number;
      pin.classList.toggle('active', active);
      if (active) pin.setAttribute('aria-current', 'true');
      else pin.removeAttribute('aria-current');
    }
  }
  notes.forEach((note, i) => {
    const heading = one('h3', note);
    const button = document.createElement('button');
    button.append(...heading.childNodes);
    heading.append(button);
    const text = one('p', note);
    text.id = 'reason-' + (i + 1);
    button.setAttribute('aria-controls', text.id);
    button.onclick = () => openNote(text.hidden ? i + 1 : 0);
  });
  function fromHash() {
    const current = notes.findIndex(note => '#' + note.id === location.hash);
    if (current < 0) return;
    openNote(current + 1);
    const button = one('button', notes[current]);
    button.focus({preventScroll:true});
    button.closest('.note').scrollIntoView({block:'nearest'});
  }
  for (const pin of all('.hot')) {
    pin.onclick = e => {
      e.preventDefault();
      if (pin.hash !== location.hash) history.pushState(null, '', pin.hash);
      fromHash();
    };
  }
  openNote(1);
  fromHash();
  window.addEventListener('hashchange', fromHash);
}

const copy = one('#copy');
if (copy && navigator.clipboard) {
  copy.hidden = false;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(one('.email').textContent);
      copy.nextElementSibling.textContent = 'Address copied';
    } catch {
      copy.nextElementSibling.textContent = 'Select and copy the address above.';
    }
  };
}
