/* (주인공)의 전설 — 1단계
 * 기획: 안매버 팀(변준형, 박성준) · 제작 도움: 푸르이든
 * 탑뷰 2D 픽셀 RPG. 시작 마을 + 슬라임 들판, 조이스틱·공격·점프·검기, HP·스태미나, 4분 낮밤, 이름+비밀번호 저장.
 */
'use strict';
(function () {
  const VERSION = 'v1.01';
  const $ = (s) => document.querySelector(s);

  // ================================================================
  // 1. 지도
  // ================================================================
  const TILE = 16, MW = 64, MH = 48;
  const T = { GRASS: 0, PATH: 1, WATER: 2, TREE: 3, ROOF: 4, WALL: 5, FENCE: 6, FLOWER: 7, STONE: 8,
    DOOR: 9, ROCK: 10, WELL: 11, WINDOW: 12, BARREL: 13, SIGN: 14 };
  const SOLID = new Set([T.WATER, T.TREE, T.ROOF, T.WALL, T.FENCE, T.ROCK, T.WELL, T.DOOR, T.WINDOW, T.BARREL, T.SIGN]);
  const VIL = { x0: 4, y0: 6, x1: 28, y1: 40 };           // 마을 울타리(타일 좌표)
  const WARP = { x: 16 * TILE + 8, y: 23 * TILE + 8 };     // 고장 난 이동기
  const START = { x: 16 * TILE + 8, y: 26 * TILE + 12 };
  const CYCLE = 480;                                        // 낮 240초 + 밤 240초

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const map = new Uint8Array(MW * MH);
  const baseMap = new Uint8Array(MW * MH);   // 장식(표지판·통 등) 아래 바닥
  const signs = [];
  const lights = [];                          // 밤에 빛나는 곳

  const getT = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH) ? T.TREE : map[y * MW + x];
  const setT = (x, y, t) => { if (x >= 0 && y >= 0 && x < MW && y < MH) map[y * MW + x] = t; };
  const fillT = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) setT(x, y, t); };
  const setDeco = (x, y, t) => { baseMap[y * MW + x] = getT(x, y) === T.STONE ? T.STONE : T.GRASS; setT(x, y, t); };

  function buildMap() {
    const r = rng(20261204);
    map.fill(T.GRASS); baseMap.fill(T.GRASS);
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      if (x < 2 || y < 2 || x >= MW - 2 || y >= MH - 2) { setT(x, y, T.TREE); continue; }
      if (x >= VIL.x0 - 1 && x <= VIL.x1 + 1 && y >= VIL.y0 - 1 && y <= VIL.y1 + 1) continue;
      const v = r();
      if (v < 0.07) setT(x, y, T.TREE); else if (v < 0.09) setT(x, y, T.ROCK); else if (v < 0.12) setT(x, y, T.FLOWER);
    }
    const pond = (cx, cy, rx, ry) => {
      for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry; if (dx * dx + dy * dy <= 1) setT(x, y, T.WATER);
      }
    };
    pond(46, 12, 6, 4); pond(51, 36, 5, 3);

    for (let y = VIL.y0; y <= VIL.y1; y++) for (let x = VIL.x0; x <= VIL.x1; x++) {
      const edge = x === VIL.x0 || x === VIL.x1 || y === VIL.y0 || y === VIL.y1;
      setT(x, y, edge ? T.FENCE : (r() < 0.05 ? T.FLOWER : T.GRASS));
    }
    fillT(12, 22, 48, 24, T.PATH);     // 동쪽 길 (들판으로)
    fillT(15, 8, 17, 45, T.PATH);      // 남북 길
    fillT(12, 19, 20, 27, T.STONE);    // 광장

    [[6, 9], [21, 9], [6, 31], [21, 31]].forEach(([hx, hy]) => {
      fillT(hx, hy, hx + 4, hy + 2, T.ROOF);
      fillT(hx, hy + 3, hx + 4, hy + 4, T.WALL);
      setT(hx + 1, hy + 3, T.WINDOW); setT(hx + 3, hy + 3, T.WINDOW); setT(hx + 2, hy + 4, T.DOOR);
      const dx = hx + 2, dy = hy + 5;
      if (dx < 15) fillT(dx, dy, 14, dy, T.PATH); else fillT(18, dy, dx, dy, T.PATH);
    });
    setDeco(11, 17, T.WELL);
    setDeco(11, 13, T.BARREL); setDeco(26, 13, T.BARREL); setDeco(26, 14, T.BARREL); setDeco(11, 35, T.BARREL);

    signs.length = 0;
    signs.push({ tx: 30, ty: 21, lines: ['[표지판] 동쪽: 슬라임 들판', '슬라임이 살고 있어요. 조심하세요!', '마을 안으로 돌아오면 HP가 조금씩 차고, 자동으로 저장돼요.'] });
    signs.push({ tx: 19, ty: 20, lines: ['[표지판] 마을 광장', '가운데에 있는 것은 고장 난 순간이동 장치(이동기)예요.'] });
    signs.push({ tx: 18, ty: 42, lines: ['[표지판] 남쪽 숲길', '나무가 쓰러져 길이 막혀 있어요. 다음 단계에서 열릴 거예요.'] });
    signs.forEach((s) => setDeco(s.tx, s.ty, T.SIGN));
    fillT(15, 44, 17, 45, T.TREE);    // 남쪽 길 끝은 막힘
  }

  const inVillagePx = (x, y) => x > VIL.x0 * TILE && x < (VIL.x1 + 1) * TILE && y > VIL.y0 * TILE && y < (VIL.y1 + 1) * TILE;

  // ---------- 지도 그리기(한 번만) ----------
  const mapCanvas = document.createElement('canvas');
  mapCanvas.width = MW * TILE; mapCanvas.height = MH * TILE;

  function pcircle(g, ox, oy, cx, cy, rad, col) {
    g.fillStyle = col;
    for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++)
      for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        if (dx * dx + dy * dy <= rad * rad) g.fillRect(ox + x, oy + y, 1, 1);
      }
  }
  function speckle(g, px, py, r, n, cols) {
    for (let i = 0; i < n; i++) { g.fillStyle = cols[(r() * cols.length) | 0]; g.fillRect(px + ((r() * 16) | 0), py + ((r() * 16) | 0), 1, 1); }
  }

  function drawBase(g, b, px, py, r, x, y) {
    if (b === T.GRASS) {
      g.fillStyle = '#5aa04a'; g.fillRect(px, py, 16, 16);
      speckle(g, px, py, r, 12, ['#4c8f3e', '#6cb556', '#4c8f3e']);
      if (r() < 0.35) { const tx = px + ((r() * 13) | 0) + 1, ty = py + ((r() * 12) | 0) + 2; g.fillStyle = '#3f7d34'; g.fillRect(tx, ty, 1, 2); g.fillRect(tx + 2, ty + 1, 1, 1); }
    } else if (b === T.PATH) {
      g.fillStyle = '#c9a46c'; g.fillRect(px, py, 16, 16);
      speckle(g, px, py, r, 14, ['#b8935c', '#d8b67e', '#a8844f']);
    } else if (b === T.STONE) {
      g.fillStyle = '#bdb6a6'; g.fillRect(px, py, 16, 16);
      g.fillStyle = '#9d9686';
      for (let row = 0; row < 4; row++) {
        g.fillRect(px, py + row * 4, 16, 1);
        const off = (row + y) % 2 ? 4 : 0;
        for (let cx = off; cx < 16; cx += 8) g.fillRect(px + cx, py + row * 4, 1, 4);
      }
      speckle(g, px, py, r, 6, ['#cfc8b8', '#a9a291']);
    } else if (b === T.WATER) {
      g.fillStyle = '#3c7fc6'; g.fillRect(px, py, 16, 16);
      for (let i = 0; i < 3; i++) { g.fillStyle = '#5a9ad8'; g.fillRect(px + ((r() * 12) | 0), py + ((r() * 15) | 0), 3, 1); }
      g.fillStyle = '#9cc8ee';
      if (getT(x, y - 1) !== T.WATER) g.fillRect(px, py, 16, 1);
      if (getT(x, y + 1) !== T.WATER) g.fillRect(px, py + 15, 16, 1);
      if (getT(x - 1, y) !== T.WATER) g.fillRect(px, py, 1, 16);
      if (getT(x + 1, y) !== T.WATER) g.fillRect(px + 15, py, 1, 16);
    }
  }

  function drawWall(g, px, py, x, y) {
    g.fillStyle = '#dcc79c'; g.fillRect(px, py, 16, 16);
    g.fillStyle = '#c9b387';
    for (let i = 0; i < 4; i++) g.fillRect(px + ((x * 7 + i * 5) % 14), py + 3 + i * 3, 3, 1);
    g.fillStyle = '#6e4a2a';
    if (getT(x - 1, y) !== T.WALL && getT(x - 1, y) !== T.WINDOW && getT(x - 1, y) !== T.DOOR) g.fillRect(px, py, 2, 16);
    if (getT(x + 1, y) !== T.WALL && getT(x + 1, y) !== T.WINDOW && getT(x + 1, y) !== T.DOOR) g.fillRect(px + 14, py, 2, 16);
    if (getT(x, y - 1) === T.ROOF) { g.fillStyle = '#9d855a'; g.fillRect(px, py, 16, 2); }
    if (getT(x, y + 1) !== T.WALL && getT(x, y + 1) !== T.DOOR) { g.fillStyle = '#8c7a58'; g.fillRect(px, py + 15, 16, 1); }
  }

  function drawTop(g, t, px, py, r, x, y) {
    switch (t) {
      case T.TREE: {
        g.fillStyle = '#6b4423'; g.fillRect(px + 7, py + 11, 2, 5);
        for (let yy = 0; yy < 14; yy++) for (let xx = 0; xx < 16; xx++) {
          const d = Math.hypot(xx + 0.5 - 8, yy + 0.5 - 6.5);
          if (d <= 6.6) {
            let c = '#2f7a35';
            if (Math.hypot(xx + 0.5 - 6, yy + 0.5 - 4.5) < 3) c = '#3f9440';
            else if (d > 5 && yy > 8) c = '#235e29';
            g.fillStyle = c; g.fillRect(px + xx, py + yy, 1, 1);
          } else if (d <= 7.4) { g.fillStyle = '#163a1a'; g.fillRect(px + xx, py + yy, 1, 1); }
        }
        break;
      }
      case T.ROCK:
        for (let yy = 0; yy < 16; yy++) for (let xx = 0; xx < 16; xx++) {
          const dx = (xx + 0.5 - 8) / 6, dy = (yy + 0.5 - 10) / 4.6, d = dx * dx + dy * dy;
          if (d <= 1) { g.fillStyle = (dx < -0.1 && dy < -0.1) ? '#b3b3bb' : (dy > 0.5 ? '#76767e' : '#93939b'); g.fillRect(px + xx, py + yy, 1, 1); }
          else if (d <= 1.35) { g.fillStyle = '#4a4a52'; g.fillRect(px + xx, py + yy, 1, 1); }
        }
        break;
      case T.FLOWER:
        for (let i = 0; i < 3; i++) {
          const fx = px + 2 + ((r() * 11) | 0), fy = py + 2 + ((r() * 11) | 0);
          g.fillStyle = ['#ff7aa8', '#ffffff', '#ffd84a', '#b98cff'][(r() * 4) | 0];
          g.fillRect(fx - 1, fy, 3, 1); g.fillRect(fx, fy - 1, 1, 3);
          g.fillStyle = '#ffe9a0'; g.fillRect(fx, fy, 1, 1);
        }
        break;
      case T.ROOF: {
        g.fillStyle = '#b8532e'; g.fillRect(px, py, 16, 16);
        for (let row = 0; row < 4; row++) {
          g.fillStyle = '#8f3d20'; g.fillRect(px, py + row * 4 + 3, 16, 1);
          const off = row % 2 ? 2 : 6;
          for (let cx = off; cx < 16; cx += 8) g.fillRect(px + cx, py + row * 4, 1, 3);
          g.fillStyle = '#d06a40'; g.fillRect(px + ((row * 5 + x * 3) % 12), py + row * 4, 3, 1);
        }
        g.fillStyle = '#6e2c16';
        if (getT(x, y - 1) !== T.ROOF) g.fillRect(px, py, 16, 2);
        if (getT(x - 1, y) !== T.ROOF) g.fillRect(px, py, 1, 16);
        if (getT(x + 1, y) !== T.ROOF) g.fillRect(px + 15, py, 1, 16);
        if (getT(x, y + 1) !== T.ROOF) { g.fillStyle = '#5a2412'; g.fillRect(px, py + 14, 16, 2); }
        break;
      }
      case T.WALL: drawWall(g, px, py, x, y); break;
      case T.WINDOW:
        drawWall(g, px, py, x, y);
        g.fillStyle = '#6e4a2a'; g.fillRect(px + 3, py + 4, 10, 9);
        g.fillStyle = '#3a5470'; g.fillRect(px + 4, py + 5, 8, 7);
        g.fillStyle = '#6e4a2a'; g.fillRect(px + 7, py + 5, 2, 7); g.fillRect(px + 4, py + 8, 8, 1);
        g.fillStyle = '#7fa6c8'; g.fillRect(px + 4, py + 5, 2, 1);
        lights.push({ x: px + 8, y: py + 9, r: 34, a: 0.9, warm: true });
        break;
      case T.DOOR:
        drawWall(g, px, py, x, y);
        g.fillStyle = '#4e2e14'; g.fillRect(px + 3, py + 1, 10, 15);
        g.fillStyle = '#7a4a22'; g.fillRect(px + 4, py + 2, 8, 14);
        g.fillStyle = '#5e3816'; g.fillRect(px + 6, py + 2, 1, 14); g.fillRect(px + 9, py + 2, 1, 14);
        g.fillStyle = '#e0c060'; g.fillRect(px + 10, py + 9, 1, 1);
        break;
      case T.FENCE: {
        const isF = (t2) => t2 === T.FENCE;
        const hor = isF(getT(x - 1, y)) || isF(getT(x + 1, y));
        const ver = isF(getT(x, y - 1)) || isF(getT(x, y + 1));
        g.fillStyle = '#9b6b3b';
        if (hor) { g.fillRect(px, py + 6, 16, 2); g.fillRect(px, py + 10, 16, 2); g.fillStyle = '#6e4824'; g.fillRect(px, py + 8, 16, 1); g.fillRect(px, py + 12, 16, 1); }
        g.fillStyle = '#9b6b3b';
        if (ver) { g.fillRect(px + 5, py, 2, 16); g.fillRect(px + 9, py, 2, 16); g.fillStyle = '#6e4824'; g.fillRect(px + 7, py, 1, 16); }
        g.fillStyle = '#8a5a2e'; g.fillRect(px + 5, py + 3, 6, 11);
        g.fillStyle = '#b07a44'; g.fillRect(px + 5, py + 3, 6, 2);
        g.fillStyle = '#4e3018'; g.fillRect(px + 5, py + 13, 6, 1);
        break;
      }
      case T.WELL:
        pcircle(g, px, py, 8, 8.5, 7, '#5a5a62');
        pcircle(g, px, py, 8, 8.5, 6, '#9a9aa2');
        pcircle(g, px, py, 8, 8.5, 4, '#2d5f9a');
        g.fillStyle = '#5a9ad8'; g.fillRect(px + 6, py + 7, 2, 1);
        break;
      case T.BARREL:
        g.fillStyle = '#3e2410'; g.fillRect(px + 3, py + 2, 10, 13);
        g.fillStyle = '#8a5a2e'; g.fillRect(px + 4, py + 3, 8, 11);
        g.fillStyle = '#a87240'; g.fillRect(px + 4, py + 3, 8, 2);
        g.fillStyle = '#55555c'; g.fillRect(px + 4, py + 6, 8, 1); g.fillRect(px + 4, py + 11, 8, 1);
        break;
      case T.SIGN:
        g.fillStyle = '#4e3018'; g.fillRect(px + 7, py + 9, 2, 7);
        g.fillStyle = '#5a3a1a'; g.fillRect(px + 1, py + 2, 14, 9);
        g.fillStyle = '#c09a60'; g.fillRect(px + 2, py + 3, 12, 7);
        g.fillStyle = '#7a5a30'; g.fillRect(px + 4, py + 5, 8, 1); g.fillRect(px + 4, py + 7, 6, 1);
        break;
    }
  }

  const FULL = new Set([T.ROOF, T.WALL, T.WINDOW, T.DOOR]);
  function renderMap() {
    const g = mapCanvas.getContext('2d');
    const r = rng(777);
    lights.length = 0;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const t = getT(x, y), px = x * TILE, py = y * TILE;
      if (!FULL.has(t)) {
        let b = t;
        if (!(t === T.GRASS || t === T.PATH || t === T.STONE || t === T.WATER)) b = baseMap[y * MW + x];
        drawBase(g, b, px, py, r, x, y);
      }
      drawTop(g, t, px, py, r, x, y);
    }
    lights.push({ x: WARP.x, y: WARP.y, r: 44, a: 0.8, warp: true });
  }

  const MM = 3;
  const mmBase = document.createElement('canvas');
  function renderMinimap() {
    mmBase.width = MW * MM; mmBase.height = MH * MM;
    const g = mmBase.getContext('2d');
    const col = { [T.GRASS]: '#5aa04a', [T.PATH]: '#d2b07a', [T.WATER]: '#3c7fc6', [T.TREE]: '#25622c', [T.ROOF]: '#c0603a',
      [T.WALL]: '#d8c49a', [T.WINDOW]: '#d8c49a', [T.DOOR]: '#d8c49a', [T.FENCE]: '#8a6a40', [T.FLOWER]: '#6cb556',
      [T.STONE]: '#bcb5a5', [T.ROCK]: '#8f8f96', [T.WELL]: '#9a9aa2', [T.BARREL]: '#8a5a2e', [T.SIGN]: '#c09a60' };
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { g.fillStyle = col[getT(x, y)] || '#5aa04a'; g.fillRect(x * MM, y * MM, MM, MM); }
    g.fillStyle = '#b080ff'; g.fillRect(16 * MM - 1, 23 * MM - 1, MM + 2, MM + 2);
  }

  // ================================================================
  // 2. 캐릭터 그림
  // ================================================================
  function addOutline(c) {
    const g = c.getContext('2d'); const W = c.width, H = c.height;
    const id = g.getImageData(0, 0, W, H); const a = id.data; const mark = [];
    const filled = (x, y) => x >= 0 && y >= 0 && x < W && y < H && a[(y * W + x) * 4 + 3] > 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (a[i + 3]) continue;
      if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) mark.push(i);
    }
    for (const i of mark) { a[i] = 29; a[i + 1] = 19; a[i + 2] = 13; a[i + 3] = 255; }
    g.putImageData(id, 0, 0);
  }
  function makeSprite(w, h, fn) {
    const c = document.createElement('canvas'); c.width = w + 2; c.height = h + 2;
    const g = c.getContext('2d');
    const R = (x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x + 1, y + 1, ww, hh); };
    fn(R); addOutline(c); return c;
  }

  const C = { hair: '#1c1c24', hairL: '#3b3b4c', skin: '#f1c597', skinD: '#dfa97c', eye: '#6b3e1c', shine: '#fff4e0',
    brow: '#2a1a14', shirt: '#e8dcc0', shirtD: '#cbbb96', pants: '#6f5a36', patch: '#9a5f3a', cuff: '#d8c9a3',
    boot: '#7a4a1e', sole: '#4f3018', belt: '#4a2e18', buckle: '#b9b9c2', strap: '#5e3d1e', bag: '#a0703a', bagD: '#7d5228', mouth: '#c98a68' };

  function legs(R, f) {
    const L = f === 1 ? -1 : 0, Rr = f === 2 ? -1 : 0;
    R(4, 17 + L, 3, 1, C.pants); R(4, 18 + L, 3, 1, C.cuff); R(4, 19 + L, 3, 2, C.boot); R(4, 20 + L, 3, 1, C.sole);
    R(9, 17 + Rr, 3, 1, C.pants); R(9, 18 + Rr, 3, 1, C.cuff); R(9, 19 + Rr, 3, 2, C.boot); R(9, 20 + Rr, 3, 1, C.sole);
  }
  function heroDown(R, f) {
    R(3, 0, 2, 1, C.hair); R(7, 0, 2, 1, C.hair); R(11, 0, 2, 1, C.hair); R(2, 1, 12, 1, C.hair);
    R(1, 2, 14, 3, C.hair); R(5, 2, 3, 1, C.hairL); R(10, 3, 2, 1, C.hairL);
    R(3, 5, 10, 5, C.skin); R(4, 9, 8, 1, C.skinD);
    R(1, 5, 2, 4, C.hair); R(13, 5, 2, 4, C.hair);
    R(3, 5, 10, 1, C.hair); R(3, 6, 1, 1, C.hair); R(6, 6, 2, 1, C.hair); R(9, 6, 1, 1, C.hair); R(12, 6, 1, 1, C.hair);
    R(4, 7, 2, 1, C.brow); R(10, 7, 2, 1, C.brow);
    R(4, 8, 2, 2, C.eye); R(10, 8, 2, 2, C.eye); R(4, 8, 1, 1, C.shine); R(10, 8, 1, 1, C.shine);
    R(7, 9, 2, 1, C.mouth);
    R(4, 10, 8, 4, C.shirt); R(4, 13, 8, 1, C.shirtD);
    R(3, 10, 1, 2, C.shirt); R(12, 10, 1, 2, C.shirt); R(3, 12, 1, 2, C.skin); R(12, 12, 1, 2, C.skin);
    R(5, 10, 1, 1, C.strap); R(6, 11, 1, 1, C.strap); R(7, 12, 1, 1, C.strap); R(8, 12, 1, 1, C.strap); R(9, 13, 1, 1, C.strap);
    R(4, 14, 8, 1, C.belt); R(7, 14, 2, 1, C.buckle);
    R(11, 13, 3, 3, C.bag); R(11, 13, 3, 1, C.bagD);
    R(4, 15, 7, 2, C.pants); R(5, 15, 1, 1, C.patch); R(9, 16, 1, 1, C.patch);
    legs(R, f);
  }
  function heroUp(R, f) {
    R(3, 0, 2, 1, C.hair); R(7, 0, 2, 1, C.hair); R(11, 0, 2, 1, C.hair); R(2, 1, 12, 1, C.hair);
    R(1, 2, 14, 7, C.hair); R(5, 2, 4, 1, C.hairL); R(9, 4, 3, 1, C.hairL); R(3, 9, 10, 1, C.hair);
    R(6, 9, 4, 1, C.skinD);
    R(4, 10, 8, 4, C.shirt); R(4, 13, 8, 1, C.shirtD);
    R(3, 10, 1, 2, C.shirt); R(12, 10, 1, 2, C.shirt); R(3, 12, 1, 2, C.skin); R(12, 12, 1, 2, C.skin);
    R(10, 10, 1, 1, C.strap); R(9, 11, 1, 1, C.strap); R(8, 12, 1, 1, C.strap); R(7, 12, 1, 1, C.strap); R(6, 13, 1, 1, C.strap);
    R(4, 14, 8, 1, C.belt);
    R(2, 13, 3, 3, C.bag); R(2, 13, 3, 1, C.bagD);
    R(5, 15, 7, 2, C.pants); R(10, 15, 1, 1, C.patch);
    legs(R, f);
  }
  function heroSide(R, f) {
    R(4, 0, 2, 1, C.hair); R(8, 0, 2, 1, C.hair); R(3, 1, 10, 1, C.hair); R(2, 2, 12, 3, C.hair); R(6, 2, 3, 1, C.hairL);
    R(6, 5, 7, 5, C.skin); R(7, 9, 5, 1, C.skinD);
    R(2, 5, 4, 4, C.hair); R(6, 5, 7, 1, C.hair); R(8, 6, 1, 1, C.hair); R(11, 6, 1, 1, C.hair);
    R(6, 7, 1, 2, C.skinD);
    R(10, 7, 2, 1, C.brow); R(10, 8, 2, 2, C.eye); R(10, 8, 1, 1, C.shine); R(12, 9, 1, 1, C.mouth);
    R(2, 12, 3, 3, C.bag); R(2, 12, 3, 1, C.bagD);
    R(5, 10, 6, 4, C.shirt); R(5, 13, 6, 1, C.shirtD);
    R(9, 10, 1, 1, C.strap); R(8, 11, 1, 1, C.strap); R(7, 12, 1, 1, C.strap); R(6, 13, 1, 1, C.strap);
    R(5, 14, 6, 1, C.belt);
    const ax = f === 1 ? 1 : (f === 2 ? -1 : 0);
    R(7 + ax, 11, 2, 2, C.shirt); R(7 + ax, 13, 2, 1, C.skin);
    R(5, 15, 6, 2, C.pants); R(6, 15, 1, 1, C.patch);
    const leg = (lx) => { R(lx, 17, 3, 1, C.pants); R(lx, 18, 3, 1, C.cuff); R(lx, 19, 4, 2, C.boot); R(lx, 20, 4, 1, C.sole); };
    if (f === 0) { leg(6); leg(7); }
    else if (f === 1) { leg(4); leg(8); }
    else { leg(8); leg(4); }
  }

  const heroSpr = { down: [], up: [], side: [] };
  function buildSprites() {
    for (let f = 0; f < 3; f++) {
      // 머리(0~9줄) 아래에 목 한 줄을 넣고 몸은 한 칸 내려 그림
      const heroSprite = (fn, neck) => makeSprite(16, 22, (R) => {
        R(neck[0], 10, neck[1], 1, C.skinD);
        fn((x, y, w, h, c) => R(x, y >= 10 ? y + 1 : y, w, h, c), f);
      });
      heroSpr.down[f] = heroSprite(heroDown, [6, 4]);
      heroSpr.up[f] = heroSprite(heroUp, [6, 4]);
      heroSpr.side[f] = heroSprite(heroSide, [7, 3]);
    }
  }

  function slimeSprite(w, h, col, dark, hi) {
    return makeSprite(w, h, (R) => {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const dx = (x + 0.5 - w / 2) / (w / 2), dy = (y + 0.5 - h) / h;
        if (dx * dx + dy * dy <= 1) R(x, y, 1, 1, y >= h - 2 ? dark : col);
      }
      const ey = Math.round(h * 0.45);
      R(Math.round(w * 0.3), ey, 1, 2, '#1b1b1b'); R(Math.round(w * 0.64), ey, 1, 2, '#1b1b1b');
      R(Math.round(w * 0.2), Math.round(h * 0.3), 2, 1, hi);
    });
  }
  const KINDS = {
    green: { hp: 30, dmg: 8, spd: 55, sight: 90, col: ['#72d66a', '#3c9a3f', '#e6ffe0'] },
    blue: { hp: 52, dmg: 12, spd: 68, sight: 118, col: ['#6aa8ff', '#3a64c8', '#e6f0ff'] },
  };
  const slimeSpr = {};
  function buildSlimes() {
    for (const k in KINDS) {
      const [c, d, h] = KINDS[k].col;
      slimeSpr[k] = { n: slimeSprite(14, 11, c, d, h), wide: slimeSprite(16, 9, c, d, h), tall: slimeSprite(12, 13, c, d, h) };
    }
  }

  // ================================================================
  // 3. 소리 (Web Audio로 직접 만든 효과음)
  // ================================================================
  let actx = null, soundOn = true;
  try { soundOn = localStorage.getItem('legendRpg_sound') !== 'off'; } catch (e) { /* 무시 */ }
  function ensureAudio() {
    if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
    if (actx && actx.state === 'suspended') actx.resume();
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (!actx || !soundOn) return;
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, freq) {
    if (!actx || !soundOn) return;
    const t = actx.currentTime, len = Math.floor(actx.sampleRate * dur);
    const buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
    src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(actx.destination); src.start(t);
  }
  const SFX = {
    swing: () => noise(0.13, 0.35, 1900),
    hit: () => tone(240, 0.1, 'square', 0.12, 110),
    hurt: () => tone(170, 0.28, 'sawtooth', 0.16, 70),
    jump: () => tone(320, 0.14, 'square', 0.07, 640),
    skill: () => { tone(420, 0.35, 'sawtooth', 0.1, 1500); noise(0.3, 0.2, 3200); },
    charged: () => tone(990, 0.08, 'triangle', 0.1),
    pop: () => tone(520, 0.14, 'triangle', 0.14, 1200),
    save: () => { tone(660, 0.08, 'triangle', 0.07); setTimeout(() => tone(990, 0.1, 'triangle', 0.07), 90); },
    over: () => tone(330, 0.9, 'triangle', 0.14, 100),
    tired: () => tone(200, 0.2, 'triangle', 0.08, 150),
  };

  // ================================================================
  // 4. 화면·입력
  // ================================================================
  const cvs = $('#game'), ctx = cvs.getContext('2d');
  const lightCvs = document.createElement('canvas'), lctx = lightCvs.getContext('2d');
  let W = 0, H = 0, DPR = 1, SCALE = 4;
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2.5);
    W = cvs.width = Math.round(window.innerWidth * DPR);
    H = cvs.height = Math.round(window.innerHeight * DPR);
    lightCvs.width = W; lightCvs.height = H;
    SCALE = Math.max(2, Math.round(H / (TILE * 12.5)));
    ctx.imageSmoothingEnabled = false;
  }
  window.addEventListener('resize', resize);

  const input = { mx: 0, my: 0, atk: false, jump: false, skill: false, keys: new Set() };
  let joyId = null;
  const joyBase = $('#joyBase'), joyKnob = $('#joyKnob'), joyZone = $('#joyZone');
  function joyMove(e) {
    const rct = joyBase.getBoundingClientRect();
    const cx = rct.left + rct.width / 2, cy = rct.top + rct.height / 2, max = rct.width / 2 - 10;
    let dx = e.clientX - cx, dy = e.clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > max) { dx = dx / d * max; dy = dy / d * max; }
    joyKnob.style.transform = `translate(${dx}px,${dy}px)`;
    const nx = dx / max, ny = dy / max;
    const m = Math.hypot(nx, ny);
    if (m < 0.18) { input.mx = 0; input.my = 0; } else { input.mx = nx; input.my = ny; }
  }
  function joyEnd() { joyId = null; input.mx = 0; input.my = 0; joyKnob.style.transform = ''; }
  joyZone.addEventListener('pointerdown', (e) => { ensureAudio(); joyId = e.pointerId; joyZone.setPointerCapture(e.pointerId); joyMove(e); e.preventDefault(); });
  joyZone.addEventListener('pointermove', (e) => { if (e.pointerId === joyId) joyMove(e); });
  joyZone.addEventListener('pointerup', (e) => { if (e.pointerId === joyId) joyEnd(); });
  joyZone.addEventListener('pointercancel', (e) => { if (e.pointerId === joyId) joyEnd(); });

  function bindBtn(el, key) {
    const down = (e) => { ensureAudio(); e.preventDefault(); el.setPointerCapture(e.pointerId); el.classList.add('down'); input[key] = true; if (key !== 'skill') input[key + 'Edge'] = true; };
    const up = () => { el.classList.remove('down'); input[key] = false; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  bindBtn($('#btnAtk'), 'atk'); bindBtn($('#btnJump'), 'jump'); bindBtn($('#btnSkill'), 'skill');

  const KEYMAP = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
  // ---------- PC·노트북(키보드) / 태블릿(터치) 모드 ----------
  let padPref = null;   // null: 자동, 'show' | 'hide': 메뉴에서 고른 값
  try { padPref = localStorage.getItem('legendRpg_pad'); } catch (e) { /* 무시 */ }
  function setKbdMode(on) { document.body.classList.toggle('kbd', padPref === 'hide' ? true : padPref === 'show' ? false : on); }
  setKbdMode(window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  window.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && padPref == null) setKbdMode(false); }, true);

  const visible = (id) => !$(id).classList.contains('hidden');
  window.addEventListener('keydown', (e) => {
    if (e.target && e.target.tagName === 'INPUT') return;
    ensureAudio();
    if (padPref == null && !e.repeat) setKbdMode(true);
    if (KEYMAP[e.code] || e.code === 'Space') e.preventDefault();
    if (KEYMAP[e.code]) input.keys.add(KEYMAP[e.code]);
    if (e.repeat) return;
    const enter = e.code === 'Enter' || e.code === 'NumpadEnter';
    // 화면(시작·메뉴·게임 오버)에서의 키
    if (visible('#howto')) { if (enter || e.code === 'Escape') $('#howClose').click(); return; }
    if (state === 'title' && visible('#title')) { if (enter) $('#startBtn').click(); return; }
    if (state === 'menu') { if (e.code === 'Escape') $('#mResume').click(); return; }
    if (state === 'over') { if (enter || e.code === 'Space') $('#goContinue').click(); return; }
    if (state !== 'play') return;
    if (dialog.open) {
      if (enter || e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyK') advanceDialog();
      return;
    }
    if (e.code === 'KeyJ' || e.code === 'KeyZ') input.atkEdge = true;
    if (e.code === 'KeyK' || e.code === 'Space') input.jumpEdge = true;
    if (e.code === 'KeyL' || e.code === 'KeyX') input.skillKey = true;
    if (e.code === 'Escape') openMenu();
  });
  window.addEventListener('blur', () => { input.keys.clear(); input.skillKey = false; });
  window.addEventListener('keyup', (e) => {
    if (KEYMAP[e.code]) input.keys.delete(KEYMAP[e.code]);
    if (e.code === 'KeyL' || e.code === 'KeyX') input.skillKey = false;
  });
  function readMove() {
    let x = input.mx, y = input.my;
    if (input.keys.size) {
      x = (input.keys.has('r') ? 1 : 0) - (input.keys.has('l') ? 1 : 0);
      y = (input.keys.has('d') ? 1 : 0) - (input.keys.has('u') ? 1 : 0);
      const m = Math.hypot(x, y); if (m) { x /= m; y /= m; }
    }
    return { x, y };
  }

  // ================================================================
  // 5. 저장 (이름 + 비밀번호 4자리)
  // ================================================================
  const COL = 'legendRpg_saves';
  let db = null;
  try { firebase.initializeApp(firebaseConfig); db = firebase.firestore(); } catch (e) { db = null; }

  const player = { name: '', key: '', pinHash: '' };
  let lastSave = null;

  async function hashPin(name, pin) {
    const data = new TextEncoder().encode('legend-rpg|' + name + '|' + pin);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
  const localKey = (k) => 'legendRpg_' + k;
  function readLocal(k) { try { return JSON.parse(localStorage.getItem(localKey(k)) || 'null'); } catch (e) { return null; } }
  function writeLocal(k, v) { try { localStorage.setItem(localKey(k), JSON.stringify(v)); } catch (e) { /* 무시 */ } }

  async function findSave(name, pin) {
    const key = encodeURIComponent(name);
    const h = await hashPin(name, pin);
    let remote, online = true;
    try {
      if (!db) throw new Error('no db');
      const snap = await withTimeout(db.collection(COL).doc(key).get(), 8000);
      remote = snap.exists ? snap.data() : null;
    } catch (e) { online = false; }
    const local = readLocal(key);
    const found = online ? remote : local;
    if (found) {
      if (found.pinHash !== h) return { err: '비밀번호가 달라요. 이 이름은 다른 친구가 쓰고 있을 수도 있어요.' };
      let st = found.state;
      if (online && local && local.pinHash === h && local.state && (local.state.savedAt || 0) > (st.savedAt || 0)) st = local.state;
      return { key, h, state: st, online };
    }
    return { key, h, isNew: true, online };
  }

  function snapshot() {
    return {
      x: Math.round(hero.x), y: Math.round(hero.y), hp: Math.round(hero.hp), tod: Math.round(tod) % CYCLE,
      kills: hero.kills, playTime: Math.round(hero.playTime), introSeen: !!hero.introSeen, savedAt: Date.now(), ver: VERSION,
    };
  }
  let saving = false;
  async function saveGame(silent) {
    if (!player.key) return;
    const st = snapshot();
    lastSave = st;
    writeLocal(player.key, { name: player.name, pinHash: player.pinHash, state: st });
    if (!db) { if (!silent) flashSave('이 태블릿에 저장했어요'); return; }
    if (saving) return;
    saving = true;
    try {
      await withTimeout(db.collection(COL).doc(player.key).set({
        name: player.name, pinHash: player.pinHash, state: st,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      }), 8000);
      flashSave('저장했어요 ✓');
      if (!silent) SFX.save();
    } catch (e) {
      flashSave('인터넷 저장 실패 · 이 태블릿에 저장했어요');
    } finally { saving = false; }
  }
  let saveMsgTimer = 0;
  function flashSave(msg) {
    const el = $('#saveMsg'); el.textContent = msg; el.classList.add('show');
    clearTimeout(saveMsgTimer); saveMsgTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // ================================================================
  // 6. 게임 상태
  // ================================================================
  let state = 'title';
  let tod = 30;
  const hero = {
    x: START.x, y: START.y, z: 0, vz: 0, hp: 100, maxHp: 100, st: 100, maxSt: 100, tired: false, stIdle: 0,
    fx: 0, fy: 1, dir: 'down', flip: false, walkT: 0, moving: false, atkT: 0, atkCd: 0, hitSet: null,
    charging: false, charge: 0, chargedSfx: false, inv: 0, kbx: 0, kby: 0, hurtT: 0,
    kills: 0, playTime: 0, introSeen: false, inVillage: true, safeT: 0,
  };
  let slimes = [], shots = [], parts = [], texts = [];
  let autoSaveT = 0;
  let camX = 0, camY = 0;

  const STAMINA = { atk: 8, jump: 15, skill: 25 };
  const HERO_HW = 4, HERO_H = 5;

  function solidPx(px, py) { return SOLID.has(getT(Math.floor(px / TILE), Math.floor(py / TILE))); }
  function boxHit(x, y, hw, h, extra) {
    const pts = [[x - hw, y - h], [x + hw, y - h], [x - hw, y], [x + hw, y]];
    for (const [px, py] of pts) { if (solidPx(px, py)) return true; if (extra && extra(px, py)) return true; }
    return false;
  }
  function moveBox(e, dx, dy, hw, h, extra) {
    if (dx && !boxHit(e.x + dx, e.y, hw, h, extra)) e.x += dx;
    if (dy && !boxHit(e.x, e.y + dy, hw, h, extra)) e.y += dy;
  }

  function useStamina(n) {
    hero.st -= n; hero.stIdle = 0;
    if (hero.st <= 0) { hero.st = 0; hero.tired = true; SFX.tired(); toast('지쳤어요! 스태미나가 다 찰 때까지 느려져요'); }
  }
  const canAct = (n) => !hero.tired && hero.st >= Math.min(n, 1) && hero.z === 0;

  function dayPhase(t) {
    t = ((t % CYCLE) + CYCLE) % CYCLE;
    if (t < 200) return { name: '낮', icon: '☀️', dark: 0, tint: null, left: 240 - t, nextName: '밤' };
    if (t < 240) { const p = (t - 200) / 40; return { name: '노을', icon: '🌇', dark: 0.56 * p, tint: `rgba(255,110,40,${(0.3 * Math.sin(Math.PI * Math.min(1, p * 1.15))).toFixed(3)})`, left: 240 - t, nextName: '밤' }; }
    if (t < 440) return { name: '밤', icon: '🌙', dark: 0.58, tint: null, left: CYCLE - t, nextName: '낮' };
    const p = (t - 440) / 40;
    return { name: '새벽', icon: '🌅', dark: 0.58 * (1 - p), tint: `rgba(255,150,190,${(0.28 * Math.sin(Math.PI * p)).toFixed(3)})`, left: CYCLE - t, nextName: '낮' };
  }
  const isNight = () => { const n = dayPhase(tod).name; return n === '밤' || n === '노을'; };

  // ---------- 슬라임 ----------
  function spawnSlime() {
    const kind = isNight() && Math.random() < 0.5 ? 'blue' : 'green';
    for (let tries = 0; tries < 40; tries++) {
      const tx = 32 + ((Math.random() * (MW - 35)) | 0), ty = 3 + ((Math.random() * (MH - 6)) | 0);
      if (SOLID.has(getT(tx, ty))) continue;
      const x = tx * TILE + 8, y = ty * TILE + 12;
      if (Math.hypot(x - hero.x, y - hero.y) < TILE * 9) continue;
      const k = KINDS[kind];
      slimes.push({ x, y, z: 0, kind, hp: k.hp, maxHp: k.hp, timer: Math.random(), hopT: 0, hopDur: 0.4, vx: 0, vy: 0,
        flash: 0, kbx: 0, kby: 0, bob: Math.random() * 6 });
      return;
    }
  }
  const slimeBlock = (px, py) => inVillagePx(px, py) || px < 30 * TILE;

  function hurtSlime(s, dmg, fromX, fromY) {
    s.hp -= dmg; s.flash = 0.14;
    const a = Math.atan2(s.y - fromY, s.x - fromX);
    s.kbx = Math.cos(a) * 150; s.kby = Math.sin(a) * 150;
    texts.push({ x: s.x, y: s.y - 14, txt: String(dmg), t: 0.8, col: '#fff2a8' });
    for (let i = 0; i < 6; i++) parts.push({ x: s.x, y: s.y - 6, vx: (Math.random() - 0.5) * 120, vy: (Math.random() - 0.8) * 120, t: 0.35, max: 0.35, col: '#ffffff', size: 1.5 });
    SFX.hit();
    if (s.hp <= 0) {
      s.dead = true; hero.kills++;
      const col = KINDS[s.kind].col[0];
      for (let i = 0; i < 16; i++) parts.push({ x: s.x, y: s.y - 5, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.7) * 160, t: 0.6, max: 0.6, col, size: 2 });
      SFX.pop();
      if (hero.kills % 5 === 0) toast(`슬라임 ${hero.kills}마리 처치!`);
    }
  }

  // ================================================================
  // 7. 업데이트
  // ================================================================
  function update(dt) {
    tod = (tod + dt) % CYCLE;
    hero.playTime += dt;
    const ph = dayPhase(tod);

    // ----- 주인공 -----
    const mv = dialog.open ? { x: 0, y: 0 } : readMove();
    let spd = 74;
    if (hero.tired) spd *= 0.5;
    if (hero.atkT > 0) spd *= 0.45;
    if (hero.charging) spd *= 0.6;
    hero.moving = Math.hypot(mv.x, mv.y) > 0.05;
    if (hero.moving) {
      const m = Math.min(1, Math.hypot(mv.x, mv.y));
      const nx = mv.x / Math.hypot(mv.x, mv.y), ny = mv.y / Math.hypot(mv.x, mv.y);
      if (hero.atkT <= 0) { hero.fx = nx; hero.fy = ny; }
      moveBox(hero, nx * spd * m * dt, ny * spd * m * dt, HERO_HW, HERO_H);
      hero.walkT += dt * (hero.tired ? 5 : 9);
    } else hero.walkT = 0;
    if (hero.kbx || hero.kby) {
      moveBox(hero, hero.kbx * dt, hero.kby * dt, HERO_HW, HERO_H);
      hero.kbx *= Math.pow(0.0015, dt); hero.kby *= Math.pow(0.0015, dt);
      if (Math.abs(hero.kbx) < 2) hero.kbx = 0; if (Math.abs(hero.kby) < 2) hero.kby = 0;
    }
    if (Math.abs(hero.fx) > Math.abs(hero.fy)) { hero.dir = 'side'; hero.flip = hero.fx < 0; } else hero.dir = hero.fy < 0 ? 'up' : 'down';

    // 점프
    if (input.jumpEdge && !dialog.open) {
      if (canAct(STAMINA.jump)) { hero.vz = 135; hero.z = 0.01; useStamina(STAMINA.jump); SFX.jump(); }
      else if (hero.tired) SFX.tired();
    }
    if (hero.z > 0) { hero.z += hero.vz * dt; hero.vz -= 430 * dt; if (hero.z <= 0) { hero.z = 0; hero.vz = 0; } }

    // 공격
    hero.atkCd -= dt; if (hero.atkT > 0) hero.atkT -= dt;
    if (input.atkEdge && !dialog.open && hero.atkCd <= 0 && !hero.charging) {
      if (!hero.tired && hero.st > 0) { hero.atkT = 0.28; hero.atkCd = 0.38; hero.hitSet = new Set(); useStamina(STAMINA.atk); SFX.swing(); }
      else SFX.tired();
    }
    if (hero.atkT > 0 && hero.hitSet) {
      const cx = hero.x, cy = hero.y - 9;
      for (const s of slimes) {
        if (s.dead || hero.hitSet.has(s)) continue;
        const dx = s.x - cx, dy = (s.y - 5) - cy, d = Math.hypot(dx, dy);
        if (d < 27 && (dx * hero.fx + dy * hero.fy) / (d || 1) > 0.15) { hero.hitSet.add(s); hurtSlime(s, 15, hero.x, hero.y); }
      }
    }

    // 검기 (꾹 눌러 모으기)
    const skillHeld = (input.skill || input.skillKey) && !dialog.open;
    if (skillHeld && !hero.charging && hero.atkT <= 0) {
      if (!hero.tired && hero.st > 0) { hero.charging = true; hero.charge = 0; hero.chargedSfx = false; }
    }
    if (hero.charging) {
      hero.charge = Math.min(1, hero.charge + dt / 1.2);
      if (hero.charge >= 1 && !hero.chargedSfx) { hero.chargedSfx = true; SFX.charged(); }
      if (Math.random() < 0.5) {
        const a = Math.random() * Math.PI * 2, r0 = 16;
        parts.push({ x: hero.x + Math.cos(a) * r0, y: hero.y - 9 + Math.sin(a) * r0, vx: -Math.cos(a) * 40, vy: -Math.sin(a) * 40, t: 0.35, max: 0.35, col: hero.charge >= 1 ? '#fff2a8' : '#b9f0ff', size: 1.5 });
      }
      if (!skillHeld) {
        if (hero.charge >= 0.35) {
          const ang = Math.atan2(hero.fy, hero.fx);
          shots.push({ x: hero.x + hero.fx * 8, y: hero.y - 9 + hero.fy * 8, vx: Math.cos(ang) * 190, vy: Math.sin(ang) * 190, ang, t: 0.65,
            dmg: Math.round(18 + 30 * hero.charge), size: 0.7 + hero.charge * 0.6, hit: new Set() });
          useStamina(STAMINA.skill); SFX.skill();
        }
        hero.charging = false; hero.charge = 0;
      }
    }
    $('#btnSkill').style.setProperty('--c', hero.charging ? hero.charge.toFixed(2) : 0);

    // 스태미나
    hero.stIdle += dt;
    if (hero.stIdle > 0.7 || hero.tired) hero.st = Math.min(hero.maxSt, hero.st + (hero.tired ? 20 : 24) * dt);
    if (hero.tired && hero.st >= hero.maxSt) { hero.tired = false; toast('다시 힘이 났어요!'); }

    // 마을(안전 지역)
    const nowVillage = inVillagePx(hero.x, hero.y);
    if (nowVillage && !hero.inVillage) { autoSaveT = 0; saveGame(true); }
    hero.inVillage = nowVillage;
    if (nowVillage) {
      hero.safeT += dt;
      if (hero.safeT > 1.5 && hero.hp < hero.maxHp) hero.hp = Math.min(hero.maxHp, hero.hp + 4 * dt);
      autoSaveT += dt;
      if (autoSaveT > 20) { autoSaveT = 0; saveGame(true); }
    } else hero.safeT = 0;
    if (hero.inv > 0) hero.inv -= dt;

    // ----- 검기 날아가기 -----
    for (const sh of shots) {
      sh.t -= dt; sh.x += sh.vx * dt; sh.y += sh.vy * dt;
      if (solidPx(sh.x, sh.y + 6) && getT(Math.floor(sh.x / TILE), Math.floor((sh.y + 6) / TILE)) !== T.WATER) sh.t = Math.min(sh.t, 0.05);
      for (const s of slimes) {
        if (s.dead || sh.hit.has(s)) continue;
        if (Math.hypot(s.x - sh.x, (s.y - 5) - sh.y) < 13 * sh.size + 4) { sh.hit.add(s); hurtSlime(s, sh.dmg, sh.x - sh.vx, sh.y - sh.vy); }
      }
      if (Math.random() < 0.7) parts.push({ x: sh.x, y: sh.y, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, t: 0.25, max: 0.25, col: '#c8f4ff', size: 1.5 });
    }
    shots = shots.filter((s) => s.t > 0);

    // ----- 슬라임 -----
    const want = isNight() ? 13 : 8;
    if (slimes.length < want && Math.random() < dt * 0.8) spawnSlime();
    for (const s of slimes) {
      const k = KINDS[s.kind];
      s.bob += dt; if (s.flash > 0) s.flash -= dt;
      if (s.kbx || s.kby) {
        moveBox(s, s.kbx * dt, s.kby * dt, 5, 4, slimeBlock);
        s.kbx *= Math.pow(0.002, dt); s.kby *= Math.pow(0.002, dt);
        if (Math.abs(s.kbx) < 3) s.kbx = 0; if (Math.abs(s.kby) < 3) s.kby = 0;
      }
      if (s.hopT > 0) {
        s.hopT -= dt; const p = 1 - s.hopT / s.hopDur;
        s.z = Math.sin(Math.min(1, p) * Math.PI) * 6;
        moveBox(s, s.vx * dt, s.vy * dt, 5, 4, slimeBlock);
        if (s.hopT <= 0) s.z = 0;
      } else {
        s.timer -= dt;
        if (s.timer <= 0) {
          const dx = hero.x - s.x, dy = hero.y - s.y, d = Math.hypot(dx, dy);
          let a;
          if (d < k.sight && !hero.inVillage) a = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.5;
          else a = Math.random() * Math.PI * 2;
          s.vx = Math.cos(a) * k.spd; s.vy = Math.sin(a) * k.spd;
          s.hopDur = 0.4; s.hopT = 0.4;
          s.timer = 0.7 + Math.random() * 0.7;
        }
      }
      // 부딪히면 피해
      if (!s.dead && hero.inv <= 0 && hero.z < 4 && Math.hypot(s.x - hero.x, s.y - hero.y) < 10) {
        hero.hp -= k.dmg; hero.inv = 0.9; hero.hurtT = 0.25;
        const a = Math.atan2(hero.y - s.y, hero.x - s.x);
        hero.kbx = Math.cos(a) * 170; hero.kby = Math.sin(a) * 170;
        texts.push({ x: hero.x, y: hero.y - 24, txt: '-' + k.dmg, t: 0.8, col: '#ff8a7a' });
        SFX.hurt();
        if (hero.hp <= 0) { hero.hp = 0; gameOver(); return; }
      }
    }
    slimes = slimes.filter((s) => !s.dead);
    // 낮이 되면 밤 슬라임은 천천히 사라짐
    if (!isNight()) for (const s of slimes) if (s.kind === 'blue' && Math.random() < dt * 0.05 && Math.hypot(s.x - hero.x, s.y - hero.y) > 160) s.dead = true;

    // ----- 효과 -----
    for (const p of parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy *= 0.92; }
    parts = parts.filter((p) => p.t > 0);
    for (const t of texts) { t.t -= dt; t.y -= 22 * dt; }
    texts = texts.filter((t) => t.t > 0);
    if (Math.random() < dt * 3) parts.push({ x: WARP.x + (Math.random() - 0.5) * 18, y: WARP.y + (Math.random() - 0.5) * 10, vx: 0, vy: -18, t: 0.8, max: 0.8, col: '#c9a0ff', size: 1 });

    // ----- 표지판·이동기 -----
    if (!dialog.open) checkTriggers();

    input.atkEdge = false; input.jumpEdge = false;
    updateHud(ph);
  }

  const near = { sign: null, warp: false };
  function checkTriggers() {
    let ns = null;
    for (const s of signs) { const sx = s.tx * TILE + 8, sy = s.ty * TILE + 14; if (Math.hypot(hero.x - sx, hero.y - sy) < 18) ns = s; }
    if (ns && near.sign !== ns) showDialog(ns.lines);
    near.sign = ns;
    const nw = Math.hypot(hero.x - WARP.x, hero.y - WARP.y) < 16;
    if (nw && !near.warp) showDialog(['고장 난 순간이동 장치다.', '돌판이 깨져 있고, 보랏빛이 약하게 깜빡인다…', '(다음 단계에서 고칠 수 있어요)']);
    near.warp = nw;
  }

  // ================================================================
  // 8. 그리기
  // ================================================================
  function drawShadow(x, y, w, a) {
    ctx.fillStyle = `rgba(0,0,0,${a})`;
    ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.4, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawWarp(time) {
    const x = WARP.x, y = WARP.y;
    ctx.fillStyle = '#4a4656'; ctx.beginPath(); ctx.ellipse(x, y, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7d7a8c'; ctx.beginPath(); ctx.ellipse(x, y - 1, 13, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5c586c'; ctx.beginPath(); ctx.ellipse(x, y - 1, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    const fl = 0.35 + 0.35 * Math.max(0, Math.sin(time * 7) * Math.sin(time * 2.3));
    ctx.fillStyle = `rgba(190,140,255,${fl})`; ctx.beginPath(); ctx.ellipse(x, y - 1, 6, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2c2a36'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x - 10, y - 3); ctx.lineTo(x - 4, y); ctx.lineTo(x - 7, y + 4);
    ctx.moveTo(x + 6, y - 6); ctx.lineTo(x + 9, y - 1); ctx.lineTo(x + 13, y + 1); ctx.stroke();
    ctx.fillStyle = '#d8c8ff';
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; if (i === 2) continue; ctx.fillRect(Math.round(x + Math.cos(a) * 10.5), Math.round(y - 1 + Math.sin(a) * 6), 1, 1); }
  }

  function drawHero(time) {
    const x = hero.x, y = hero.y;
    drawShadow(x, y, 6 - Math.min(3, hero.z / 8), 0.32);
    if (hero.inv > 0 && Math.floor(time * 20) % 2 === 0) return;
    let f = 0;
    if (hero.moving) f = Math.floor(hero.walkT) % 2 === 0 ? 1 : 2;
    const spr = heroSpr[hero.dir][f];
    const bob = hero.moving && f ? -0.5 : 0;
    const sx = Math.round(x - 9), sy = Math.round(y - 23 - hero.z + bob);
    if (hero.dir === 'side' && hero.flip) {
      ctx.save(); ctx.translate(sx + 18, sy); ctx.scale(-1, 1); ctx.drawImage(spr, 0, 0); ctx.restore();
    } else ctx.drawImage(spr, sx, sy);
    if (hero.tired) {
      ctx.fillStyle = '#9fd8ff';
      const t = (time * 2) % 1;
      ctx.fillRect(Math.round(x + 8), Math.round(sy + 2 + t * 6), 1, 2);
      ctx.fillRect(Math.round(x - 9), Math.round(sy + 4 + ((t + 0.5) % 1) * 6), 1, 2);
    }
    if (hero.charging) {
      const r = 10 + hero.charge * 6;
      ctx.strokeStyle = hero.charge >= 1 ? `rgba(255,240,160,${0.6 + 0.4 * Math.sin(time * 20)})` : 'rgba(170,235,255,.75)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, y - 9 - hero.z, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * hero.charge); ctx.stroke();
    }
  }

  function drawSword() {
    if (hero.atkT <= 0) return;
    const p = 1 - hero.atkT / 0.28;
    const base = Math.atan2(hero.fy, hero.fx);
    const a0 = base - 1.3, a = a0 + 2.6 * Math.min(1, p * 1.2);
    const cx = hero.x, cy = hero.y - 9 - hero.z;
    ctx.strokeStyle = `rgba(255,255,255,${0.75 * (1 - p)})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, 17, a0, a); ctx.stroke();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    ctx.fillStyle = '#7a4a1e'; ctx.fillRect(3, -1, 4, 2);
    ctx.fillStyle = '#c9a040'; ctx.fillRect(7, -2.5, 1.5, 5);
    ctx.fillStyle = '#e6edf5'; ctx.fillRect(8.5, -1, 12, 2);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(8.5, -1, 12, 0.8);
    ctx.restore();
  }

  function drawSlime(s, time) {
    drawShadow(s.x, s.y, 6 - s.z / 3, 0.28);
    const set = slimeSpr[s.kind];
    let spr = set.n;
    if (s.hopT > 0) spr = s.z > 2 ? set.tall : set.n;
    else if (Math.sin(s.bob * 5) > 0.6) spr = set.wide;
    const sx = Math.round(s.x - spr.width / 2), sy = Math.round(s.y - spr.height + 1 - s.z);
    ctx.drawImage(spr, sx, sy);
    if (s.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(sx + 2, sy + 2, spr.width - 4, spr.height - 4); }
    if (s.hp < s.maxHp) {
      ctx.fillStyle = '#1b1b1b'; ctx.fillRect(Math.round(s.x - 7), sy - 4, 14, 2);
      ctx.fillStyle = '#ff6a5a'; ctx.fillRect(Math.round(s.x - 7), sy - 4, Math.max(0, 14 * s.hp / s.maxHp), 2);
    }
  }

  function drawShot(sh) {
    ctx.save(); ctx.translate(sh.x, sh.y); ctx.rotate(sh.ang);
    const r = 9 * sh.size;
    ctx.globalAlpha = Math.min(1, sh.t * 4);
    ctx.strokeStyle = 'rgba(120,220,255,.55)'; ctx.lineWidth = 5 * sh.size;
    ctx.beginPath(); ctx.arc(-3, 0, r, -1.15, 1.15); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-2, 0, r, -1.05, 1.05); ctx.stroke();
    ctx.restore(); ctx.globalAlpha = 1;
  }

  function render(time) {
    const viewW = W / SCALE, viewH = H / SCALE;
    camX = Math.max(0, Math.min(MW * TILE - viewW, hero.x - viewW / 2));
    camY = Math.max(0, Math.min(MH * TILE - viewH, hero.y - 10 - viewH / 2));
    camX = Math.round(camX * SCALE) / SCALE; camY = Math.round(camY * SCALE) / SCALE;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#163a1a'; ctx.fillRect(0, 0, W, H);
    ctx.setTransform(SCALE, 0, 0, SCALE, -camX * SCALE, -camY * SCALE);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(mapCanvas, 0, 0);
    drawWarp(time);

    const ents = [{ y: hero.y, d: () => { drawHero(time); drawSword(); } }];
    for (const s of slimes) ents.push({ y: s.y, d: () => drawSlime(s, time) });
    ents.sort((a, b) => a.y - b.y);
    for (const e of ents) e.d();
    for (const sh of shots) drawShot(sh);
    for (const p of parts) { ctx.globalAlpha = Math.max(0, p.t / p.max); ctx.fillStyle = p.col; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); }
    ctx.globalAlpha = 1;

    // 낮과 밤
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const ph = dayPhase(tod);
    if (ph.dark > 0.01) {
      lctx.globalCompositeOperation = 'source-over';
      lctx.clearRect(0, 0, W, H);
      lctx.fillStyle = `rgba(10,14,46,${ph.dark})`; lctx.fillRect(0, 0, W, H);
      lctx.globalCompositeOperation = 'destination-out';
      const L = lights.slice();
      L.push({ x: hero.x, y: hero.y - 8, r: 46 + (hero.charging ? hero.charge * 20 : 0), a: 0.85 });
      for (const sh of shots) L.push({ x: sh.x, y: sh.y, r: 30, a: 0.8 });
      for (const l of L) {
        const sx = (l.x - camX) * SCALE, sy = (l.y - camY) * SCALE;
        let rad = l.r * SCALE;
        if (l.warp) rad *= 0.85 + 0.15 * Math.sin(time * 6);
        if (sx < -rad || sy < -rad || sx > W + rad || sy > H + rad) continue;
        const g = lctx.createRadialGradient(sx, sy, 0, sx, sy, rad);
        g.addColorStop(0, `rgba(0,0,0,${l.a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        lctx.fillStyle = g; lctx.fillRect(sx - rad, sy - rad, rad * 2, rad * 2);
      }
      ctx.drawImage(lightCvs, 0, 0);
      // 창문 불빛
      ctx.globalCompositeOperation = 'lighter';
      for (const l of lights) {
        if (!l.warm && !l.warp) continue;
        const sx = (l.x - camX) * SCALE, sy = (l.y - camY) * SCALE, rad = (l.warp ? 26 : 16) * SCALE;
        if (sx < -rad || sy < -rad || sx > W + rad || sy > H + rad) continue;
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad);
        g.addColorStop(0, l.warp ? `rgba(150,90,255,${0.35 * ph.dark})` : `rgba(255,170,70,${0.45 * ph.dark})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(sx - rad, sy - rad, rad * 2, rad * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    if (ph.tint) { ctx.fillStyle = ph.tint; ctx.fillRect(0, 0, W, H); }

    // 떠오르는 숫자
    ctx.textAlign = 'center';
    ctx.font = `${Math.round(7 * SCALE)}px Galmuri11, sans-serif`;
    for (const t of texts) {
      const sx = (t.x - camX) * SCALE, sy = (t.y - camY) * SCALE;
      ctx.globalAlpha = Math.min(1, t.t * 2.5);
      ctx.fillStyle = '#1b1020'; ctx.fillText(t.txt, sx + SCALE * 0.6, sy + SCALE * 0.6);
      ctx.fillStyle = t.col; ctx.fillText(t.txt, sx, sy);
    }
    ctx.globalAlpha = 1;
  }

  // ---------- HUD ----------
  const mmCvs = $('#minimap'), mmCtx = mmCvs.getContext('2d');
  let hudT = 0;
  function updateHud(ph) {
    $('#hpFill').style.width = (hero.hp / hero.maxHp * 100) + '%';
    const st = $('#stFill'); st.style.width = (hero.st / hero.maxSt * 100) + '%'; st.classList.toggle('tired', hero.tired);
    ['#btnAtk', '#btnJump', '#btnSkill'].forEach((s) => $(s).classList.toggle('off', hero.tired));
    hudT -= 1;
    if (hudT > 0) return;
    hudT = 6;
    const left = Math.max(0, Math.ceil(ph.left));
    $('#clock').textContent = `${ph.icon} ${ph.name} · ${ph.nextName}까지 ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    $('#kills').textContent = `처치 ${hero.kills}`;
    $('#areaName').textContent = hero.inVillage ? '시작 마을 (안전)' : '슬라임 들판';
    // 미니맵: 주인공 주변 40x30칸
    const vw = 40, vh = 30;
    const ox = Math.max(0, Math.min(MW - vw, Math.round(hero.x / TILE - vw / 2)));
    const oy = Math.max(0, Math.min(MH - vh, Math.round(hero.y / TILE - vh / 2)));
    mmCvs.width = vw * MM; mmCvs.height = vh * MM;
    mmCtx.imageSmoothingEnabled = false;
    mmCtx.drawImage(mmBase, ox * MM, oy * MM, vw * MM, vh * MM, 0, 0, vw * MM, vh * MM);
    if (ph.dark > 0.01) { mmCtx.fillStyle = `rgba(10,14,46,${ph.dark * 0.6})`; mmCtx.fillRect(0, 0, mmCvs.width, mmCvs.height); }
    mmCtx.fillStyle = '#ff5a4a';
    for (const s of slimes) { const x = (s.x / TILE - ox) * MM, y = (s.y / TILE - oy) * MM; if (x >= 0 && y >= 0 && x < mmCvs.width && y < mmCvs.height) mmCtx.fillRect(x - 1, y - 1, 2, 2); }
    const hx = (hero.x / TILE - ox) * MM, hy = (hero.y / TILE - oy) * MM;
    mmCtx.fillStyle = '#ffffff'; mmCtx.fillRect(hx - 2, hy - 2, 5, 5);
    mmCtx.fillStyle = '#ffd66b'; mmCtx.fillRect(hx - 1, hy - 1, 3, 3);
  }

  // ---------- 알림·대화 ----------
  let toastTimer = 0;
  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
  }
  const dialog = { open: false, lines: [], i: 0, done: null };
  function showDialog(lines, done) {
    dialog.open = true; dialog.lines = lines; dialog.i = 0; dialog.done = done || null;
    $('#dlgText').textContent = lines[0]; $('#dialog').classList.remove('hidden');
    hero.charging = false; hero.charge = 0;
  }
  function advanceDialog() {
    if (!dialog.open) return;
    dialog.i++;
    if (dialog.i >= dialog.lines.length) {
      dialog.open = false; $('#dialog').classList.add('hidden');
      const d = dialog.done; dialog.done = null; if (d) d();
    } else $('#dlgText').textContent = dialog.lines[dialog.i];
  }
  $('#dialog').addEventListener('pointerdown', (e) => { e.preventDefault(); advanceDialog(); });
  // 대화창이 열려 있을 때 공격 버튼으로도 넘길 수 있게
  ['#btnAtk', '#btnJump'].forEach((s) => $(s).addEventListener('pointerdown', () => { if (dialog.open) { setTimeout(advanceDialog, 0); input.atkEdge = false; input.jumpEdge = false; } }));

  // ================================================================
  // 9. 화면 흐름
  // ================================================================
  const show = (id) => $(id).classList.remove('hidden');
  const hide = (id) => $(id).classList.add('hidden');

  function applyState(st) {
    hero.x = st && st.x ? st.x : START.x; hero.y = st && st.y ? st.y : START.y;
    if (boxHit(hero.x, hero.y, HERO_HW, HERO_H)) { hero.x = START.x; hero.y = START.y; }
    hero.hp = st && st.hp > 0 ? Math.min(100, st.hp) : 100;
    hero.st = 100; hero.tired = false; hero.z = 0; hero.vz = 0; hero.kbx = 0; hero.kby = 0; hero.inv = 1;
    hero.charging = false; hero.atkT = 0;
    tod = st && typeof st.tod === 'number' ? st.tod : 30;
    hero.kills = (st && st.kills) || 0;
    hero.playTime = (st && st.playTime) || 0;
    hero.introSeen = !!(st && st.introSeen);
    hero.inVillage = inVillagePx(hero.x, hero.y);
    slimes = []; shots = []; parts = []; texts = [];
    for (let i = 0; i < 6; i++) spawnSlime();
    near.sign = null; near.warp = Math.hypot(hero.x - WARP.x, hero.y - WARP.y) < 16;
  }

  function startPlay(st) {
    applyState(st);
    lastSave = snapshot();
    hide('#title'); hide('#login'); hide('#loading'); hide('#gameover');
    show('#hud'); show('#controls');
    $('#heroName').textContent = player.name;
    document.title = `${player.name}의 전설`;
    state = 'play';
    const b = $('#banner'); b.textContent = `${player.name}의 전설`; b.classList.add('show');
    setTimeout(() => b.classList.remove('show'), 2200);
    if (!hero.introSeen) {
      setTimeout(() => showDialog([
        '……여긴 어디지?',
        '눈을 떠 보니 처음 보는 마을이다.',
        '멀리 하늘 끝에서 드래곤의 울음소리가 들려온다.',
        '일단 마을을 둘러보자. 동쪽 들판에는 슬라임이 산다고 한다.',
      ], () => { hero.introSeen = true; saveGame(true); }), 1600);
    }
  }

  function gameOver() {
    state = 'over';
    SFX.over();
    hide('#controls');
    show('#gameover');
  }
  $('#goContinue').addEventListener('click', () => {
    const st = Object.assign({}, lastSave || {}, { hp: 100 });
    hide('#gameover'); show('#controls');
    applyState(st);
    state = 'play';
    toast('마지막 저장 장소에서 다시 시작해요');
  });

  function openMenu() {
    if (state !== 'play') return;
    state = 'menu'; show('#menu');
    $('#mSound').textContent = '소리: ' + (soundOn ? '켜짐' : '꺼짐');
    padLabel();
  }
  $('#menuBtn').addEventListener('click', openMenu);
  $('#mResume').addEventListener('click', () => { hide('#menu'); state = 'play'; });
  $('#mSave').addEventListener('click', () => { saveGame(false); hide('#menu'); state = 'play'; });
  $('#mHow').addEventListener('click', () => { show('#howto'); });
  function padLabel() { $('#mPad').textContent = '화면 버튼: ' + (document.body.classList.contains('kbd') ? '숨김 (키보드)' : '보이기'); }
  $('#mPad').addEventListener('click', () => {
    padPref = document.body.classList.contains('kbd') ? 'show' : 'hide';
    try { localStorage.setItem('legendRpg_pad', padPref); } catch (e) { /* 무시 */ }
    setKbdMode(); padLabel();
  });
  $('#mSound').addEventListener('click', () => {
    soundOn = !soundOn; try { localStorage.setItem('legendRpg_sound', soundOn ? 'on' : 'off'); } catch (e) { /* 무시 */ }
    $('#mSound').textContent = '소리: ' + (soundOn ? '켜짐' : '꺼짐');
  });
  $('#mExit').addEventListener('click', async () => {
    await saveGame(false);
    hide('#menu'); hide('#hud'); hide('#controls');
    state = 'title'; show('#title');
    $('#titleText').textContent = `${player.name}의 전설`;
  });

  $('#startBtn').addEventListener('click', () => {
    ensureAudio();
    // 태블릿에서만 전체 화면 (PC에서는 창 그대로)
    if (!document.body.classList.contains('kbd')) {
      try { if (document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); } catch (e) { /* 무시 */ }
    }
    hide('#title'); show('#login'); resetLogin();
    if (player.name) $('#nameIn').value = player.name;
    setTimeout(() => $('#nameIn').focus(), 50);
  });
  $('#howBtn').addEventListener('click', () => show('#howto'));
  $('#howClose').addEventListener('click', () => hide('#howto'));
  $('#loginBack').addEventListener('click', () => { hide('#login'); show('#title'); });

  let pending = null;
  function resetLogin() {
    pending = null; $('#loginMsg').textContent = ''; $('#loginMsg').className = '';
    show('#loginBtns'); hide('#newBtns'); $('#pinIn').value = '';
    $('#nameIn').disabled = false; $('#pinIn').disabled = false;
  }
  function loginMsg(t, ok) { const el = $('#loginMsg'); el.textContent = t; el.className = ok ? 'ok' : ''; }
  $('#pinIn').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });
  $('#pinIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#loginGo').click(); });
  $('#nameIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#pinIn').focus(); });

  $('#loginGo').addEventListener('click', async () => {
    const name = $('#nameIn').value.trim(), pin = $('#pinIn').value.trim();
    if (!/^[가-힣a-zA-Z0-9]{1,8}$/.test(name)) return loginMsg('이름은 띄어쓰기 없이 한글·영어·숫자 8자까지 쓸 수 있어요.');
    if (!/^\d{4}$/.test(pin)) return loginMsg('비밀번호는 숫자 4자리예요.');
    $('#loginGo').disabled = true; loginMsg('확인하는 중…', true);
    let res;
    try { res = await findSave(name, pin); } catch (e) { res = { err: '확인하지 못했어요. 다시 눌러 주세요.' }; }
    $('#loginGo').disabled = false;
    if (res.err) return loginMsg(res.err);
    player.name = name; player.key = res.key; player.pinHash = res.h;
    if (res.isNew) {
      pending = res;
      loginMsg(`'${name}' 이름으로 새로 시작할까요? 비밀번호 4자리를 꼭 기억하세요!` + (res.online ? '' : ' (지금은 인터넷 저장이 안 돼서 이 태블릿에만 저장돼요)'), true);
      hide('#loginBtns'); show('#newBtns'); $('#nameIn').disabled = true; $('#pinIn').disabled = true;
      return;
    }
    if (!res.online) toast('인터넷 저장이 안 돼서 이 태블릿의 기록으로 시작해요');
    startPlay(res.state);
  });
  $('#newNo').addEventListener('click', resetLogin);
  $('#newYes').addEventListener('click', async () => {
    if (!pending) return;
    startPlay(null);
    await saveGame(true);
  });

  document.addEventListener('visibilitychange', () => { if (document.hidden && (state === 'play' || state === 'menu')) saveGame(true); });

  // ================================================================
  // 10. 시작
  // ================================================================
  $('#verText').textContent = VERSION;
  $('#menuVer').textContent = `${VERSION} · 기획 안매버 팀 · 제작 도움 푸르이든`;
  buildMap(); renderMap(); renderMinimap(); buildSprites(); buildSlimes(); resize();
  hero.x = START.x; hero.y = START.y;

  let lastT = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    const time = now / 1000;
    if (state === 'play') update(dt);
    if (hero.hurtT > 0) hero.hurtT -= dt;
    render(time);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // 확인용(개발자 도구에서만 사용)
  window.__legend = { hero, get tod() { return tod; }, set tod(v) { tod = v; }, startPlay, player, get slimes() { return slimes; } };
})();
