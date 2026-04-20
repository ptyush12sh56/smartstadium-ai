/**
 * SmartStadium AI – Food Queue Monitor Logic
 * Handles: stall data, live simulation, filters, pre-order modal
 */

const FoodQueue = (() => {
  const stalls = [
    { id: 1, name: 'Wankhede Burgers',    emoji: '<span class="material-symbols-outlined" style="font-size:24px;">fastfood</span>', location: 'North Court, Level 1', queue: 12, wait: 4,  cap: 25, tags: ['fast', 'snacks'], veg: false, menu: ['Veg Burger ₹180', 'Chicken Burger ₹220', 'Fries ₹100', 'Cold Drink ₹60'] },
    { id: 2, name: 'Mumbai Chai House',   emoji: '<span class="material-symbols-outlined" style="font-size:24px;">local_cafe</span>', location: 'West Stand, Gate G',    queue: 5,  wait: 2,  cap: 20, tags: ['drinks', 'snacks'], veg: true,  menu: ['Cutting Chai ₹30', 'Masala Chai ₹40', 'Samosa ₹50', 'Vada Pav ₹60'] },
    { id: 3, name: 'South Biryani Hub',   emoji: '<span class="material-symbols-outlined" style="font-size:24px;">restaurant</span>', location: 'South Court, Level 1',  queue: 58, wait: 22, cap: 50, tags: ['indian', 'meals'], veg: false, menu: ['Chicken Biryani ₹280', 'Veg Biryani ₹220', 'Dal Tadka ₹160', 'Raita ₹40'] },
    { id: 4, name: 'Pizza Express',       emoji: '<span class="material-symbols-outlined" style="font-size:24px;">local_pizza</span>', location: 'NE Concourse, Level 2', queue: 31, wait: 14, cap: 40, tags: ['fast', 'snacks'], veg: false, menu: ['Margherita ₹320', 'Paneer Pizza ₹360', 'Pasta ₹280', 'Garlic Bread ₹120'] },
    { id: 5, name: 'Fresh Juice Bar',     emoji: '<span class="material-symbols-outlined" style="font-size:24px;">water_drop</span>', location: 'East Stand, Level 1',   queue: 8,  wait: 3,  cap: 18, tags: ['drinks'], veg: true,  menu: ['Fresh Lime ₹80', 'Mango Shake ₹120', 'Coconut Water ₹70', 'Green Smoothie ₹140'] },
    { id: 6, name: 'Tandoor Corner',      emoji: '<span class="material-symbols-outlined" style="font-size:24px;">bakery_dining</span>', location: 'North Court, Level 2',  queue: 43, wait: 18, cap: 45, tags: ['indian', 'meals'], veg: false, menu: ['Butter Naan ₹60', 'Paneer Tikka ₹280', 'Dal Makhni ₹180', 'Lassi ₹90'] },
    { id: 7, name: 'Popcorn & More',      emoji: '<span class="material-symbols-outlined" style="font-size:24px;">tapas</span>', location: 'West Stand, Level 1',   queue: 19, wait: 7,  cap: 30, tags: ['snacks'], veg: true,  menu: ['Salted Popcorn ₹80', 'Cheesy Popcorn ₹100', 'Nacho Chips ₹120', 'Chocolate ₹60'] },
    { id: 8, name: 'Ice Cream Parlour',   emoji: '<span class="material-symbols-outlined" style="font-size:24px;">icecream</span>', location: 'South Court, Gate E',   queue: 14, wait: 5,  cap: 20, tags: ['snacks', 'drinks'], veg: true,  menu: ['Vanilla Cone ₹80', 'Choco Blast ₹120', 'Sundae ₹160', 'Ice Candy ₹40'] },
    { id: 9, name: 'Rolls & Wraps',       emoji: '<span class="material-symbols-outlined" style="font-size:24px;">kebab_dining</span>', location: 'NW Concourse, Level 1', queue: 7,  wait: 3,  cap: 22, tags: ['fast', 'snacks'], veg: false, menu: ['Paneer Roll ₹160', 'Chicken Kathi ₹200', 'Aloo Roll ₹120', 'Egg Roll ₹160'] },
    { id: 10, name: 'Sports Bar Premium', emoji: '<span class="material-symbols-outlined" style="font-size:24px;">sports_bar</span>', location: 'VIP Level, Gate B',      queue: 22, wait: 9,  cap: 35, tags: ['drinks'], veg: false, menu: ['Mocktail ₹180', 'Energy Drink ₹120', 'Premium Water ₹60', 'Cocktail ₹320'] },
    { id: 11, name: 'Chaat Corner',       emoji: '<span class="material-symbols-outlined" style="font-size:24px;">ramen_dining</span>', location: 'South Stand, Level 1',  queue: 38, wait: 16, cap: 40, tags: ['indian', 'snacks'], veg: true,  menu: ['Pani Puri ₹80', 'Bhel Puri ₹100', 'Sev Puri ₹90', 'Masala Puri ₹80'] },
    { id: 12, name: 'Health Zone',        emoji: '<span class="material-symbols-outlined" style="font-size:24px;">eco</span>', location: 'East Stand, Gate C',    queue: 4,  wait: 2,  cap: 15, tags: ['snacks', 'drinks'], veg: true,  menu: ['Caesar Salad ₹180', 'Fruit Bowl ₹140', 'Protein Bar ₹120', 'Smoothie ₹160'] },
  ];

  let activeFilter = 'all';
  let countdownVal = 30;
  let selectedStall = null;

  function statusColor(wait) {
    if (wait <= 5)  return { color: '#10B981', accentColor: '#D1FAE5', cls: 'progress-low',    badge: 'badge-success', label: 'Short Queue' };
    if (wait <= 15) return { color: '#F59E0B', accentColor: '#FEF3C7', cls: 'progress-medium', badge: 'badge-secondary', label: 'Moderate' };
    return          { color: '#EF4444', accentColor: '#FEE2E2', cls: 'progress-high',   badge: 'badge-danger', label: 'Long Queue' };
  }

  function filteredStalls() {
    switch (activeFilter) {
      case 'short':  return stalls.filter(s => s.wait <= 5);
      case 'veg':    return stalls.filter(s => s.veg);
      case 'drinks': return stalls.filter(s => s.tags.includes('drinks'));
      case 'indian': return stalls.filter(s => s.tags.includes('indian'));
      case 'snacks': return stalls.filter(s => s.tags.includes('snacks'));
      default: return stalls;
    }
  }

  function renderStalls() {
    const grid = document.getElementById('stallGrid');
    if (!grid) return;
    const list = filteredStalls();

    grid.innerHTML = list.map(s => {
      const st = statusColor(s.wait);
      const queuePct = Math.min(100, (s.queue / s.cap) * 100);
      return `
        <div class="stall-card" id="stall-${s.id}">
          <div class="stall-card-accent" style="background:${st.color}"></div>
          <div class="stall-card-header">
            <div class="stall-emoji">${s.emoji}</div>
            <div class="stall-info">
              <div class="stall-name">${s.name}</div>
              <div class="stall-location">📍 ${s.location}</div>
              <div class="stall-menu-tags">
                ${s.tags.map(t => `<span class="stall-tag">${t}</span>`).join('')}
                ${s.veg ? '<span class="stall-tag" style="color:#10B981; background:#D1FAE5">🌿 Veg</span>' : ''}
              </div>
            </div>
            <span class="badge ${st.badge}">${st.label}</span>
          </div>

          <div class="stall-metrics">
            <div class="stall-metric">
              <div class="stall-metric-value" id="s${s.id}-wait">${s.wait}</div>
              <div class="stall-metric-label">Min Wait</div>
            </div>
            <div class="stall-metric">
              <div class="stall-metric-value" id="s${s.id}-queue">${s.queue}</div>
              <div class="stall-metric-label">In Queue</div>
            </div>
          </div>

          <div class="progress-wrapper ${st.cls}">
            <div class="progress-labels">
              <span class="progress-label">Queue Load</span>
              <span class="progress-value" id="s${s.id}-pct">${Math.round(queuePct)}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" id="s${s.id}-bar" style="width:${queuePct}%"></div>
            </div>
          </div>

          <div class="stall-card-footer">
            <a href="navigation.html"><button class="btn btn-secondary btn-sm flex-1">🗺️ Navigate</button></a>
            <button class="btn btn-primary btn-sm flex-1" onclick="FoodQueue.openPreorder(${s.id})">📦 Pre-order</button>
          </div>
        </div>`;
    }).join('');

    // Update summary stats
    updateStats();
  }

  function updateStats() {
    const low = stalls.filter(s => s.wait <= 5).length;
    const med = stalls.filter(s => s.wait > 5 && s.wait <= 15).length;
    const high = stalls.filter(s => s.wait > 15).length;
    const el = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
    el('statLow', low); el('statMed', med); el('statHigh', high);
    el('highWaitCount', high);
    el('navBadge', high);
  }

  function tickCountdown() {
    countdownVal--;
    const el = document.getElementById('countdown');
    if (el) el.textContent = countdownVal;
    if (countdownVal <= 0) {
      countdownVal = 30;
      simulateUpdate();
    }
  }

  function simulateUpdate() {
    stalls.forEach(s => {
      const delta = SS.rand(-4, 5);
      s.queue = Math.max(0, s.queue + delta);
      s.wait  = Math.max(1, Math.round(s.queue / 2.8));
      // Update existing DOM without full re-render
      const waitEl = document.getElementById(`s${s.id}-wait`);
      const qEl    = document.getElementById(`s${s.id}-queue`);
      const pctEl  = document.getElementById(`s${s.id}-pct`);
      const barEl  = document.getElementById(`s${s.id}-bar`);
      if (waitEl) waitEl.textContent = s.wait;
      if (qEl) qEl.textContent = s.queue;
      const pct = Math.min(100, Math.round((s.queue / s.cap) * 100));
      if (pctEl) pctEl.textContent = pct + '%';
      if (barEl) barEl.style.width = pct + '%';
    });
    updateStats();
    document.getElementById('lastRefreshTime') && (document.getElementById('lastRefreshTime').textContent = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
    SS.toast('Queue data refreshed', 'success');
  }

  return {
    init() {
      renderStalls();
      setInterval(tickCountdown, 1000);
    },

    filter(type, btn) {
      activeFilter = type;
      document.querySelectorAll('#queueFilters .filter-tag').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderStalls();
    },

    refresh() {
      simulateUpdate();
      countdownVal = 30;
      SS.toast('Data refreshed manually', 'success');
    },

    openPreorder(stallId) {
      selectedStall = stalls.find(s => s.id === stallId);
      if (!selectedStall) return;

      const modal = document.getElementById('preorderModal');
      const title = document.getElementById('modalTitle');
      const items = document.getElementById('modalItems');

      title.textContent = `Pre-order from ${selectedStall.name}`;
      items.innerHTML = selectedStall.menu.map(item => {
        const [name, price] = item.split(' ₹');
        return `
          <div style="display:flex; align-items:center; gap:10px; padding:10px 12px; border:1.5px solid var(--border); border-radius:var(--radius); cursor:pointer; transition:var(--transition)"
               onmouseover="this.style.borderColor='var(--primary)'" onmouseout="this.style.borderColor='var(--border)'">
            <span style="flex:1; font-size:0.85rem; font-weight:500; color:var(--text-primary)">${name}</span>
            <span style="font-weight:700; color:var(--primary)">₹${price}</span>
            <input type="checkbox" style="width:16px; height:16px; accent-color:var(--primary)" />
          </div>`;
      }).join('');

      modal.style.display = 'flex';
    },

    placeOrder() {
      const modal = document.getElementById('preorderModal');
      modal.style.display = 'none';
      const stall = selectedStall;
      if (!stall) return;

      // Animate queue drop
      stall.queue = Math.max(0, stall.queue - 1);
      const el = document.getElementById('statPreorders');
      if (el) el.textContent = parseInt(el.textContent) + 1;

      SS.toast(`🛒 Order placed at ${stall.name}! Ready in ~${stall.wait} min at Express Lane.`, 'success', 6000);
    }
  };
})();

document.addEventListener('DOMContentLoaded', () => FoodQueue.init());
