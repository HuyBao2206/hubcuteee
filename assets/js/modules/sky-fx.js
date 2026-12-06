/* Sky FX — một canvas duy nhất cho mọi hạt của bầu trời:
 * tuyết, cánh đào/mai, lá vàng, bong bóng, đom đóm, ánh sao, bụi nắng, sao băng, dơi, tim pixel.
 * Sprite vẽ sẵn một lần → mỗi khung hình chỉ là drawImage. Tự dừng khi tab ẩn hoặc không còn hạt.
 * Hạt "có không gian": trôi ngược khi cuộn trang, né nhẹ con trỏ. */
import { env } from './utils.js';

const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];
const DPR = () => Math.min(window.devicePixelRatio || 1, env.mobile ? 1.25 : 1.5);

function sprite(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = Math.ceil(size);
  const g = c.getContext('2d');
  draw(g, size);
  return c;
}
const radial = (g, s, stops) => {
  const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  stops.forEach(([o, c]) => gr.addColorStop(o, c));
  g.fillStyle = gr;
  g.fillRect(0, 0, s, s);
};

/* ——————————— Sprite ——————————— */
const SPR = {
  snow(light) {
    const dot = sprite(32, (g, s) => radial(g, s, light
      ? [[0, '#ffffff'], [0.3, 'rgba(255,255,255,1)'], [0.42, 'rgba(128,148,182,.85)'], [0.62, 'rgba(128,148,182,.3)'], [1, 'rgba(128,148,182,0)']]
      : [[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,255,255,.85)'], [0.55, 'rgba(220,232,255,.28)'], [1, 'rgba(220,232,255,0)']]));
    const crystal = sprite(48, (g, s) => {
      g.translate(s / 2, s / 2);
      g.strokeStyle = light ? 'rgba(120,140,172,.9)' : 'rgba(255,255,255,.92)';
      g.lineWidth = 1.6; g.lineCap = 'round';
      if (!light) { g.shadowColor = 'rgba(200,220,255,.9)'; g.shadowBlur = 6; }
      for (let i = 0; i < 6; i++) {
        g.rotate(TAU / 6);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s * 0.4);
        g.moveTo(0, -s * 0.22); g.lineTo(-s * 0.09, -s * 0.31);
        g.moveTo(0, -s * 0.22); g.lineTo(s * 0.09, -s * 0.31);
        g.stroke();
      }
    });
    return { dot, crystal };
  },
  petals(light) {
    const sakura = (c1, c2) => sprite(40, (g, s) => {
      g.translate(s / 2, s / 2);
      const gr = g.createLinearGradient(0, -s * 0.42, 0, s * 0.42);
      gr.addColorStop(0, c1); gr.addColorStop(1, c2);
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(0, s * 0.42);
      g.bezierCurveTo(-s * 0.42, s * 0.12, -s * 0.3, -s * 0.36, -s * 0.07, -s * 0.4);
      g.lineTo(0, -s * 0.3);
      g.lineTo(s * 0.07, -s * 0.4);
      g.bezierCurveTo(s * 0.3, -s * 0.36, s * 0.42, s * 0.12, 0, s * 0.42);
      g.fill();
      if (light) { g.strokeStyle = 'rgba(190,90,120,.35)'; g.lineWidth = 1; g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 0.8;
      g.beginPath(); g.moveTo(0, s * 0.34); g.lineTo(0, -s * 0.18); g.stroke();
    });
    const mai = sprite(48, (g, s) => {
      g.translate(s / 2, s / 2);
      for (let i = 0; i < 5; i++) {
        g.save(); g.rotate((i * TAU) / 5);
        const gr = g.createLinearGradient(0, 0, 0, -s * 0.46);
        gr.addColorStop(0, '#f3a91c'); gr.addColorStop(0.5, '#ffd84a'); gr.addColorStop(1, '#fff0a8');
        g.fillStyle = gr;
        g.beginPath(); g.ellipse(0, -s * 0.24, s * 0.13, s * 0.22, 0, 0, TAU); g.fill();
        if (light) { g.strokeStyle = 'rgba(180,120,20,.4)'; g.lineWidth = 1; g.stroke(); }
        g.restore();
      }
      g.fillStyle = '#d9661f'; g.beginPath(); g.arc(0, 0, s * 0.08, 0, TAU); g.fill();
      g.fillStyle = '#7a3a12';
      for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; g.beginPath(); g.arc(Math.cos(a) * s * 0.12, Math.sin(a) * s * 0.12, 1.1, 0, TAU); g.fill(); }
    });
    const maiPetal = sprite(28, (g, s) => {
      g.translate(s / 2, s / 2);
      const gr = g.createLinearGradient(0, s * 0.4, 0, -s * 0.4);
      gr.addColorStop(0, '#f2ad1f'); gr.addColorStop(1, '#ffe887');
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(0, 0, s * 0.22, s * 0.4, 0, 0, TAU); g.fill();
      if (light) { g.strokeStyle = 'rgba(180,120,20,.4)'; g.lineWidth = 1; g.stroke(); }
    });
    return [sakura('#ffe3ea', '#f59ab4'), sakura('#fff0f4', '#f7b6c8'), sakura('#ffd6e1', '#ee7f9f'), mai, maiPetal, maiPetal];
  },
  leaves(light) {
    const leaf = (c1, c2, shape) => sprite(48, (g, s) => {
      g.translate(s / 2, s / 2);
      const gr = g.createLinearGradient(-s * 0.4, -s * 0.4, s * 0.4, s * 0.4);
      gr.addColorStop(0, c1); gr.addColorStop(1, c2);
      g.fillStyle = gr;
      g.beginPath();
      if (shape === 'ginkgo') {
        g.moveTo(0, s * 0.42);
        g.lineTo(-s * 0.04, s * 0.06);
        g.bezierCurveTo(-s * 0.46, -s * 0.06, -s * 0.4, -s * 0.36, -s * 0.2, -s * 0.38);
        g.quadraticCurveTo(-s * 0.04, -s * 0.28, 0, -s * 0.36);
        g.quadraticCurveTo(s * 0.04, -s * 0.28, s * 0.2, -s * 0.38);
        g.bezierCurveTo(s * 0.4, -s * 0.36, s * 0.46, -s * 0.06, s * 0.04, s * 0.06);
        g.closePath();
      } else if (shape === 'maple') {
        const pts = [[0, -0.46], [0.1, -0.2], [0.34, -0.3], [0.24, -0.06], [0.44, 0.02], [0.2, 0.12], [0.24, 0.3], [0.04, 0.2], [0, 0.44], [-0.04, 0.2], [-0.24, 0.3], [-0.2, 0.12], [-0.44, 0.02], [-0.24, -0.06], [-0.34, -0.3], [-0.1, -0.2]];
        pts.forEach(([x, y], i) => (i ? g.lineTo(x * s, y * s) : g.moveTo(x * s, y * s)));
        g.closePath();
      } else {
        g.moveTo(0, -s * 0.44);
        g.bezierCurveTo(s * 0.32, -s * 0.2, s * 0.26, s * 0.24, 0, s * 0.42);
        g.bezierCurveTo(-s * 0.26, s * 0.24, -s * 0.32, -s * 0.2, 0, -s * 0.44);
      }
      g.fill();
      if (light) { g.strokeStyle = 'rgba(110,60,10,.35)'; g.lineWidth = 1; g.stroke(); }
      g.strokeStyle = 'rgba(90,45,8,.45)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(0, s * 0.44); g.lineTo(0, -s * 0.2); g.stroke();
    });
    return [leaf('#ffd36e', '#d68a1c', 'ginkgo'), leaf('#f6c04e', '#c4651e', 'maple'), leaf('#ffcf6b', '#b9792a', 'oval'), leaf('#e9a73a', '#a9481c', 'maple'), leaf('#f9e08a', '#d4a12e', 'ginkgo')];
  },
  bubble(light) {
    return sprite(64, (g, s) => {
      const c = s / 2, r = s * 0.46;
      const fill = g.createRadialGradient(c - r * 0.3, c - r * 0.35, r * 0.05, c, c, r);
      fill.addColorStop(0, light ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.22)');
      fill.addColorStop(0.7, light ? 'rgba(170,215,235,.12)' : 'rgba(150,210,255,.05)');
      fill.addColorStop(0.92, light ? 'rgba(80,150,190,.45)' : 'rgba(170,220,255,.38)');
      fill.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = fill; g.beginPath(); g.arc(c, c, r, 0, TAU); g.fill();
      const rim = g.createLinearGradient(0, 0, s, s);
      rim.addColorStop(0, light ? 'rgba(90,160,200,.75)' : 'rgba(160,230,255,.8)');
      rim.addColorStop(0.5, light ? 'rgba(170,120,200,.55)' : 'rgba(230,180,255,.55)');
      rim.addColorStop(1, light ? 'rgba(90,190,170,.7)' : 'rgba(170,255,220,.7)');
      g.strokeStyle = rim; g.lineWidth = s * 0.03; g.beginPath(); g.arc(c, c, r - 1, 0, TAU); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.9)';
      g.beginPath(); g.ellipse(c - r * 0.42, c - r * 0.42, r * 0.16, r * 0.08, -0.8, 0, TAU); g.fill();
    });
  },
  glow(color, size = 32) {
    return sprite(size, (g, s) => radial(g, s, [[0, '#ffffff'], [0.12, color], [0.4, color.replace(/[\d.]+\)$/, '.28)')], [1, color.replace(/[\d.]+\)$/, '0)')]]));
  },
  star4(light) {
    return sprite(64, (g, s) => {
      g.translate(s / 2, s / 2);
      const halo = g.createRadialGradient(0, 0, 0, 0, 0, s * 0.3);
      halo.addColorStop(0, light ? 'rgba(200,150,60,.35)' : 'rgba(255,240,200,.55)');
      halo.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = halo; g.fillRect(-s / 2, -s / 2, s, s);
      g.fillStyle = light ? '#b98a3c' : '#fff6dc';
      g.beginPath();
      const R = s * 0.48, r = s * 0.06;
      for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8 - Math.PI / 2; const rr = i % 2 ? r : R; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      g.closePath(); g.fill();
    });
  },
  bokeh() {
    return sprite(64, (g, s) => radial(g, s, [[0, 'rgba(255,214,150,.55)'], [0.62, 'rgba(255,190,120,.32)'], [0.8, 'rgba(255,210,150,.42)'], [0.9, 'rgba(255,200,140,.12)'], [1, 'rgba(255,200,140,0)']]));
  },
  heart(color) {
    const map = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
    const px = 4;
    return sprite(px * 8, (g) => {
      map.forEach((row, y) => [...row].forEach((ch, x) => {
        if (ch !== 'X') return;
        g.fillStyle = color; g.fillRect(x * px + px / 2, y * px + px, px, px);
      }));
      g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(px * 1.5, px * 2, px, px);
    });
  },
  bat(light, frames = 6) {
    return Array.from({ length: frames }, (_, i) => sprite(64, (g, s) => {
      const k = Math.sin((i / frames) * TAU);
      g.translate(s / 2, s / 2);
      if (!light) { g.shadowColor = 'rgba(255,150,80,.75)'; g.shadowBlur = 7; }
      g.fillStyle = light ? '#1b1622' : '#120d18';
      const wy = -s * 0.2 * k, tip = s * 0.42;
      g.beginPath();
      g.moveTo(0, -s * 0.04);
      g.quadraticCurveTo(-s * 0.16, wy - s * 0.08, -tip, wy);
      g.quadraticCurveTo(-s * 0.32, wy + s * 0.08, -s * 0.28, wy + s * 0.12);
      g.quadraticCurveTo(-s * 0.2, wy + s * 0.04, -s * 0.16, wy * 0.4 + s * 0.12);
      g.quadraticCurveTo(-s * 0.1, s * 0.06, 0, s * 0.1);
      g.quadraticCurveTo(s * 0.1, s * 0.06, s * 0.16, wy * 0.4 + s * 0.12);
      g.quadraticCurveTo(s * 0.2, wy + s * 0.04, s * 0.28, wy + s * 0.12);
      g.quadraticCurveTo(s * 0.32, wy + s * 0.08, tip, wy);
      g.quadraticCurveTo(s * 0.16, wy - s * 0.08, 0, -s * 0.04);
      g.fill();
      g.beginPath(); g.ellipse(0, s * 0.02, s * 0.06, s * 0.1, 0, 0, TAU); g.fill();
      g.beginPath(); g.moveTo(-s * 0.05, -s * 0.06); g.lineTo(-s * 0.035, -s * 0.13); g.lineTo(-s * 0.01, -s * 0.07);
      g.moveTo(s * 0.05, -s * 0.06); g.lineTo(s * 0.035, -s * 0.13); g.lineTo(s * 0.01, -s * 0.07); g.fill();
    }));
  },
};

