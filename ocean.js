(() => {
  const canvas = document.getElementById('ocean');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const foreground = document.getElementById('ocean-foreground');
  const front = foreground && foreground.getContext('2d');
  if (!ctx || !front) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, ratio, frame, pointer = null, splash = null, lastCatch = -3000, depth = 0;
  const shark = { x: 0, y: 0, angle: 0 };
  const biteDisplay = document.querySelector('[data-bite-count]');
  let bites = 0;
  try { const saved = Number(sessionStorage.getItem('shark-bites')); if (Number.isSafeInteger(saved) && saved >= 0) bites = saved; } catch (_) {}
  if (biteDisplay) biteDisplay.textContent = bites;
  function recordBite() {
    bites += 1;
    if (biteDisplay) biteDisplay.textContent = bites;
    try { sessionStorage.setItem('shark-bites', String(bites)); } catch (_) {}
  }
  let chasing = false, nextDecision = 0;
  const jellyfish = Array.from({ length: 7 }, (_, i) => ({
    x: (0.08 + ((i * 0.157) % .86)), y: .14 + ((i * .23) % .73),
    size: 15 + (i % 3) * 6, phase: i * 1.7, speed: .7 + (i % 3) * .15
  }));
  function resize() {
    width = window.innerWidth; height = window.innerHeight;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * ratio; canvas.height = height * ratio;
    foreground.width = width * ratio; foreground.height = height * ratio;
    canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    front.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (!shark.x && !shark.y) { shark.x = width * .76; shark.y = height * .28; }
    if (reduced.matches) draw(0);
  }
  function jelly(j, t, dark) {
    const x = j.x * width + Math.sin(t * .00045 + j.phase) * 18;
    const y = j.y * height + Math.sin(t * .001 * j.speed + j.phase) * 15;
    const s = j.size;
    ctx.save(); ctx.translate(x, y); ctx.lineWidth = 1.5;
    ctx.strokeStyle = dark ? 'rgba(144,220,228,.36)' : 'rgba(54,130,154,.3)';
    ctx.fillStyle = dark ? 'rgba(127,212,224,.16)' : 'rgba(89,165,181,.16)';
    ctx.beginPath(); ctx.moveTo(-s, 0); ctx.bezierCurveTo(-s, -s * 1.25, s, -s * 1.25, s, 0);
    ctx.quadraticCurveTo(s * .5, s * .24, 0, s * .08); ctx.quadraticCurveTo(-s * .5, s * .24, -s, 0); ctx.fill(); ctx.stroke();
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * s * .28, s * .1); ctx.bezierCurveTo(i * s * .3 + Math.sin(t * .002 + i) * 5, s * .55, i * s * .2 - 5, s * 1.05, i * s * .3 + 2, s * 1.55); ctx.stroke(); }
    ctx.restore();
  }
  function updateDepth() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    depth = scrollable > 0 ? Math.max(0, Math.min(1, window.scrollY / scrollable)) : 0;
    const dark = document.documentElement.dataset.theme === 'dark';
    const surface = dark ? [17, 46, 58] : [198, 238, 241];
    const deep = dark ? [4, 11, 28] : [34, 78, 105];
    const mix = (a, b, f) => Math.round(a + (b - a) * f);
    const color = surface.map((c, i) => mix(c, deep[i], depth));
    document.documentElement.style.setProperty('--ocean-water', `rgb(${color.join(' ')})`);
    if (reduced.matches) draw(0);
  }
  function fish(context, x, y, size, t, phase, dark, opacity) {
    context.save(); context.globalAlpha *= opacity;
    context.translate(x + Math.sin(t * .0005 + phase) * 24, y + Math.sin(t * .0008 + phase) * 8);
    context.scale(size, size); context.fillStyle = dark ? '#99dce6' : '#23738e';
    context.beginPath(); context.ellipse(0, 0, 17, 8, 0, 0, Math.PI * 2); context.moveTo(-14, 0); context.lineTo(-25, -9); context.lineTo(-23, 9); context.closePath(); context.fill();
    context.fillStyle = dark ? '#dcf5f5' : '#235a6b'; context.beginPath(); context.arc(9, -2, 1.3, 0, Math.PI * 2); context.fill(); context.restore();
  }
  function whale(t, dark, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(width * .66 + Math.sin(t * .0003) * 40, height * .62); ctx.scale(Math.min(width / 1100, 1.1), Math.min(width / 1100, 1.1));
    ctx.fillStyle = dark ? 'rgba(132,186,200,.5)' : 'rgba(42,105,133,.48)'; ctx.beginPath();
    ctx.moveTo(110, -8); ctx.bezierCurveTo(82, -56, -15, -55, -78, -24); ctx.lineTo(-117, -36); ctx.lineTo(-102, -4); ctx.lineTo(-124, 20); ctx.lineTo(-79, 12); ctx.bezierCurveTo(-38, 43, 67, 43, 101, 16); ctx.quadraticCurveTo(115, 8, 110, -8); ctx.fill();
    ctx.fillStyle = dark ? '#cbe9ed' : '#235569'; ctx.beginPath(); ctx.arc(78, -8, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = dark ? 'rgba(190,225,232,.7)' : 'rgba(34,81,103,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(92, 8); ctx.quadraticCurveTo(75, 19, 59, 10); ctx.stroke(); ctx.restore();
  }
  function angler(t, dark, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(width * .22, height * .73 + Math.sin(t * .001) * 7); ctx.scale(.9, .9);
    ctx.fillStyle = dark ? '#92b7bb' : '#355d70'; ctx.beginPath(); ctx.ellipse(0, 0, 41, 27, 0, 0, Math.PI * 2); ctx.moveTo(-36, 0); ctx.lineTo(-56, -17); ctx.lineTo(-53, 17); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = dark ? '#bad7cf' : '#426f7a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(4, -24); ctx.quadraticCurveTo(14, -55, 37, -42); ctx.stroke();
    ctx.fillStyle = '#ffdc83'; ctx.shadowColor = '#ffe7a5'; ctx.shadowBlur = 17; ctx.beginPath(); ctx.arc(37, -42, 5, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(23, -8, 3, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#e5efeb'; ctx.beginPath(); ctx.moveTo(20, 10); ctx.lineTo(26, 16); ctx.lineTo(31, 10); ctx.lineTo(36, 14); ctx.stroke(); ctx.restore();
  }
  function marineLife(t, dark) {
    const shallow = Math.max(0, 1 - depth * 1.8);
    ctx.save(); ctx.globalAlpha = shallow;
    for (let i = 0; i < 9; i++) {
      const phase = i * 1.8;
      // Fish smoothly grow and fade as they swim through the water column.
      const proximity = (1 + Math.sin(t * .00035 + phase)) / 2;
      const size = (.38 + i % 3 * .10) * (.7 + proximity * .9);
      const x = width * (.08 + (i * .113) % .84), y = height * (.18 + (i * .19) % .68);
      fish(ctx, x, y, size, t, phase, dark, .22 + proximity * .26);
      if (proximity > .72) fish(front, x, y, size, t, phase, dark, shallow * (proximity - .72) * .65);
    }
    ctx.restore();
    const mid = Math.max(0, 1 - Math.abs(depth - .52) * 2.4);
    if (mid > 0) whale(t, dark, mid);
    const deep = Math.max(0, (depth - .55) / .45);
    if (deep > 0) angler(t, dark, deep);
  }
  function drawShark(t) {
    // A hand-drawn, toothy shark inspired by the supplied illustration.
    front.save(); front.translate(shark.x, shark.y); front.rotate(shark.angle);
    front.scale(.85, .85);
    front.lineJoin = 'round'; front.lineCap = 'round';
    front.lineWidth = 5; front.strokeStyle = '#171a1b'; front.fillStyle = '#9bb7cd';
    const tail = Math.sin(t * .01) * 4;
    front.beginPath(); front.moveTo(59, -8);
    front.bezierCurveTo(52, -29, 38, -31, 21, -26);
    front.lineTo(-3, -19); front.lineTo(-20, -37); front.lineTo(-22, -14);
    front.bezierCurveTo(-35, -8, -43, -3, -52, 3);
    front.lineTo(-78, -11 + tail); front.quadraticCurveTo(-69, 5, -67, 17);
    front.lineTo(-73, 40 + tail); front.quadraticCurveTo(-56, 37, -45, 21);
    front.bezierCurveTo(-24, 25, -5, 25, 10, 20); front.lineTo(24, 32);
    front.lineTo(36, 14); front.bezierCurveTo(50, 8, 58, 2, 59, -8); front.closePath(); front.fill(); front.stroke();
    front.fillStyle = '#f7fbfc'; front.beginPath(); front.moveTo(-45, 21); front.quadraticCurveTo(-13, 16, 10, 20); front.quadraticCurveTo(-9, 29, -42, 25); front.closePath(); front.fill();
    // An open pink mouth and a row of tiny teeth.
    front.fillStyle = '#1a1b1b'; front.beginPath(); front.moveTo(32, -8); front.quadraticCurveTo(45, -14, 57, -16); front.quadraticCurveTo(53, 1, 37, 8); front.quadraticCurveTo(28, 4, 32, -8); front.fill();
    front.fillStyle = '#d27984'; front.beginPath(); front.moveTo(35, -4); front.quadraticCurveTo(46, -6, 53, -11); front.quadraticCurveTo(49, 0, 38, 4); front.closePath(); front.fill();
    front.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const x = 35 + i * 5; front.beginPath(); front.moveTo(x, -9 - i); front.lineTo(x + 3, -8 - i); front.lineTo(x + 1, -4 - i); front.closePath(); front.fill(); }
    front.fillStyle = '#111'; front.beginPath(); front.arc(37, -19, 3, 0, Math.PI * 2); front.fill();
    front.lineWidth = 2.5; front.beginPath(); front.moveTo(12, -7); front.quadraticCurveTo(11, 0, 16, 4); front.moveTo(18, -8); front.quadraticCurveTo(17, -2, 21, 1); front.stroke();
    front.restore();
  }
  function drawSplash(t) {
    if (!splash) return;
    const age = t - splash.time;
    if (age > 1100) { splash = null; return; }
    const fade = Math.pow(1 - age / 1100, 1.3);
    const radius = 20 + Math.min(age / 5, 75);
    const glow = front.createRadialGradient(splash.x, splash.y, 2, splash.x, splash.y, radius);
    glow.addColorStop(0, `rgba(187,22,37,${.48 * fade})`);
    glow.addColorStop(.45, `rgba(208,39,52,${.3 * fade})`);
    glow.addColorStop(1, 'rgba(208,39,52,0)');
    front.fillStyle = glow; front.beginPath(); front.arc(splash.x, splash.y, radius, 0, Math.PI * 2); front.fill();
    front.fillStyle = `rgba(176,20,34,${.55 * fade})`;
    for (let i = 0; i < 8; i++) { const angle = i * 2.4; const distance = 12 + age * .045 * (1 + i % 3 / 3); front.beginPath(); front.arc(splash.x + Math.cos(angle) * distance, splash.y + Math.sin(angle) * distance, 2 + i % 3, 0, Math.PI * 2); front.fill(); }
  }
  function draw(t) {
    ctx.clearRect(0, 0, width, height);
    front.clearRect(0, 0, width, height);
    const dark = document.documentElement.dataset.theme === 'dark';
    ctx.save(); ctx.globalAlpha = Math.max(.15, 1 - depth * .8);
    jellyfish.forEach(j => jelly(j, t, dark));
    ctx.restore();
    marineLife(t, dark);
    // Spend most of the time wandering, with occasional short chases.
    if (!reduced.matches && t >= nextDecision) {
      chasing = !!pointer && Math.random() < .45;
      nextDecision = t + (chasing ? 3500 + Math.random() * 2500 : 6000 + Math.random() * 7000);
    }
    const target = chasing && pointer ? pointer : { x: width * (.5 + .32 * Math.sin(t * .00025)), y: height * (.48 + .3 * Math.cos(t * .00038)) };
    if (!reduced.matches) {
      const dx = target.x - shark.x, dy = target.y - shark.y;
      const desired = Math.atan2(dy, dx);
      const turn = Math.atan2(Math.sin(desired - shark.angle), Math.cos(desired - shark.angle));
      shark.angle += turn * .09;
      const distance = Math.hypot(dx, dy);
      const step = Math.min(distance * .025, chasing && pointer ? 4 : 1.4);
      if (distance > 8) { shark.x += Math.cos(shark.angle) * step; shark.y += Math.sin(shark.angle) * step; }
      if (chasing && pointer && distance < 42 && t - lastCatch > 2200) { splash = { x: pointer.x, y: pointer.y, time: t }; lastCatch = t; recordBite(); chasing = false; nextDecision = t + 6000 + Math.random() * 7000; }
    }
    drawSplash(t);
    drawShark(t);
    if (!reduced.matches) frame = requestAnimationFrame(draw);
  }
  window.addEventListener('pointermove', event => { if (event.pointerType !== 'touch') pointer = { x: event.clientX, y: event.clientY }; }, { passive: true });
  document.addEventListener('pointerleave', () => { pointer = null; });
  window.addEventListener('resize', () => { resize(); updateDepth(); }, { passive: true });
  window.addEventListener('scroll', updateDepth, { passive: true });
  new MutationObserver(() => { updateDepth(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  reduced.addEventListener('change', () => { cancelAnimationFrame(frame); if (reduced.matches) draw(0); else frame = requestAnimationFrame(draw); });
  resize(); updateDepth(); if (!reduced.matches) frame = requestAnimationFrame(draw);
})();
