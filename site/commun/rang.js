// Classement partagé : envoie le niveau des académies au serveur et, sur l'accueil, affiche le tableau en direct.
(() => {
  const get = k => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  };
  const set = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {}
  };
  const xpOf = k => {
    try {
      return JSON.parse(get(k))?.xp || 0;
    } catch {
      return 0;
    }
  };
  let id = get('salon-id');
  if (!id) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(12)), b =>
      b.toString(36).padStart(2, '0'),
    )
      .join('')
      .replace(/[^a-z0-9]/g, '0');
    set('salon-id', id);
  }
  const lvl = xp => Math.floor(xp / 100) + 1;
  const e = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  window.rankPush = () =>
    fetch('/api/rank', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id,
        name: get('salon-pseudo') || '',
        py: xpOf('pyacad-dev1'),
        exp: xpOf('expacad-exp1'),
        mat: xpOf('mathacad-mat1'),
      }),
    })
      .then(r => r.json())
      .catch(() => null);

  // Dans une académie : on renvoie le score après chaque gain d'XP et on signale qu'on est en ligne.
  // (addXP est une déclaration de fonction globale : la remplacer sur window change bien l'appel.)
  if (typeof addXP === 'function') {
    const orig = addXP;
    let t;
    window.addXP = function () {
      const r = orig.apply(this, arguments);
      clearTimeout(t);
      t = setTimeout(rankPush, 800);
      return r;
    };
    rankPush();
    setInterval(rankPush, 20000);
    return;
  }

  // Sur l'accueil : tableau en direct.
  const box = document.getElementById('rank');
  if (!box) return;
  let tab = get('salon-rank-tab') || 'py',
    list, // pas encore reçu
    ko = false,
    shown;
  const name = box.querySelector('#pseudo');
  name.value = get('salon-pseudo') || '';
  name.onchange = () => {
    set('salon-pseudo', name.value.trim().slice(0, 20));
    rankPush().then(draw);
  };
  box.querySelector('.rk-tabs').onclick = ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    tab = b.dataset.t;
    set('salon-rank-tab', tab);
    draw();
  };
  function draw(l) {
    if (Array.isArray(l)) list = l;
    box
      .querySelectorAll('.rk-tabs button')
      .forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tab));
    const me = get('salon-pseudo'),
      rows = (list || []).filter(u => u[tab] > 0).sort((a, b) => b[tab] - a[tab]);
    const medal = i => ['🥇', '🥈', '🥉'][i] || i + 1;
    box.querySelector('.rk-online').textContent = list ? `${list.filter(u => u.on).length} en ligne` : '…';
    const html = rows.length
      ? rows
          .map(
            (u, i) => `<li class="${u.name === me ? 'me' : ''}">
      <span class="rk-pos">${medal(i)}</span><span class="rk-name">${u.on ? '<i class="rk-dot" title="En ligne"></i>' : ''}${e(u.name)}</span>
      <b>Niv. ${lvl(u[tab])}</b><small class="muted">${u[tab]} XP</small></li>`,
          )
          .join('')
      : `<li class="muted">${
          list
            ? 'Personne encore : gagne de l’XP pour entrer au classement !'
            : ko
              ? 'Classement injoignable. Nouvel essai dans quelques secondes…'
              : 'Chargement du classement…'
        }</li>`;
    // ne redessine que si ça change : sinon l'animation d'entrée rejoue toutes les 3 s
    if (html !== shown) box.querySelector('.rk-list').innerHTML = shown = html;
    box.querySelector('.rk-hint').hidden = !!me;
  }
  const poll = () =>
    rankPush().then(l => {
      ko = !Array.isArray(l);
      draw(l);
    });
  draw();
  poll();
  setInterval(poll, 3000);
})();

// Serveur coupé : bandeau affiché tant que /api/status ne répond plus
(() => {
  const b = document.createElement('div');
  b.setAttribute('role', 'alert');
  b.textContent = "C'est à MC de gérer, mon bro.";
  b.style.cssText =
    'position:fixed;left:50%;bottom:'+(document.querySelector('.dock') ? '7rem' : '1rem')+';width:max-content;max-width:90vw;transform:translateX(-50%);z-index:999;padding:.6rem 1rem;border-radius:10px;background:#b3261e;color:#fff;font-weight:600;box-shadow:0 4px 16px #0004';
  b.hidden = true;
  document.body.append(b);
  const check = () =>
    fetch('/api/status', { cache: 'no-store' })
      .then(r => (b.hidden = r.ok))
      .catch(() => (b.hidden = false));
  setInterval(check, 5000);
})();