/* ——————————— Hệ hạt ——————————— */
// Hạt rơi: tuyết · cánh hoa · lá. Có chiều sâu (z), lật 3D bằng cos(), gió nhẹ đổi chiều.
function fallers(w, kind, count) {
  const ps = [];
  const sp = kind === 'snow' ? SPR.snow(w.light) : kind === 'petals' ? SPR.petals(w.light) : SPR.leaves(w.light);
  const spawn = (p, init) => {
    p.z = rand(0.35, 1);
    p.x = rand(-20, w.W + 20);
    p.y = init ? rand(-w.H * 0.1, w.H) : rand(-70, -12);
    if (kind === 'snow') {
      p.crystal = p.z > 0.82 && Math.random() < 0.35;
      p.s = (p.crystal ? rand(12, 18) : rand(5, 9.5)) * p.z * (w.light ? 1.3 : 1);
      p.vy = rand(26, 52) * (0.45 + p.z * 0.6);
      p.amp = rand(8, 26); p.a = 0.3 + 0.65 * p.z;
    } else {
      p.img = pick(sp);
      p.s = (kind === 'leaves' ? rand(16, 26) : rand(10, 16)) * (0.55 + p.z * 0.5);
      p.vy = (kind === 'leaves' ? rand(34, 62) : rand(28, 50)) * (0.5 + p.z * 0.55);
      p.amp = rand(26, 64); p.a = 0.62 + 0.38 * p.z;
    }
    p.sw = rand(0.5, 1.3); p.ph = rand(0, TAU);
    p.rot = rand(0, TAU); p.vr = rand(-1.4, 1.4);
    p.flip = rand(0, TAU); p.vf = rand(1.6, 3.6);
    return p;
  };
  for (let i = 0; i < count; i++) ps.push(spawn({}, true));
  return {
    update(dt) {
      const f = w.float;
      for (const p of ps) {
        p.ph += p.sw * dt * (f > 1 ? 0.75 : 1);
        p.y += (p.vy / f) * dt - w.scrollDy * p.z * 0.4;
        p.x += (Math.sin(p.ph) * p.amp * p.sw * f * 0.9 + w.wind * (0.4 + p.z)) * dt;
        p.rot += p.vr * dt * (f > 1 ? 0.7 : 1);
        p.flip += p.vf * dt * (f > 1 ? 0.6 : 1);
        if (w.px > -1) {
          const dx = p.x - w.px, dy = p.y - w.py, d2 = dx * dx + dy * dy;
          if (d2 < 9000) { const d = Math.sqrt(d2) || 1, k = (1 - d / 95) * 160 * dt; p.x += (dx / d) * k; p.y += (dy / d) * k * 0.6; }
        }
        // cuộn xuống → hạt trôi lên khỏi mép trên và đi vào lại từ mép dưới
        if (p.y < -90) p.y = w.H + rand(0, 30);
        if (p.y > w.H + 40 || p.x < -90 || p.x > w.W + 90) spawn(p, false);
      }
    },
    draw(g, d) {
      for (const p of ps) {
        g.globalAlpha = p.a;
        if (kind === 'snow') {
          const img = p.crystal ? sp.crystal : sp.dot, s = p.s;
          if (p.crystal) {
            const c = Math.cos(p.rot) * d, sn = Math.sin(p.rot) * d;
            g.setTransform(c, sn, -sn, c, p.x * d, p.y * d);
            g.drawImage(img, -s / 2, -s / 2, s, s);
          } else {
            g.setTransform(d, 0, 0, d, 0, 0);
            g.drawImage(img, p.x - s / 2, p.y - s / 2, s, s);
          }
        } else {
          const sx = Math.cos(p.flip), c = Math.cos(p.rot) * d, sn = Math.sin(p.rot) * d;
          g.setTransform(c * sx, sn * sx, -sn, c, p.x * d, p.y * d);
          g.drawImage(p.img, -p.s / 2, -p.s / 2, p.s, p.s);
        }
      }
    },
  };
}

