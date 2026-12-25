// EDIT LATER: Project case-study details live in this object.
// Keep the keys in sync with each project card's data-project value in index.html.
const projectData = {
  atlas: {
    kicker: '001 / DATA & INTERFACE / 2026',
    title: 'Signal Atlas',
    summary: 'A live telemetry explorer that makes fast, messy sensor data legible without flattening the detail.',
    idea: 'Real-time streams are often monitored through dashboards built around averages. Signal Atlas keeps the raw rhythm visible while making anomalies easy to isolate, compare, and trace back to their source.',
    build: ['A streaming data pipeline with time-windowed aggregation', 'A GPU-rendered visual canvas for smooth exploration of dense histories', 'Anomaly lenses that highlight patterns instead of only sounding alarms', 'Saved views so a team can share the exact context of a finding'],
    stack: 'Python · MQTT · WebGL · WebSockets · Timeseries storage'
  },
  fieldnote: {
    kicker: '002 / CREATIVE TOOL / 2025',
    title: 'Fieldnote',
    summary: 'An offline-first sound recorder for collecting, marking, and organising audio in the real world.',
    idea: 'Field recordings happen quickly and connectivity rarely cooperates. Fieldnote treats capture as the primary experience: one tap to record, immediate visual feedback, and lightweight tags that become useful later.',
    build: ['Low-latency Web Audio capture with local-first storage', 'Live waveform and spectrogram views for orientation during recording', 'Timestamped markers for sound events, spoken notes, and ideas', 'Clean export with embedded markers and searchable metadata'],
    stack: 'TypeScript · Web Audio API · IndexedDB · Canvas · Progressive Web App'
  },
  lumen: {
    kicker: '003 / PHYSICAL COMPUTING / 2025',
    title: 'Lumen Grid',
    summary: 'A responsive light installation that turns human movement into a shared spatial instrument.',
    idea: 'The goal is a light environment people can intuitively play, not another screen they have to learn. Depth sensors and local controllers create a tight feedback loop between a gesture and the room’s response.',
    build: ['Modular LED controller firmware with reliable local networking', 'Gesture zones mapped to colour temperature, intensity, and rhythm', 'A visual scene editor for composing behaviours without rewriting code', 'Calm idle states so the installation rests naturally when a room is quiet'],
    stack: 'Arduino · C++ · TouchDesigner · OSC · Art-Net · Depth sensing'
  },
  route: {
    kicker: '004 / APPLIED INTELLIGENCE / 2026',
    title: 'Route Zero',
    summary: 'A decision-support dashboard that balances time, energy, and real-world constraints — and shows its work.',
    idea: 'A theoretically optimal route can still be a bad decision. Route Zero makes constraints visible and lets an operator adjust priorities without losing sight of what changed or why.',
    build: ['A routing model that handles changing capacity and time-window constraints', 'Explainable trade-off views comparing cost, time, and energy', 'Scenario snapshots for testing a disruption before acting on it', 'A clean operations interface designed for dense information and keyboard use'],
    stack: 'Python · Mixed-integer optimization · Maps API · Data visualisation'
  }
};

const menuToggle = document.querySelector('.menu-toggle');
const primaryNav = document.getElementById('primary-nav');

function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
  menuToggle.querySelector('.menu-toggle-label').textContent = 'MENU';
  primaryNav.classList.remove('is-open');
}

menuToggle.addEventListener('click', () => {
  const willOpen = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(willOpen));
  menuToggle.setAttribute('aria-label', willOpen ? 'Close navigation' : 'Open navigation');
  menuToggle.querySelector('.menu-toggle-label').textContent = willOpen ? 'CLOSE' : 'MENU';
  primaryNav.classList.toggle('is-open', willOpen);
});

primaryNav.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
    closeMenu();
    menuToggle.focus();
  }
});

document.addEventListener('click', (event) => {
  if (primaryNav.classList.contains('is-open') && !event.target.closest('.site-header')) closeMenu();
});

window.matchMedia('(min-width: 768px)').addEventListener('change', (event) => {
  if (event.matches) closeMenu();
});

