/**
 * SmartStadium AI – Crowd Heatmap Engine
 * Renders an animated canvas heatmap over a cricket stadium layout
 */

const Heatmap = (() => {
  let canvas, ctx, animFrame, autoRefresh = true;
  let currentView = 'density';
  let is3DMode = false;
  let container3D, scene, camera, renderer, controls;
  let meshStands = [];

  // Zone definitions: [x%, y%, radiusX%, radiusY%, label, baseDensity]
  const zones = [
    { id: 'north-stand',   label: 'North Stand',    cx: 0.50, cy: 0.12, rx: 0.28, ry: 0.10, base: 88, color: '#EF4444' },
    { id: 'south-stand',   label: 'South Stand',    cx: 0.50, cy: 0.88, rx: 0.28, ry: 0.10, base: 62, color: '#F97316' },
    { id: 'east-stand',    label: 'East Stand',     cx: 0.88, cy: 0.50, rx: 0.10, ry: 0.22, base: 54, color: '#0EA5E9' },
    { id: 'west-stand',    label: 'West Stand',     cx: 0.12, cy: 0.50, rx: 0.10, ry: 0.22, base: 76, color: '#F59E0B' },
    { id: 'gate-d-zone',   label: 'Gate D Concourse', cx: 0.70, cy: 0.82, rx: 0.15, ry: 0.10, base: 97, color: '#7F1D1D' },
    { id: 'gate-b-zone',   label: 'Gate B Concourse', cx: 0.70, cy: 0.18, rx: 0.15, ry: 0.10, base: 73, color: '#F97316' },
    { id: 'food-court-1',  label: 'Food Court N',   cx: 0.37, cy: 0.27, rx: 0.07, ry: 0.07, base: 81, color: '#EF4444' },
    { id: 'food-court-2',  label: 'Food Court S',   cx: 0.63, cy: 0.73, rx: 0.07, ry: 0.07, base: 69, color: '#F97316' },
    { id: 'west-concourse',label: 'West Concourse', cx: 0.22, cy: 0.38, rx: 0.08, ry: 0.12, base: 45, color: '#10B981' },
    { id: 'east-concourse',label: 'East Concourse', cx: 0.78, cy: 0.62, rx: 0.08, ry: 0.12, base: 42, color: '#10B981' },
    { id: 'vip-box',       label: 'VIP Box',        cx: 0.50, cy: 0.36, rx: 0.06, ry: 0.05, base: 38, color: '#10B981' },
    { id: 'media-box',     label: 'Press Box',      cx: 0.50, cy: 0.64, rx: 0.06, ry: 0.04, base: 29, color: '#10B981' },
  ];

  let liveDensities = zones.map(z => z.base);

  function densityToColor(d, alpha = 0.6) {
    // green → yellow → orange → red → dark red
    if (d < 40)       return `rgba(34,197,94,${alpha})`;
    if (d < 60)       return `rgba(234,179,8,${alpha})`;
    if (d < 75)       return `rgba(249,115,22,${alpha})`;
    if (d < 90)       return `rgba(239,68,68,${alpha})`;
    return `rgba(127,29,29,${alpha})`;
  }

  function densityToColorHex(d) {
    if (d < 40) return '#22C55E';
    if (d < 60) return '#EAB308';
    if (d < 75) return '#F97316';
    if (d < 90) return '#EF4444';
    return '#7F1D1D';
  }

  function drawStadiumBase() {
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2;

    // Background
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(0, 0, W, H);

    // Outer stadium boundary
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, W * 0.47, H * 0.46, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Playing field (green)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, W * 0.26, H * 0.25, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#4ADE80';
    ctx.fill();
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Inner circle (dashed)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, W * 0.13, H * 0.13, 0, 0, Math.PI * 2);
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Cricket pitch
    ctx.save();
    ctx.fillStyle = '#D4A76A';
    const pw = W * 0.05, ph = H * 0.28;
    const px = cx - pw / 2, py = cy - ph / 2;
    const r = 4;
    ctx.beginPath();
    ctx.moveTo(px + r, py);
    ctx.lineTo(px + pw - r, py);
    ctx.arcTo(px + pw, py, px + pw, py + r, r);
    ctx.lineTo(px + pw, py + ph - r);
    ctx.arcTo(px + pw, py + ph, px + pw - r, py + ph, r);
    ctx.lineTo(px + r, py + ph);
    ctx.arcTo(px, py + ph, px, py + ph - r, r);
    ctx.lineTo(px, py + r);
    ctx.arcTo(px, py, px + r, py, r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Crease lines
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - pw * 0.6, cy - ph * 0.3); ctx.lineTo(cx + pw * 0.6, cy - ph * 0.3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - pw * 0.6, cy + ph * 0.3); ctx.lineTo(cx + pw * 0.6, cy + ph * 0.3); ctx.stroke();
    ctx.restore();

    // Stand labels
    const labels = [
      { text: 'NORTH STAND', x: cx, y: H * 0.10 },
      { text: 'SOUTH STAND', x: cx, y: H * 0.91 },
    ];
    ctx.save();
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.fillStyle = '#475569';
    ctx.textAlign = 'center';
    labels.forEach(l => { ctx.fillText(l.text, l.x, l.y); });

    ctx.save();
    ctx.translate(W * 0.92, cy);
    ctx.rotate(Math.PI / 2);
    ctx.fillText('EAST STAND', 0, 0);
    ctx.restore();

    ctx.save();
    ctx.translate(W * 0.08, cy);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('WEST STAND', 0, 0);
    ctx.restore();
    ctx.restore();

    drawGateLabels(W, H);
    drawFacilityMarkers(W, H, cx, cy);
  }

  function drawGateLabels(W, H) {
    const gates = [
      { label: 'A', x: 0.50, y: 0.03 },
      { label: 'B', x: 0.72, y: 0.10 },
      { label: 'C', x: 0.93, y: 0.47 },
      { label: 'D', x: 0.72, y: 0.90 },
      { label: 'E', x: 0.50, y: 0.97 },
      { label: 'F', x: 0.28, y: 0.90 },
      { label: 'G', x: 0.07, y: 0.47 },
      { label: 'H', x: 0.28, y: 0.10 },
    ];
    gates.forEach(g => {
      const gx = g.x * W, gy = g.y * H;
      ctx.save();
      ctx.fillStyle = '#4F46E5';
      roundRect(ctx, gx - 12, gy - 10, 24, 20, 4);
      ctx.fill();
      ctx.fillStyle = 'white';
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(g.label, gx, gy);
      ctx.restore();
    });
  }

  function drawFacilityMarkers(W, H, cx, cy) {
    const markers = [
      { emoji: 'fastfood', x: 0.37, y: 0.28 },
      { emoji: 'local_pizza', x: 0.63, y: 0.28 },
      { emoji: 'local_cafe', x: 0.37, y: 0.72 },
      { emoji: 'tapas', x: 0.63, y: 0.72 },
      { emoji: 'wc', x: 0.22, y: 0.42 },
      { emoji: 'wc', x: 0.78, y: 0.58 },
      { emoji: 'emergency', x: 0.50, y: 0.33 },
    ];
    markers.forEach(m => {
      ctx.save();
      ctx.font = '16px "Material Symbols Outlined"';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillText(m.emoji, m.x * W + 1, m.y * H + 1);
      ctx.fillStyle = '#1e293b';
      ctx.fillText(m.emoji, m.x * W, m.y * H);
      ctx.restore();
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  function drawHeatZones() {
    const W = canvas.width, H = canvas.height;

    zones.forEach((zone, i) => {
      const density = liveDensities[i];
      const cx = zone.cx * W, cy = zone.cy * H;
      const rx = zone.rx * W, ry = zone.ry * H;

      // Radial gradient heat blob
      const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry));
      const baseColor = densityToColor(density, 0.7);
      const edgeColor = densityToColor(density, 0.05);
      grd.addColorStop(0, baseColor);
      grd.addColorStop(0.6, densityToColor(density, 0.4));
      grd.addColorStop(1, edgeColor);

      ctx.save();
      ctx.scale(1, ry / rx);
      ctx.beginPath();
      ctx.arc(cx, cy * (rx / ry), rx, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.fill();
      ctx.restore();

      // Density label overlay
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${Math.round(density)}%`, cx, cy);
      ctx.restore();

      // Critical pulse ring
      if (density >= 90) {
        const pulse = (Math.sin(Date.now() / 400) + 1) / 2;
        ctx.save();
        ctx.strokeStyle = `rgba(239,68,68,${0.3 + pulse * 0.5})`;
        ctx.lineWidth = 2 + pulse * 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx + 8 + pulse * 6, ry + 8 + pulse * 6, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    });
  }

  let lastBeat = 0;
  function animate(ts) {
    if (is3DMode && scene) {
      if (controls) controls.update();

      // Smoothly interpolate colors and trigger pulse for > 90
      zones.forEach((zone, i) => {
        const item = meshStands[i];
        if(!item) return;
        const density = liveDensities[i];
        
        item.targetColor.set(densityToColorHex(density));
        item.mesh.material.color.lerp(item.targetColor, 0.05);

        // Pulse logic
        if (density >= 90) {
          const pulse = 1 + (Math.sin(ts / 150) + 1) * 0.1; 
          item.mesh.scale.set(1, pulse, 1); // Pulse up and down vertically
        } else {
          item.mesh.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
        }
      });
      if(renderer && camera) renderer.render(scene, camera);
    } else {
      if (ts - lastBeat > 200) {
        lastBeat = ts;
        if(canvas && ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          drawStadiumBase();
          drawHeatZones();
        }
      }
    }
    animFrame = requestAnimationFrame(animate);
  }

  function init3D() {
    container3D = document.getElementById('threejs-container');
    if (!container3D || typeof THREE === 'undefined') return;

    scene = new THREE.Scene();
    scene.background = null;

    camera = new THREE.PerspectiveCamera(45, container3D.clientWidth / container3D.clientHeight, 0.1, 1000);
    camera.position.set(0, 25, 45);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container3D.clientWidth, container3D.clientHeight);
    container3D.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.05; 
    controls.minDistance = 10;
    controls.maxDistance = 100;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
    dirLight.position.set(20, 40, 20);
    scene.add(dirLight);

    // Build the Stadium Pitch
    const pitchGeo = new THREE.CylinderGeometry(15, 15, 0.2, 64);
    const pitchMat = new THREE.MeshStandardMaterial({ color: 0x4ADE80, roughness: 0.9 });
    const pitch = new THREE.Mesh(pitchGeo, pitchMat);
    pitch.scale.set(1, 1, 0.8);
    pitch.position.y = -0.1;
    scene.add(pitch);

    // Outer ring
    const ringGeo = new THREE.TorusGeometry(16, 0.5, 16, 64);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.scale.set(1, 0.8, 1);
    scene.add(ring);

    // Convert zones to 3D space
    const W_3D = 32; 
    const H_3D = 32 * 0.8;
    
    zones.forEach((zone, i) => {
      const w = zone.rx * W_3D * 2;
      const h = zone.ry * H_3D * 2;
      const x = (zone.cx - 0.5) * W_3D;
      const z = (zone.cy - 0.5) * H_3D;
      
      const depth = 2; // Base height
      let geo;
      if (zone.label.includes('Stand') || zone.label.includes('Zone') || zone.label.includes('Concourse')) {
        geo = new THREE.BoxGeometry(w, depth, h);
      } else {
        geo = new THREE.CylinderGeometry(Math.max(w/2, 0.8), Math.max(w/2, 0.8), depth, 32);
      }
      
      const mat = new THREE.MeshStandardMaterial({ 
        color: new THREE.Color(densityToColorHex(liveDensities[i])),
        transparent: true,
        opacity: 0.85,
        roughness: 0.2,
        metalness: 0.1
      });
      
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, depth/2, z);
      scene.add(mesh);
      
      meshStands.push({ mesh, targetColor: new THREE.Color() });
    });

    const resizeObserver = new ResizeObserver(() => {
      if (container3D.clientWidth > 0 && camera && renderer) {
        camera.aspect = container3D.clientWidth / container3D.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container3D.clientWidth, container3D.clientHeight);
      }
    });
    resizeObserver.observe(container3D);
  }

  function updateDensities() {
    liveDensities = liveDensities.map((d, i) => {
      const nudge = (Math.random() - 0.48) * 3;
      return Math.max(15, Math.min(99, d + nudge));
    });
    renderZoneTable();
    document.getElementById('lastUpdated').textContent = 'just now';
  }

  function renderZoneTable() {
    const container = document.getElementById('zoneTable');
    if (!container) return;
    container.innerHTML = zones.map((z, i) => {
      const d = Math.round(liveDensities[i]);
      const b = SS.densityBadge(d);
      const color = d < 40 ? '#10B981' : d < 70 ? '#F59E0B' : d < 90 ? '#F97316' : '#EF4444';
      return `
        <div class="zone-row">
          <div class="zone-color-dot" style="background:${color}"></div>
          <span class="zone-name" style="font-size:0.8rem">${z.label}</span>
          <span class="badge ${b.cls}" style="font-size:0.63rem">${b.label}</span>
          <span class="zone-count">${d}%</span>
        </div>`;
    }).join('');
  }

  return {
    init() {
      canvas = document.getElementById('heatmapCanvas');
      if (!canvas) return;
      ctx = canvas.getContext('2d');

      // Resize canvas to container
      const resize = () => {
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.width * 0.7;
      };
      resize();
      window.addEventListener('resize', resize);

      renderZoneTable();
      animFrame = requestAnimationFrame(animate);

      setInterval(() => {
        if (autoRefresh) updateDensities();
      }, 5000);
    },

    redraw(view) {
      currentView = view;
    },

    setDimension(dim) {
      if (dim === '3d') {
        is3DMode = true;
        document.getElementById('heatmapCanvas').style.display = 'none';
        if (!scene) init3D();
        document.getElementById('threejs-container').style.display = 'block';
      } else {
        is3DMode = false;
        document.getElementById('heatmapCanvas').style.display = 'block';
        if (container3D) container3D.style.display = 'none';
      }
    },

    setAutoRefresh(val) {
      autoRefresh = val;
    }
  };
})();

document.addEventListener('DOMContentLoaded', () => Heatmap.init());