// Bong bóng mùa hè: nổi lên, lắc lư, lấp lánh viền cầu vồng.
function bubbles(w, count) {
  const img = SPR.bubble(w.light);
  const ps = [];
  const spawn = (p, init) => {
    p.z = rand(0.3, 1);
    p.r = rand(5, 17) * p.z;
    p.x = rand(0, w.W);
    p.y = init ? rand(0, w.H) : w.H + rand(10, 60);
    p.vy = rand(18, 42) * (0.5 + p.z * 0.6);
    p.ph = rand(0, TAU); p.sw = rand(0.8, 1.8); p.amp = rand(10, 26);
    p.a = 0.45 + 0.5 * p.z;
    return p;
  };
  for (let i = 0; i < count; i++) ps.push(spawn({}, true));
  return {
    update(dt) {
      for (const p of ps) {
        p.ph += p.sw * dt;
        p.y -= (p.vy / w.float) * dt + w.scrollDy * p.z * 0.4;
        p.x += Math.cos(p.ph) * p.amp * dt * w.float;
        if (p.y > w.H + 80) p.y -= w.H + 140;
        if (p.y < -40) spawn(p, false);
      }
    },
    draw(g, d) {
      g.setTransform(d, 0, 0, d, 0, 0);
      for (const p of ps) {
        g.globalAlpha = p.a;
        const s = p.r * 2 * (1 + Math.sin(p.ph * 2) * 0.03);
        g.drawImage(img, p.x - s / 2, p.y - s / 2, s, s * (1 - Math.sin(p.ph * 2) * 0.03));
      }
    },
  };
}