// Project filters
const filterButtons = [...document.querySelectorAll('.filter-button')];
const projectCards = [...document.querySelectorAll('[data-project-card]')];
const projectsGrid = document.getElementById('projects-grid');
const projectCount = document.getElementById('project-count');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });

    let visibleCount = 0;
    projectCards.forEach((card) => {
      const categories = card.dataset.categories.split(' ');
      const visible = filter === 'all' || categories.includes(filter);
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    projectsGrid.classList.toggle('is-filtering', filter !== 'all');
    projectCount.textContent = `${String(visibleCount).padStart(2, '0')} / ${String(projectCards.length).padStart(2, '0')} PROJECTS`;
  });
});

// Accessible native dialog for project case studies
const dialog = document.getElementById('project-dialog');
const dialogClose = document.getElementById('dialog-close');
const modalContactLink = document.getElementById('modal-contact-link');
let lastProjectTrigger = null;

function cloneVisualWithoutDuplicateIds(source) {
  const clone = source.cloneNode(true);
  const idMap = new Map();
  clone.querySelectorAll('[id]').forEach((node) => {
    const oldId = node.id;
    const newId = `dialog-${oldId}`;
    idMap.set(oldId, newId);
    node.id = newId;
  });
  clone.querySelectorAll('*').forEach((node) => {
    for (const attr of node.attributes) {
      if (attr.value.includes('url(#')) {
        idMap.forEach((newId, oldId) => {
          attr.value = attr.value.replaceAll(`url(#${oldId})`, `url(#${newId})`);
        });
      }
    }
  });
  return clone;
}

function openProject(key, trigger) {
  const project = projectData[key];
  const card = document.querySelector(`[data-project-card="${key}"]`);
  if (!project || !card) return;
  lastProjectTrigger = trigger;

  document.getElementById('modal-kicker').textContent = project.kicker;
  document.getElementById('modal-title').textContent = project.title;
  document.getElementById('modal-summary').textContent = project.summary;
  document.getElementById('modal-idea').textContent = project.idea;
  document.getElementById('modal-stack').textContent = project.stack;

  const buildList = document.getElementById('modal-build');
  buildList.replaceChildren(...project.build.map((item) => {
    const li = document.createElement('li');
    li.textContent = item;
    return li;
  }));

  const modalVisual = document.getElementById('modal-visual');
  modalVisual.replaceChildren(cloneVisualWithoutDuplicateIds(card.querySelector('.project-art')));

  dialog.showModal();
  dialog.scrollTop = 0;
  document.body.classList.add('dialog-open');
  dialogClose.focus();
}

document.querySelectorAll('.project-open').forEach((button) => {
  button.addEventListener('click', () => openProject(button.dataset.project, button));
});

dialogClose.addEventListener('click', () => dialog.close());
modalContactLink.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  if (outside) dialog.close();
});
dialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  if (lastProjectTrigger && document.contains(lastProjectTrigger)) lastProjectTrigger.focus({ preventScroll: true });
});

// Copy email with a non-secure-context fallback
const copyEmailButton = document.getElementById('copy-email');
const toast = document.getElementById('toast');
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const input = document.createElement('textarea');
  input.value = text;
  input.setAttribute('readonly', '');
  input.style.position = 'fixed';
  input.style.opacity = '0';
  document.body.appendChild(input);
  input.select();
  const copied = document.execCommand('copy');
  input.remove();
  if (!copied) throw new Error('Copy unavailable');
}

copyEmailButton.addEventListener('click', async () => {
  const email = copyEmailButton.dataset.email;
  try {
    await copyText(email);
    showToast('Email address copied');
  } catch {
    showToast(`Email: ${email}`);
  }
});

// Scroll progress and current year
const progressBar = document.getElementById('scroll-progress-bar');
function updateScrollProgress() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
  progressBar.style.transform = `scaleX(${progress})`;
}
window.addEventListener('scroll', updateScrollProgress, { passive: true });
window.addEventListener('resize', updateScrollProgress);
updateScrollProgress();
document.getElementById('current-year').textContent = String(new Date().getFullYear());

// Pointer-reactive algorithmic signal field. A static SVG fallback remains underneath it.
const signalStage = document.getElementById('signal-stage');
const canvas = document.getElementById('signal-canvas');
const signalReadout = document.getElementById('signal-readout');
const ctx = canvas.getContext('2d');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let canvasWidth = 0;
let canvasHeight = 0;
let pixelRatio = 1;
let pointer = { x: 0.64, y: 0.48 };
let targetPointer = { x: 0.64, y: 0.48 };
let stageVisible = true;
let animationFrame = 0;

