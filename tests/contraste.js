// À évaluer dans une page : liste les textes sous le contraste AA et les contrôles sous 44 px.
// shortcut: ignore les textes posés sur un dégradé, à contrôler à l'œil.
() => {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = c => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const over = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = c => {
    const [r, g, b] = c.slice(0, 3).map(v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const out = [];
  for (const e of document.querySelectorAll('body *')) {
    if (!e.checkVisibility() || e.closest('[disabled], svg, script')) continue;
    const name = `${e.tagName.toLowerCase()}.${e.className} « ${e.textContent.trim().slice(0, 20)} »`;
    if (e.matches('button, select, textarea, .btn, .menu > a, .input')) {
      const r = e.getBoundingClientRect();
      if (r.width < 43.5 || r.height < 43.5) out.push(`cible ${Math.round(r.width)}×${Math.round(r.height)} ${name}`);
    }
    const own = [...e.childNodes].some(n => n.nodeType === 3 && /[\p{L}\d]/u.test(n.data));
    if (!own && !e.matches('input:not([type=checkbox], [type=radio], [type=color], [type=file])')) continue;
    const layers = [];
    for (let p = e; p; p = p.parentElement) layers.unshift(getComputedStyle(p));
    if (layers.some((s, i) => i > 1 && s.backgroundImage.includes('gradient'))) continue;
    const bg = layers.reduce((b, s) => over(rgba(s.backgroundColor), b), [255, 255, 255, 1]);
    const s = getComputedStyle(e);
    const size = parseFloat(s.fontSize);
    const [x, y] = [lum(over(rgba(s.color), bg)), lum(bg)].sort((a, b) => b - a);
    const ratio = (x + 0.05) / (y + 0.05);
    if (ratio < (size >= 24 || (size >= 18.66 && s.fontWeight >= 700) ? 3 : 4.5)) out.push(`contraste ${ratio.toFixed(2)} ${name}`);
  }
  return out;
}