// Đom đóm: lượn theo nhiều sóng sin chồng nhau, chớp sáng chậm.
function fireflies(w, count) {
  const imgs = [SPR.glow('rgba(232,255,150,1)'), SPR.glow('rgba(255,214,120,1)')];
  const ps = Array.from({ length: count }, () => ({
    x: rand(0, w.W), y: rand(w.H * 0.25, w.H), img: pick(imgs),
    a1: rand(0, TAU), a2: rand(0, TAU), f1: rand(0.15, 0.4), f2: rand(0.3, 0.7), sp: rand(14, 30),
    blink: rand(0.25, 0.6), bp: rand(0, TAU), s: rand(14, 24),
  }));
  return {
    update(dt, t) {
      for (const p of ps) {
        const sp = p.sp / w.float;
        p.x += (Math.cos(t * p.f1 + p.a1) + Math.cos(t * p.f2 * 1.7 + p.a2) * 0.5) * sp * dt;
        p.y += (Math.sin(t * p.f2 + p.a2) + Math.sin(t * p.f1 * 1.3 + p.a1) * 0.5) * sp * 0.7 * dt - w.scrollDy * 0.25;
        if (p.x < -30) p.x = w.W + 20; else if (p.x > w.W + 30) p.x = -20;
        if (p.y < -30) p.y = w.H + 20; else if (p.y > w.H + 30) p.y = -20;
      }
    },
    draw(g, d, t) {
      g.setTransform(d, 0, 0, d, 0, 0);
      g.globalCompositeOperation = 'lighter';
      for (const p of ps) {
        const b = Math.max(0, Math.sin(t * p.blink * TAU * 0.5 + p.bp));
        g.globalAlpha = 0.12 + 0.88 * b * b * b;
        g.drawImage(p.img, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      }
      g.globalCompositeOperation = 'source-over';
    },
  };
}

// Ánh sao lấp lánh: sao bốn cánh bừng lên rồi tắt ở vị trí ngẫu nhiên.
function sparkles(w, rate) {
  const img = SPR.star4(w.light);
  const ps = [];
  let acc = 0;
  return {
    update(dt) {
      acc += dt * rate;
      while (acc > 1) { acc -= 1; if (ps.length < 7) ps.push({ x: rand(0, w.W), y: rand(0, w.H * 0.85), t: 0, life: rand(1.2, 2.2), s: rand(10, 22), r: rand(0, 0.8) }); }
      for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; p.t += dt / w.float; p.y -= w.scrollDy * 0.15; if (p.t > p.life) ps.splice(i, 1); }
    },
    draw(g, d) {
      for (const p of ps) {
        const k = Math.sin((p.t / p.life) * Math.PI), s = p.s * k, rot = p.r + p.t * 0.6;
        g.globalAlpha = k;
        const c = Math.cos(rot) * d, sn = Math.sin(rot) * d;
        g.setTransform(c, sn, -sn, c, p.x * d, p.y * d);
        g.drawImage(img, -s / 2, -s / 2, s, s);
      }
    },
  };
}