function resizeSignalCanvas() {
  const rect = signalStage.getBoundingClientRect();
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvasWidth = Math.max(1, rect.width);
  canvasHeight = Math.max(1, rect.height);
  canvas.width = Math.round(canvasWidth * pixelRatio);
  canvas.height = Math.round(canvasHeight * pixelRatio);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  drawSignalField(performance.now());
}

function drawSignalField(time) {
  if (!canvasWidth || !canvasHeight) return;
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.fillStyle = '#141414';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  pointer.x += (targetPointer.x - pointer.x) * 0.12;
  pointer.y += (targetPointer.y - pointer.y) * 0.12;

  const px = pointer.x * canvasWidth;
  const py = pointer.y * canvasHeight;
  const step = Math.max(10, canvasWidth / 90);
  const rows = canvasWidth < 500 ? 20 : 28;
  const t = reducedMotion.matches ? 0 : time * 0.00065;
  const radius = Math.max(80, Math.min(canvasWidth, canvasHeight) * 0.42);

  for (let row = 0; row < rows; row += 1) {
    const baseY = (canvasHeight * (row + 0.6)) / rows;
    ctx.beginPath();
    for (let x = 0; x <= canvasWidth + step; x += step) {
      const dx = x - px;
      const dy = baseY - py;
      const distanceSquared = dx * dx + dy * dy;
      const influence = Math.exp(-distanceSquared / (2 * radius * radius));
      const wave = Math.sin(x * 0.012 + t * 2.1 + row * 0.36) * 5 + Math.cos(x * 0.005 - t + row * 0.2) * 7;
      const displacement = influence * (dy === 0 ? -1 : Math.sign(dy)) * 44 + influence * wave * 2.2;
      const y = baseY + wave + displacement;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = row % 5 === 0 ? 'rgba(160,160,160,.42)' : '#393939';
    ctx.lineWidth = row % 5 === 0 ? 1.1 : 0.8;
    ctx.stroke();
  }

  ctx.beginPath();
  for (let x = 0; x <= canvasWidth; x += step) {
    const nx = x / canvasWidth;
    const envelope = Math.exp(-Math.pow((nx - pointer.x) * 3.4, 2));
    const y = canvasHeight * 0.5 + Math.sin(nx * 24 + t * 3) * (8 + envelope * 42) + (pointer.y - 0.5) * canvasHeight * 0.25 * envelope;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = '#ffff00';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,0,.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(px, py, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffff00';
  ctx.fillRect(px - 3, py - 3, 6, 6);
}

function animateSignalField(time) {
  animationFrame = 0;
  if (!stageVisible || document.hidden) return;
  drawSignalField(time);
  if (!reducedMotion.matches) animationFrame = requestAnimationFrame(animateSignalField);
}

function ensureSignalAnimation() {
  if (!animationFrame && stageVisible && !document.hidden && !reducedMotion.matches) {
    animationFrame = requestAnimationFrame(animateSignalField);
  }
}

signalStage.addEventListener('pointermove', (event) => {
  const rect = signalStage.getBoundingClientRect();
  targetPointer = {
    x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
    y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
  };
  signalReadout.textContent = `X ${(targetPointer.x * 100).toFixed(1).padStart(4, '0')} / Y ${(targetPointer.y * 100).toFixed(1).padStart(4, '0')}`;
  if (reducedMotion.matches) {
    pointer = { ...targetPointer };
    drawSignalField(0);
  } else {
    ensureSignalAnimation();
  }
});

signalStage.addEventListener('pointerleave', () => {
  targetPointer = { x: 0.64, y: 0.48 };
});

new ResizeObserver(resizeSignalCanvas).observe(signalStage);
new IntersectionObserver((entries) => {
  stageVisible = entries[0].isIntersecting;
  if (stageVisible) ensureSignalAnimation();
}).observe(signalStage);
document.addEventListener('visibilitychange', ensureSignalAnimation);
reducedMotion.addEventListener('change', () => {
  if (animationFrame) cancelAnimationFrame(animationFrame);
  animationFrame = 0;
  drawSignalField(performance.now());
  ensureSignalAnimation();
});

resizeSignalCanvas();
ensureSignalAnimation();
