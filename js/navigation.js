/**
 * SmartStadium AI – Navigation Page Logic
 * Handles: destination search, route display, category filtering, marker interaction
 */

const NavPage = (() => {
  const destinations = [
    { id: 'gate-a', cat: 'gate',     icon: '<span class="material-symbols-outlined">meeting_room</span>', name: 'Gate A',            detail: 'North Entry · Ground Level', dist: '320m', steps: ['Head north along the main concourse','Pass the VIP entrance on your left','Gate A is directly ahead — scan your ticket'] },
    { id: 'gate-b', cat: 'gate',     icon: '<span class="material-symbols-outlined">meeting_room</span>', name: 'Gate B',            detail: 'NE Entry · Ground Level',    dist: '480m', steps: ['Take the East concourse corridor','Walk past Food Court N','Continue to the North-East corner — Gate B is signed'] },
    { id: 'gate-c', cat: 'gate',     icon: '<span class="material-symbols-outlined">meeting_room</span>', name: 'Gate C',            detail: 'East Entry · Ground Level',  dist: '540m', steps: ['Head east on Level 1 concourse','Take the ramp down at Sector E3','Gate C is at the base of the ramp'] },
    { id: 'gate-d', cat: 'gate',     icon: '<span class="material-symbols-outlined" style="color:var(--danger)">warning</span>', name: 'Gate D ⚠️',         detail: 'SE Entry · CONGESTED',      dist: '610m', steps: ['⚠️ Gate D is currently congested','Consider using Gate E instead','If proceeding: walk south-east along outer concourse'] },
    { id: 'gate-e', cat: 'gate',     icon: '<span class="material-symbols-outlined">meeting_room</span>', name: 'Gate E',            detail: 'South Entry · Ground Level', dist: '520m', steps: ['Head south along the central walkway','Pass the south food court','Gate E is at the end of the walkway'] },
    { id: 'gate-f', cat: 'gate',     icon: '<span class="material-symbols-outlined">meeting_room</span>', name: 'Gate F',            detail: 'SW Entry · Low Traffic ✅',  dist: '490m', steps: ['Take the west concourse south','Walk past washroom block W2','Gate F is at the south-west corner — very short queue'] },
    { id: 'gate-g', cat: 'gate',     icon: '<span class="material-symbols-outlined">meeting_room</span>', name: 'Gate G',            detail: 'West Entry · Ground Level',  dist: '380m', steps: ['Walk west along Level 1','Follow signs to West Stand','Gate G is at the bottom of the west ramp'] },
    { id: 'gate-h', cat: 'gate',     icon: '<span class="material-symbols-outlined">meeting_room</span>', name: 'Gate H',            detail: 'NW Entry · Ground Level',   dist: '360m', steps: ['Head north-west along the concourse','Gate H is adjacent to the press box entrance','Show your ticket at the scanner'] },
    { id: 'food-1', cat: 'food',     icon: '<span class="material-symbols-outlined">fastfood</span>', name: 'Food Court North',  detail: 'Burgers · Pizza · Snacks · Level 1', dist: '210m', steps: ['Walk north on the main concourse','Turn right at the VIP entrance sign','Food Court North is on your left — 3 min wait'] },
    { id: 'food-2', cat: 'food',     icon: '<span class="material-symbols-outlined">local_pizza</span>', name: 'Food Court NE',     detail: 'Indian Snacks · Beverages',  dist: '350m', steps: ['East concourse, stay straight','Look for the orange food court banners','Food Court NE is marked — 12 min wait'] },
    { id: 'food-3', cat: 'food',     icon: '<span class="material-symbols-outlined">local_cafe</span>', name: 'Beverage Court SW', detail: 'Drinks · Ice Cream · Level 1', dist: '290m', steps: ['Head south on the west concourse','Pass washroom block W3','Beverage court is on your right'] },
    { id: 'food-4', cat: 'food',     icon: '<span class="material-symbols-outlined">tapas</span>', name: 'Food Court SE',     detail: 'Street Food · Biryani',      dist: '420m', steps: ['South concourse, turn east at Sector S2','Follow food court signs','SE food court is adjacent to Gate D concourse — 20 min wait'] },
    { id: 'wc-1',   cat: 'washroom', icon: '<span class="material-symbols-outlined">wc</span>', name: 'Washroom West 1',   detail: 'West Stand · Level 1 · Low occupancy', dist: '140m', steps: ['Head west on Level 1','Washroom block is on your right past the ramp','Estimated wait: 2 minutes'] },
    { id: 'wc-2',   cat: 'washroom', icon: '<span class="material-symbols-outlined">wc</span>', name: 'Washroom East 2',   detail: 'East Stand · Level 1',       dist: '300m', steps: ['Walk east along the main concourse','Take the Level 1 ramp','Washroom block E2 is signed on your right'] },
    { id: 'wc-3',   cat: 'washroom', icon: '<span class="material-symbols-outlined">wc</span>', name: 'Washroom West 2',   detail: 'West Stand · Lower · 94% ⚠️', dist: '160m', steps: ['⚠️ This block is 94% occupied','Consider Washroom West 1 instead','If proceeding: walk west then down Level 0 ramp'] },
    { id: 'wc-4',   cat: 'washroom', icon: '<span class="material-symbols-outlined">wc</span>', name: 'Washroom East 1',   detail: 'East Stand · Upper Level',   dist: '320m', steps: ['Take east concourse walkway','Go to upper level via escalator E2','Washroom block is at the top — short queue'] },
    { id: 'first-aid', cat: 'firstaid', icon: '<span class="material-symbols-outlined">emergency</span>', name: 'First Aid Centre', detail: 'Central Hub · All Sections',  dist: '180m', steps: ['Walk to the central hub (VIP level)','Look for the red cross signage','First aid is staffed 24/7 — ring call bell if unattended'] },
  ];

  let activeCategory = 'all';
  let activeDestId = null;
  let isAccessible = false;

  function filteredDests() {
    return activeCategory === 'all' ? destinations :
      destinations.filter(d => d.cat === activeCategory);
  }

  function renderDestList(list) {
    const container = document.getElementById('destList');
    if (!container) return;
    const dests = list || filteredDests();

    container.innerHTML = dests.length === 0
      ? `<div class="empty-state"><div style="font-size:2rem;margin-bottom:8px;display:flex;justify-content:center"><span class="material-symbols-outlined" style="font-size:40px">search_off</span></div><div class="text-sm text-muted">No matches found</div></div>`
      : dests.map(d => `
        <div class="dest-item ${d.id === activeDestId ? 'selected' : ''}" onclick="NavPage.selectDest('${d.id}')">
          <div class="dest-icon">${d.icon}</div>
          <div style="flex:1">
            <div class="dest-name">${d.name}</div>
            <div class="dest-detail">${d.detail}</div>
          </div>
          <div class="dest-dist">${d.dist}</div>
        </div>`).join('');
  }

  function showRoute(dest) {
    const card = document.getElementById('directionsCard');
    const summary = document.getElementById('directionSummary');
    const steps = document.getElementById('directionSteps');
    if (!card) return;

    card.style.display = 'block';
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    const accessLabel = isAccessible ? ' (Accessible route)' : '';
    summary.innerHTML = `<strong>${dest.name}</strong> · ${dest.dist} · ~${Math.ceil(parseInt(dest.dist) / 80)} min${accessLabel}`;

    steps.innerHTML = dest.steps.map((s, i) => `
      <div class="dir-step">
        <div class="step-num">${i + 1}</div>
        <span>${s}</span>
      </div>`).join('');

    // Animate the route path on SVG
    drawRouteOnMap(dest);
  }

  function drawRouteOnMap(dest) {
    const path = document.getElementById('routePath');
    const markerMap = {
      'gate-a':    [400, 60],  'gate-b': [600, 110], 'gate-c': [762, 299],
      'gate-d':    [600, 512], 'gate-e': [400, 562], 'gate-f': [212, 512],
      'gate-g':    [42, 299],  'gate-h': [212, 110],
      'food-1':    [297, 215], 'food-2': [503, 215], 'food-3': [297, 385], 'food-4': [503, 385],
      'wc-1':      [178, 248], 'wc-2': [622, 352],   'wc-3': [178, 352],  'wc-4': [622, 248],
      'first-aid': [400, 215],
    };
    const target = markerMap[dest.id];
    if (!path || !target) return;

    const mx = 400, my = 310; // user position
    const tx = target[0], ty = target[1];
    const cpx = (mx + tx) / 2 + SS.rand(-40, 40);
    const cpy = (my + ty) / 2 + SS.rand(-40, 40);

    path.setAttribute('d', `M ${mx},${my} Q ${cpx},${cpy} ${tx},${ty}`);
    path.style.opacity = '1';

    // Highlight the selected marker
    document.querySelectorAll('.nav-marker circle, .nav-marker rect').forEach(el => {
      el.style.filter = '';
    });
  }

  return {
    init() {
      renderDestList();
    },

    selectDest(id) {
      activeDestId = id;
      const dest = destinations.find(d => d.id === id);
      if (!dest) return;
      renderDestList();
      showRoute(dest);
      SS.toast(`Route to ${dest.name} — ${dest.dist} away`, 'info');
    },

    clearRoute() {
      activeDestId = null;
      const path = document.getElementById('routePath');
      if (path) path.style.opacity = '0';
      const card = document.getElementById('directionsCard');
      if (card) card.style.display = 'none';
      renderDestList();
    },

    filterCategory(cat, btn) {
      activeCategory = cat;
      activeDestId = null;
      document.querySelectorAll('#navFilters .filter-tag').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      this.clearRoute();
      renderDestList();
    },

    search(query) {
      if (!query.trim()) { renderDestList(); return; }
      const q = query.toLowerCase();
      const results = destinations.filter(d =>
        d.name.toLowerCase().includes(q) ||
        d.detail.toLowerCase().includes(q) ||
        d.cat.includes(q)
      );
      renderDestList(results);
    },

    toggleAccessible() {
      isAccessible = !isAccessible;
      SS.toast(isAccessible ? 'Accessible routes enabled ♿' : 'Standard routes restored', 'info');
    },

    zoomIn() {
      const svg = document.getElementById('stadiumSvg');
      const s = parseFloat(svg.dataset.scale || 1) + 0.15;
      svg.dataset.scale = s;
      svg.style.transform = `scale(${s})`;
      svg.style.transformOrigin = 'center center';
    },
    zoomOut() {
      const svg = document.getElementById('stadiumSvg');
      const s = Math.max(0.6, parseFloat(svg.dataset.scale || 1) - 0.15);
      svg.dataset.scale = s;
      svg.style.transform = `scale(${s})`;
      svg.style.transformOrigin = 'center center';
    },
    resetZoom() {
      const svg = document.getElementById('stadiumSvg');
      svg.dataset.scale = 1;
      svg.style.transform = 'scale(1)';
    },
  };
})();

document.addEventListener('DOMContentLoaded', () => NavPage.init());