// Bụi nắng hoàng hôn: đốm sáng mờ (bokeh) bay lên thật chậm.
function motes(w, count) {
  const img = SPR.bokeh();
  const ps = [];
  const spawn = (p, init) => Object.assign(p, { x: rand(0, w.W), y: init ? rand(0, w.H) : w.H + 30, s: rand(10, 34), vy: rand(6, 16), ph: rand(0, TAU), a: rand(0.25, 0.7) });
  for (let i = 0; i < count; i++) ps.push(spawn({}, true));
  return {
    update(dt) {
      for (const p of ps) {
        p.ph += dt * 0.6;
        p.y -= (p.vy / w.float) * dt + w.scrollDy * 0.3 * (p.s / 34);
        p.x += Math.sin(p.ph) * 8 * dt * w.float;
        if (p.y < -40) spawn(p, false);
        if (p.y > w.H + 60) p.y -= w.H + 90;
      }
    },
    draw(g, d) {
      g.setTransform(d, 0, 0, d, 0, 0);
      g.globalCompositeOperation = 'lighter';
      for (const p of ps) { g.globalAlpha = p.a * (0.65 + Math.sin(p.ph * 1.7) * 0.35); g.drawImage(img, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); }
      g.globalCompositeOperation = 'source-over';
    },
  };
}

