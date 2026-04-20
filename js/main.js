/**
 * SmartStadium AI – Shared JavaScript Utilities
 * Handles: sidebar, toast notifications, real-time clock, data simulation
 */

const SS = {
  // ── Sidebar ──────────────────────────────────────────────
  initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const hamburger = document.getElementById('hamburger');
    const overlay = document.getElementById('sidebarOverlay');

    if (!sidebar) return;

    hamburger?.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay?.classList.toggle('open');
    });
    overlay?.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay?.classList.remove('open');
    });
  },

  // ── Live Clock ────────────────────────────────────────────
  initClock(elementId) {
    const el = document.getElementById(elementId);
    if (!el) return;
    const update = () => {
      const now = new Date();
      el.textContent = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    };
    update();
    setInterval(update, 1000);
  },

  // ── Toast Notifications ───────────────────────────────────
  initToasts() {
    if (document.getElementById('toastContainer')) return;
    const container = document.createElement('div');
    container.id = 'toastContainer';
    Object.assign(container.style, {
      position: 'fixed', bottom: '20px', right: '20px',
      zIndex: '9999', display: 'flex', flexDirection: 'column',
      gap: '10px', maxWidth: '340px', pointerEvents: 'none'
    });
    document.body.appendChild(container);
  },

  toast(message, type = 'info', duration = 4000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const icons = { info: 'info', success: 'check_circle', warning: 'warning', danger: 'emergency' };
    const colors = {
      info:    { bg: '#E0F2FE', border: '#0EA5E9', color: '#0369A1' },
      success: { bg: '#D1FAE5', border: '#10B981', color: '#059669' },
      warning: { bg: '#FFEDD5', border: '#F97316', color: '#9A3412' },
      danger:  { bg: '#FEE2E2', border: '#EF4444', color: '#DC2626' }
    };
    const c = colors[type] || colors.info;

    const toast = document.createElement('div');
    toast.style.cssText = `
      background:${c.bg}; border:1.5px solid ${c.border}; color:${c.color};
      padding:12px 14px; border-radius:10px; font-size:0.84rem; font-weight:500;
      display:flex; align-items:flex-start; gap:8px; pointer-events:all;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
      animation: slideToastIn 0.3s ease forwards;
      font-family: 'Inter', sans-serif; line-height:1.4;
    `;
    toast.innerHTML = `<span class="material-symbols-outlined" style="flex-shrink:0; font-size:20px;">${icons[type]}</span><span style="flex:1">${message}</span>`;

    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideToastIn { from{transform:translateX(20px);opacity:0} to{transform:translateX(0);opacity:1} }
      @keyframes slideToastOut { from{transform:translateX(0);opacity:1} to{transform:translateX(20px);opacity:0} }
    `;
    if (!document.getElementById('toastStyles')) { style.id = 'toastStyles'; document.head.appendChild(style); }

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = 'slideToastOut 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  // ── Random Helpers ────────────────────────────────────────
  rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; },
  randFloat(min, max, dec = 1) { return parseFloat((Math.random() * (max - min) + min).toFixed(dec)); },
  pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },

  // ── Number Formatting ─────────────────────────────────────
  formatNum(n) {
    if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
    return n.toString();
  },

  // ── Counter Animation ─────────────────────────────────────
  animateCounter(el, target, duration = 1200, suffix = '') {
    if (!el) return;
    const start = parseInt(el.textContent) || 0;
    const range = target - start;
    const startTime = performance.now();
    const update = (time) => {
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(start + range * eased).toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  },

  // ── Progress Bar Update ───────────────────────────────────
  setProgress(trackEl, fillEl, value) {
    const pct = Math.max(0, Math.min(100, value));
    if (fillEl) fillEl.style.width = pct + '%';
    if (trackEl) {
      trackEl.classList.remove('progress-low', 'progress-medium', 'progress-high', 'progress-critical');
      if (pct < 40) trackEl.classList.add('progress-low');
      else if (pct < 70) trackEl.classList.add('progress-medium');
      else if (pct < 90) trackEl.classList.add('progress-high');
      else trackEl.classList.add('progress-critical');
    }
  },

  // ── Status Color ──────────────────────────────────────────
  densityBadge(pct) {
    if (pct < 40) return { cls: 'badge-success', label: 'Low' };
    if (pct < 70) return { cls: 'badge-secondary', label: 'Moderate' };
    if (pct < 90) return { cls: 'badge-warning', label: 'High' };
    return { cls: 'badge-danger', label: 'Critical' };
  },

  // ── Init All ──────────────────────────────────────────────
  init(clockId) {
    this.initSidebar();
    this.initToasts();
    if (clockId) this.initClock(clockId);

    // Global nav badge updater
    this.updateNavBadge();
    setInterval(() => this.updateNavBadge(), 30000);
  },

  updateNavBadge() {
    const badge = document.querySelector('.nav-item-badge');
    if (badge) badge.textContent = this.rand(1, 5);
  }
};

// Expose globally
window.SS = SS;