// Sao băng: thỉnh thoảng một vệt sáng chéo qua bầu trời.
function shooting(w, every = [5, 12]) {
  const head = SPR.glow('rgba(220,235,255,1)', 24);
  let next = rand(1.5, 4), s = null;
  return {
    update(dt) {
      if (!s) {
        next -= dt;
        if (next <= 0) {
          const dir = Math.random() < 0.5 ? -1 : 1, ang = rand(0.32, 0.6);
          s = { x: rand(w.W * 0.15, w.W * 0.85), y: rand(w.H * 0.02, w.H * 0.32), vx: Math.cos(ang) * dir, vy: Math.sin(ang), sp: rand(900, 1400), len: rand(130, 240), t: 0, life: rand(0.65, 1) };
          next = rand(every[0], every[1]);
        }
        return;
      }
      s.t += dt;
      s.x += s.vx * s.sp * dt; s.y += s.vy * s.sp * dt;
      if (s.t > s.life) s = null;
    },
    draw(g, d) {
      if (!s) return;
      const k = Math.sin((s.t / s.life) * Math.PI);
      g.setTransform(d, 0, 0, d, 0, 0);
      const tx = s.x - s.vx * s.len, ty = s.y - s.vy * s.len;
      const gr = g.createLinearGradient(s.x, s.y, tx, ty);
      gr.addColorStop(0, `rgba(255,255,255,${0.95 * k})`);
      gr.addColorStop(0.3, `rgba(200,220,255,${0.45 * k})`);
      gr.addColorStop(1, 'rgba(200,220,255,0)');
      g.globalAlpha = 1; g.strokeStyle = gr; g.lineWidth = 1.6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(tx, ty); g.stroke();
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = k;
      g.drawImage(head, s.x - 12, s.y - 12, 24, 24);
      g.globalCompositeOperation = 'source-over';
    },
  };
}

// Dơi Halloween: từng đàn nhỏ vỗ cánh bay ngang màn hình.
function bats(w) {
  const frames = SPR.bat(w.light);
  const ps = [];
  let next = rand(0.8, 2.5);
  return {
    update(dt) {
      next -= dt;
      if (next <= 0) {
        next = rand(7, 13);
        const dir = Math.random() < 0.5 ? 1 : -1, y0 = rand(w.H * 0.1, w.H * 0.45), n = (rand(3, env.mobile ? 4 : 6)) | 0, sp = rand(170, 260);
        for (let i = 0; i < n; i++) ps.push({ x: dir > 0 ? -60 - i * rand(30, 70) : w.W + 60 + i * rand(30, 70), y: y0 + rand(-50, 50), vx: dir * sp * rand(0.85, 1.15), ph: rand(0, TAU), amp: rand(16, 40), f: rand(9, 13), s: rand(20, 34), fl: rand(0, TAU) });
      }
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.x += p.vx * dt; p.ph += dt * 2.2; p.fl += p.f * dt; p.y -= w.scrollDy * 0.3;
        if ((p.vx > 0 && p.x > w.W + 80) || (p.vx < 0 && p.x < -80)) ps.splice(i, 1);
      }
    },
    draw(g, d) {
      g.setTransform(d, 0, 0, d, 0, 0);
      g.globalAlpha = 0.92;
      for (const p of ps) {
        const img = frames[((p.fl / TAU) * frames.length | 0) % frames.length];
        g.drawImage(img, p.x - p.s / 2, p.y + Math.sin(p.ph) * p.amp - p.s / 2, p.s, p.s);
      }
    },
  };
}

// Tim pixel Valentine: chạm/bấm ở đâu, tim bay lên từ đó.
function hearts(w) {
  const imgs = [SPR.heart('#ff4f7b'), SPR.heart('#ff8fab'), SPR.heart('#e8c27a'), SPR.heart('#ff6f91')];
  const ps = [];
  return {
    burst(x, y) {
      const n = (rand(6, 10)) | 0;
      for (let i = 0; i < n; i++) ps.push({ x: x + rand(-8, 8), y: y + rand(-6, 6), vx: rand(-50, 50), vy: rand(-170, -80), t: 0, life: rand(1.2, 2.1), s: rand(14, 26), ph: rand(0, TAU), img: pick(imgs) });
    },
    update(dt) {
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.t += dt; p.ph += dt * 5;
        p.vy += 26 * dt; p.vx *= 0.985;
        p.x += (p.vx + Math.sin(p.ph) * 18) * dt; p.y += p.vy * dt * (1 / w.float) - w.scrollDy;
        if (p.t > p.life) ps.splice(i, 1);
      }
    },
    draw(g, d) {
      g.setTransform(d, 0, 0, d, 0, 0);
      g.imageSmoothingEnabled = false;
      for (const p of ps) {
        const k = p.t / p.life, pop = Math.min(1, p.t * 6), s = Math.round(p.s * (0.6 + 0.4 * pop) * (1 - k * 0.25));
        g.globalAlpha = 1 - k * k;
        g.drawImage(p.img, Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s);
      }
      g.imageSmoothingEnabled = true;
    },
    get alive() { return ps.length > 0; },
  };
}

/* ——————————— Bộ máy ——————————— */
export function createSky() {
  const canvas = document.createElement('canvas');
  canvas.className = 'sky-fx';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const g = canvas.getContext('2d');
  const w = { W: 0, H: 0, light: false, float: 1, wind: 0, scrollDy: 0, px: -1, py: -1 };
  let d = 1, systems = [], heartSys = null, raf = 0, last = 0, lastY = scrollY;

  const resize = () => {
    const nw = innerWidth, nh = innerHeight;
    // bỏ qua dao động chiều cao do thanh địa chỉ di động co giãn
    if (nw === w.W && Math.abs(nh - w.H) < 120 && w.W) return;
    d = DPR(); w.W = nw; w.H = nh;
    canvas.width = Math.round(nw * d); canvas.height = Math.round(nh * d);
  };
  resize();
  addEventListener('resize', resize, { passive: true });

  const busy = () => systems.some((s) => s.ambient) || (heartSys && heartSys.alive);
  const frame = (now) => {
    raf = 0;
    if (document.hidden) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    const y = scrollY;
    w.scrollDy = Math.max(-90, Math.min(90, y - lastY));
    lastY = y;
    const t = now / 1000;
    w.wind = Math.sin(t * 0.13) * 14 + Math.sin(t * 0.051 + 1.3) * 10;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of systems) { s.update(dt, t); s.draw(g, d, t); }
    if (busy()) raf = requestAnimationFrame(frame);
    else { last = 0; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); }
  };
  const wake = () => { if (!raf && !document.hidden && busy()) { lastY = scrollY; raf = requestAnimationFrame(frame); } };
  document.addEventListener('visibilitychange', () => { last = 0; wake(); });

  if (env.finePointer) {
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { w.px = e.clientX; w.py = e.clientY; } }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => { w.px = -1; });
  }
  const onTap = (e) => {
    if (!heartSys || e.button > 0) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    heartSys.burst(e.clientX, e.clientY);
    wake();
  };
  addEventListener('pointerdown', onTap, { passive: true });

  /** set({ list: ['snow', ...], light, float, density }) — dựng lại các hệ hạt */
  function set({ list = [], light = false, float = 1, density = 1 } = {}) {
    w.light = light; w.float = float;
    const k = density * (env.mobile ? 0.55 : 1) * (env.lowPower ? 0.65 : 1);
    const n = (base) => Math.max(3, Math.round(base * k));
    heartSys = null;
    systems = list.map((name) => {
      let s;
      switch (name) {
        case 'snow': s = fallers(w, 'snow', n(95)); break;
        case 'petals': s = fallers(w, 'petals', n(30)); break;
        case 'leaves': s = fallers(w, 'leaves', n(22)); break;
        case 'bubbles': s = bubbles(w, n(26)); break;
        case 'fireflies': s = fireflies(w, n(16)); break;
        case 'sparkles': s = sparkles(w, 0.9 * Math.min(1, k + 0.3)); break;
        case 'motes': s = motes(w, n(20)); break;
        case 'shooting': s = shooting(w); break;
        case 'bats': s = bats(w); break;
        case 'hearts': s = heartSys = hearts(w); return s;
        default: return null;
      }
      s.ambient = true;
      return s;
    }).filter(Boolean);
    canvas.classList.toggle('is-light', light);
    wake();
  }
  return { set, canvas };
}

/* ——————————— Pháo hoa (Giao thừa · mùng 1) ——————————— */
export function fireworks({ duration = 5000, light = false } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'fw-fx';
  canvas.setAttribute('aria-hidden', 'true');
  const veil = document.createElement('div');
  veil.className = 'fw-veil' + (light ? ' is-light' : '');
  veil.setAttribute('aria-hidden', 'true');
  document.body.append(veil, canvas);
  const g = canvas.getContext('2d');
  const d = DPR(), W = innerWidth, H = innerHeight;
  canvas.width = Math.round(W * d); canvas.height = Math.round(H * d);
  requestAnimationFrame(() => veil.classList.add('is-on'));

  const PAL = [['#fff1c4', '#ffcf6e'], ['#ffe0ea', '#ff7a9a'], ['#e8f6ff', '#8fd0ff'], ['#f3e6ff', '#b993ff'], ['#e9fff4', '#7fe8b8'], ['#ffffff', '#ffd9a0']];
  const glows = new Map();
  const glow = (c) => { if (!glows.has(c)) glows.set(c, sprite(24, (q, s) => radial(q, s, [[0, '#ffffff'], [0.18, c], [0.45, c + '55'], [1, c + '00']]))); return glows.get(c); };
  const rockets = [], sparks = [];
  const count = env.mobile ? 7 : 10;
  const schedule = Array.from({ length: count }, (_, i) => (i / count) * (duration / 1000 - 1.3) + rand(0, 0.25));

  const burst = (x, y, pal) => {
    const type = pick(['peony', 'peony', 'ring', 'willow', 'crossette']);
    const n = Math.round((type === 'ring' ? 56 : rand(90, 130)) * (env.mobile ? 0.7 : 1));
    const base = rand(230, 340) * Math.min(1.15, Math.max(0.62, W / 1300));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rand(-0.05, 0.05);
      const sp = type === 'ring' ? base : base * Math.pow(Math.random(), 0.45);
      sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: type === 'willow' ? rand(1.8, 2.6) : rand(1, 1.7), c: Math.random() < 0.25 ? pal[0] : pal[1], drag: type === 'willow' ? 0.94 : 0.965, gr: type === 'willow' ? 55 : 80, glit: type === 'crossette' || Math.random() < 0.2, s: rand(5, 9) });
    }
    sparks.push({ x, y, vx: 0, vy: 0, t: 0, life: 0.35, c: '#ffffff', drag: 1, gr: 0, flash: true, s: 120 });
  };

  let raf = 0, last = 0, t0 = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const frame = (now) => {
    if (reduced.matches) { end(); return; }
    if (!t0) t0 = now;
    const t = (now - t0) / 1000, dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    while (schedule.length && schedule[0] <= t) {
      schedule.shift();
      const pal = pick(PAL), x = rand(W * 0.14, W * 0.86);
      rockets.push({ x, y: H + 10, sx: x, ty: rand(H * 0.12, H * 0.42), t: 0, T: rand(0.85, 1.15), pal, wob: rand(-18, 18) });
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'destination-out';
    g.globalAlpha = 0.22;
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.globalCompositeOperation = 'lighter';
    g.setTransform(d, 0, 0, d, 0, 0);
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.t += dt;
      const k = Math.min(1, r.t / r.T), e = 1 - Math.pow(1 - k, 3);
      r.y = H + 10 + (r.ty - H - 10) * e;
      r.x = r.sx + Math.sin(k * Math.PI) * r.wob;
      g.globalAlpha = 0.9;
      g.drawImage(glow(r.pal[1]), r.x - 6, r.y - 6, 12, 12);
      if (Math.random() < 0.7) sparks.push({ x: r.x + rand(-1, 1), y: r.y + 4, vx: rand(-12, 12), vy: rand(20, 60), t: 0, life: rand(0.3, 0.55), c: '#ffd9a0', drag: 0.94, gr: 40, s: rand(3, 5) });
      if (k >= 1) { rockets.splice(i, 1); burst(r.x, r.y, r.pal); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.t += dt;
      if (p.t > p.life) { sparks.splice(i, 1); continue; }
      const k = p.t / p.life;
      if (p.flash) { g.globalAlpha = (1 - k) * 0.35; g.drawImage(glow('#fff3d6'), p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); continue; }
      const dr = Math.pow(p.drag, dt * 60);
      p.vx *= dr; p.vy = p.vy * dr + p.gr * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      let a = 1 - k * k;
      if (p.glit && k > 0.45) a *= Math.random() < 0.5 ? 1 : 0.15;
      g.globalAlpha = a;
      g.drawImage(glow(p.c), p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    g.globalCompositeOperation = 'source-over';
    if (t < duration / 1000 || sparks.length || rockets.length) raf = requestAnimationFrame(frame);
    else end();
  };
  let ended = false;
  const end = () => {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(raf);
    veil.classList.remove('is-on');
    canvas.classList.add('is-done');
    setTimeout(() => { veil.remove(); canvas.remove(); }, 1400);
  };
  raf = requestAnimationFrame(frame);
  // an toàn: không bao giờ treo quá 9 giây
  setTimeout(end, duration + 4000);
  return end;
}
