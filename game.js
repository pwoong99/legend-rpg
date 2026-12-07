/* (주인공)의 전설
 * 기획: 안매버 팀(변준형, 박성준) · 제작 도움: 푸르이든
 * 탑뷰 2D 픽셀 RPG — 시작 마을(집 안 들어가기, 이장님·대장장이·식당), 슬라임 들판(전리품·채집),
 * 가방(무기/재료/음식), 조이스틱·공격·점프·검기, HP·스태미나, 4분 낮밤, 이름+비밀번호 저장.
 */
'use strict';
(function () {
  const VERSION = 'v1.11';
  const $ = (s) => document.querySelector(s);

  // ================================================================
  // 1. 아이템
  // ================================================================
  const ITEMS = {
    // 무기: atk 공격력, cd 다시 휘두르기까지(초), blade 칼날 색, len 칼 길이
    old_sword: { cat: 'weapon', name: '낡은 검', atk: 15, cd: 0.38, blade: '#c9ced6', len: 12, desc: '처음부터 갖고 있던 검' },
    nov_dagger: { cat: 'weapon', name: '초보자의 단검', atk: 13, cd: 0.24, blade: '#e6edf5', len: 8, desc: '약하지만 아주 빠름' },
    nov_sword: { cat: 'weapon', name: '초보자의 검', atk: 19, cd: 0.38, blade: '#e6edf5', len: 12, desc: '균형 잡힌 검' },
    nov_axe: { cat: 'weapon', name: '초보자의 도끼', atk: 25, cd: 0.56, blade: '#b0b4bc', len: 11, axe: true, desc: '느리지만 강함' },
    steel_sword: { cat: 'weapon', name: '강철 검', atk: 30, cd: 0.36, blade: '#9fd8ff', len: 14, desc: '대장간의 자랑' },
    // 재료
    herb: { cat: 'mat', name: '약초', desc: '들판 풀숲에서 채집' },
    mushroom: { cat: 'mat', name: '버섯', desc: '나무 근처에서 채집' },
    stone: { cat: 'mat', name: '돌멩이', desc: '들판에서 주움' },
    branch: { cat: 'mat', name: '나뭇가지', desc: '나무 아래에서 주움' },
    jelly: { cat: 'mat', name: '슬라임 젤리', desc: '슬라임이 떨어뜨림' },
    // 음식: hp 회복, st 스태미나
    bread: { cat: 'food', name: '빵', hp: 25, desc: 'HP +25' },
    herb_tea: { cat: 'food', name: '약초차', hp: 15, st: 100, desc: 'HP +15, 스태미나 가득' },
    mush_soup: { cat: 'food', name: '버섯 수프', hp: 50, desc: 'HP +50' },
    jelly_pudding: { cat: 'food', name: '젤리 푸딩', hp: 35, st: 50, desc: 'HP +35, 스태미나 +50' },
    skewer: { cat: 'food', name: '꼬치 구이', hp: 70, desc: 'HP +70' },
  };
  const RECIPES = [
    { out: 'herb_tea', need: { herb: 2 } },
    { out: 'mush_soup', need: { mushroom: 2, herb: 1 } },
    { out: 'jelly_pudding', need: { jelly: 3 } },
    { out: 'skewer', need: { mushroom: 2, branch: 1, jelly: 1 } },
  ];
  const SHOPS = {
    smith: { title: '대장간', items: [{ id: 'nov_dagger', price: 30 }, { id: 'nov_sword', price: 45 }, { id: 'nov_axe', price: 60 }, { id: 'steel_sword', price: 150 }] },
    inn: { title: '마을 식당', items: [{ id: 'bread', price: 8 }, { id: 'herb_tea', price: 15 }, { id: 'skewer', price: 30 }] },
  };
  const NOVICE = ['nov_dagger', 'nov_sword', 'nov_axe'];

  // ================================================================
  // 2. 장면(지도) — 바깥 세계 + 집 안
  // ================================================================
  const TILE = 16;
  const T = { GRASS: 0, PATH: 1, WATER: 2, TREE: 3, ROOF: 4, WALL: 5, FENCE: 6, FLOWER: 7, STONE: 8,
    DOOR: 9, ROCK: 10, WELL: 11, WINDOW: 12, BARREL: 13, SIGN: 14,
    FLOOR: 15, IWALL: 16, BED: 17, TABLE: 18, SHELF: 19, POT: 20, ANVIL: 21, COUNTER: 22, RUG: 23, EXIT: 24 };
  const SOLID = new Set([T.WATER, T.TREE, T.ROOF, T.WALL, T.FENCE, T.ROCK, T.WELL, T.DOOR, T.WINDOW, T.BARREL, T.SIGN,
    T.IWALL, T.BED, T.TABLE, T.SHELF, T.POT, T.ANVIL, T.COUNTER]);
  const VIL = { x0: 4, y0: 6, x1: 28, y1: 40 };
  const WARP = { x: 16 * TILE + 8, y: 23 * TILE + 8 };
  const START = { x: 16 * TILE + 8, y: 26 * TILE + 12 };
  const CYCLE = 480;
  const HOUSES = [
    { id: 'chief', x: 6, y: 9, name: '이장님 댁' },
    { id: 'smith', x: 21, y: 9, name: '대장간' },
    { id: 'inn', x: 6, y: 31, name: '마을 식당' },
    { id: 'home', x: 21, y: 31, name: '빈 집 (내 쉼터)' },
  ];
  HOUSES.forEach((h) => { h.dx = h.x + 2; h.dy = h.y + 4; h.front = { x: h.dx * TILE + 8, y: (h.dy + 1) * TILE + 10 }; });

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeScene(id, w, h, oob) {
    return { id, w, h, oob, map: new Uint8Array(w * h), base: new Uint8Array(w * h), canvas: null, lights: [], signs: [], name: '' };
  }
  const gT = (S, x, y) => (x < 0 || y < 0 || x >= S.w || y >= S.h) ? S.oob : S.map[y * S.w + x];
  const sT = (S, x, y, t) => { if (x >= 0 && y >= 0 && x < S.w && y < S.h) S.map[y * S.w + x] = t; };
  const fT = (S, x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) sT(S, x, y, t); };
  const deco = (S, x, y, t) => { S.base[y * S.w + x] = gT(S, x, y) === T.STONE ? T.STONE : T.GRASS; sT(S, x, y, t); };

  const world = makeScene('world', 64, 48, T.TREE);
  world.name = '시작 마을';
  const scenes = { world };
  let cur = world;
  const getT = (x, y) => gT(cur, x, y);

  function buildWorld() {
    const S = world, r = rng(20261204);
    for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) {
      if (x < 2 || y < 2 || x >= S.w - 2 || y >= S.h - 2) { sT(S, x, y, T.TREE); continue; }
      if (x >= VIL.x0 - 1 && x <= VIL.x1 + 1 && y >= VIL.y0 - 1 && y <= VIL.y1 + 1) continue;
      const v = r();
      if (v < 0.07) sT(S, x, y, T.TREE); else if (v < 0.09) sT(S, x, y, T.ROCK); else if (v < 0.12) sT(S, x, y, T.FLOWER);
    }
    const pond = (cx, cy, rx, ry) => {
      for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry; if (dx * dx + dy * dy <= 1) sT(S, x, y, T.WATER);
      }
    };
    pond(46, 12, 6, 4); pond(51, 36, 5, 3);
    for (let y = VIL.y0; y <= VIL.y1; y++) for (let x = VIL.x0; x <= VIL.x1; x++) {
      const edge = x === VIL.x0 || x === VIL.x1 || y === VIL.y0 || y === VIL.y1;
      sT(S, x, y, edge ? T.FENCE : (r() < 0.05 ? T.FLOWER : T.GRASS));
    }
    fT(S, 12, 22, 48, 24, T.PATH);
    fT(S, 15, 8, 17, 45, T.PATH);
    fT(S, 12, 19, 20, 27, T.STONE);
    HOUSES.forEach((h) => {
      fT(S, h.x, h.y, h.x + 4, h.y + 2, T.ROOF);
      fT(S, h.x, h.y + 3, h.x + 4, h.y + 4, T.WALL);
      sT(S, h.x + 1, h.y + 3, T.WINDOW); sT(S, h.x + 3, h.y + 3, T.WINDOW); sT(S, h.dx, h.dy, T.DOOR);
      const py = h.dy + 1;
      if (h.dx < 15) fT(S, h.dx, py, 14, py, T.PATH); else fT(S, 18, py, h.dx, py, T.PATH);
    });
    deco(S, 11, 17, T.WELL);
    deco(S, 11, 13, T.BARREL); deco(S, 26, 13, T.BARREL); deco(S, 26, 14, T.BARREL); deco(S, 11, 35, T.BARREL);
    S.signs = [
      { tx: 30, ty: 21, lines: ['[표지판] 동쪽: 슬라임 들판', '슬라임이 살고 있어요. 조심하세요!', '약초·버섯·돌멩이·나뭇가지는 위로 지나가면 주울 수 있어요.'] },
      { tx: 19, ty: 20, lines: ['[표지판] 마을 광장', '가운데에 있는 것은 고장 난 순간이동 장치(이동기)예요.'] },
      { tx: 18, ty: 42, lines: ['[표지판] 남쪽 숲길', '나무가 쓰러져 길이 막혀 있어요. 다음 단계에서 열릴 거예요.'] },
    ];
    S.signs.forEach((s) => deco(S, s.tx, s.ty, T.SIGN));
    fT(S, 15, 44, 17, 45, T.TREE);
  }

  // 집 안: 12 x 9칸. 위 2줄은 벽, 아래 가운데 2칸이 나가는 문
  const RW = 12, RH = 9;
  function buildRoom(h) {
    const S = makeScene(h.id, RW, RH, T.IWALL);
    S.name = h.name; S.house = h;
    fT(S, 0, 0, RW - 1, RH - 1, T.IWALL);
    fT(S, 1, 2, RW - 2, RH - 2, T.FLOOR);
    sT(S, 5, RH - 1, T.EXIT); sT(S, 6, RH - 1, T.EXIT);
    const put = (x, y, t) => { S.base[y * RW + x] = T.FLOOR; sT(S, x, y, t); };
    if (h.id === 'chief') {
      put(2, 2, T.SHELF); put(3, 2, T.SHELF); put(9, 2, T.BED); put(9, 3, T.BED);
      fT(S, 4, 5, 7, 6, T.RUG); put(5, 4, T.TABLE); put(6, 4, T.TABLE); put(1, 6, T.POT);
    } else if (h.id === 'smith') {
      put(2, 2, T.POT); put(3, 3, T.ANVIL); put(8, 2, T.SHELF); put(9, 2, T.SHELF); put(10, 2, T.SHELF);
      for (let x = 4; x <= 8; x++) put(x, 4, T.COUNTER);
    } else if (h.id === 'inn') {
      put(2, 2, T.POT); put(3, 2, T.SHELF);
      for (let x = 5; x <= 8; x++) put(x, 3, T.COUNTER);
      put(2, 5, T.TABLE); put(3, 5, T.TABLE); put(8, 5, T.TABLE); put(9, 5, T.TABLE);
    } else if (h.id === 'home') {
      put(9, 2, T.BED); put(9, 3, T.BED); put(2, 2, T.POT); put(3, 2, T.SHELF);
      fT(S, 4, 4, 7, 5, T.RUG); put(5, 6, T.TABLE);
    }
    scenes[h.id] = S;
    return S;
  }

  const inVillagePx = (x, y) => cur !== world ||
    (x > VIL.x0 * TILE && x < (VIL.x1 + 1) * TILE && y > VIL.y0 * TILE && y < (VIL.y1 + 1) * TILE);

  // ================================================================
  // 3. 타일 그리기
  // ================================================================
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

  function drawBase(S, g, b, px, py, r, x, y) {
    const t = (xx, yy) => gT(S, xx, yy);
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
      if (t(x, y - 1) !== T.WATER) g.fillRect(px, py, 16, 1);
      if (t(x, y + 1) !== T.WATER) g.fillRect(px, py + 15, 16, 1);
      if (t(x - 1, y) !== T.WATER) g.fillRect(px, py, 1, 16);
      if (t(x + 1, y) !== T.WATER) g.fillRect(px + 15, py, 1, 16);
    } else if (b === T.FLOOR) {
      g.fillStyle = '#a8743e'; g.fillRect(px, py, 16, 16);
      g.fillStyle = '#8a5a2c';
      for (let row = 0; row < 4; row++) {
        g.fillRect(px, py + row * 4 + 3, 16, 1);
        g.fillRect(px + ((row * 7 + x * 5) % 16), py + row * 4, 1, 3);
      }
      speckle(g, px, py, r, 5, ['#b88450', '#94622f']);
    }
  }

  function drawWall(S, g, px, py, x, y) {
    const t = (xx, yy) => gT(S, xx, yy);
    const isW = (v) => v === T.WALL || v === T.WINDOW || v === T.DOOR;
    g.fillStyle = '#dcc79c'; g.fillRect(px, py, 16, 16);
    g.fillStyle = '#c9b387';
    for (let i = 0; i < 4; i++) g.fillRect(px + ((x * 7 + i * 5) % 14), py + 3 + i * 3, 3, 1);
    g.fillStyle = '#6e4a2a';
    if (!isW(t(x - 1, y))) g.fillRect(px, py, 2, 16);
    if (!isW(t(x + 1, y))) g.fillRect(px + 14, py, 2, 16);
    if (t(x, y - 1) === T.ROOF) { g.fillStyle = '#9d855a'; g.fillRect(px, py, 16, 2); }
    if (!isW(t(x, y + 1))) { g.fillStyle = '#8c7a58'; g.fillRect(px, py + 15, 16, 1); }
  }

  function drawTop(S, g, tt, px, py, r, x, y) {
    const t = (xx, yy) => gT(S, xx, yy);
    switch (tt) {
      case T.TREE: {
        g.fillStyle = '#6b4423'; g.fillRect(px + 7, py + 11, 2, 5);
        for (let yy = 0; yy < 14; yy++) for (let xx = 0; xx < 16; xx++) {
          const d = Math.hypot(xx + 0.5 - 8, yy + 0.5 - 6.5);
          if (d <= 6.6) {
            let c = '#2f7a35';
            if (Math.hypot(xx + 0.5 - 6, yy + 0.5 - 4.5) < 3) c = '#3f9440'; else if (d > 5 && yy > 8) c = '#235e29';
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
        if (t(x, y - 1) !== T.ROOF) g.fillRect(px, py, 16, 2);
        if (t(x - 1, y) !== T.ROOF) g.fillRect(px, py, 1, 16);
        if (t(x + 1, y) !== T.ROOF) g.fillRect(px + 15, py, 1, 16);
        if (t(x, y + 1) !== T.ROOF) { g.fillStyle = '#5a2412'; g.fillRect(px, py + 14, 16, 2); }
        break;
      }
      case T.WALL: drawWall(S, g, px, py, x, y); break;
      case T.WINDOW:
        drawWall(S, g, px, py, x, y);
        g.fillStyle = '#6e4a2a'; g.fillRect(px + 3, py + 4, 10, 9);
        g.fillStyle = '#3a5470'; g.fillRect(px + 4, py + 5, 8, 7);
        g.fillStyle = '#6e4a2a'; g.fillRect(px + 7, py + 5, 2, 7); g.fillRect(px + 4, py + 8, 8, 1);
        g.fillStyle = '#7fa6c8'; g.fillRect(px + 4, py + 5, 2, 1);
        S.lights.push({ x: px + 8, y: py + 9, r: 34, a: 0.9, warm: true });
        break;
      case T.DOOR:
        drawWall(S, g, px, py, x, y);
        g.fillStyle = '#4e2e14'; g.fillRect(px + 3, py + 1, 10, 15);
        g.fillStyle = '#7a4a22'; g.fillRect(px + 4, py + 2, 8, 14);
        g.fillStyle = '#5e3816'; g.fillRect(px + 6, py + 2, 1, 14); g.fillRect(px + 9, py + 2, 1, 14);
        g.fillStyle = '#e0c060'; g.fillRect(px + 10, py + 9, 1, 1);
        break;
      case T.FENCE: {
        const isF = (v) => v === T.FENCE;
        const hor = isF(t(x - 1, y)) || isF(t(x + 1, y)), ver = isF(t(x, y - 1)) || isF(t(x, y + 1));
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
        pcircle(g, px, py, 8, 8.5, 7, '#5a5a62'); pcircle(g, px, py, 8, 8.5, 6, '#9a9aa2'); pcircle(g, px, py, 8, 8.5, 4, '#2d5f9a');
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
      // ----- 집 안 -----
      case T.IWALL:
        if (y < 2 && x > 0 && x < S.w - 1) {
          g.fillStyle = '#d9c4a0'; g.fillRect(px, py, 16, 16);
          g.fillStyle = '#cbb48c'; for (let i = 0; i < 3; i++) g.fillRect(px + ((x * 5 + i * 6) % 14), py + 2 + i * 4, 2, 1);
          if (y === 0) { g.fillStyle = '#5a3a1a'; g.fillRect(px, py, 16, 3); }
          if (y === 1) { g.fillStyle = '#8a5a2c'; g.fillRect(px, py + 9, 16, 7); g.fillStyle = '#6e4422'; g.fillRect(px, py + 9, 16, 1); g.fillRect(px + (x % 2 ? 4 : 12), py + 10, 1, 6); }
        } else {
          g.fillStyle = '#2a1a10'; g.fillRect(px, py, 16, 16);
          g.fillStyle = '#3a2618'; g.fillRect(px + 2, py + 2, 12, 12);
        }
        break;
      case T.EXIT:
        g.fillStyle = '#a8743e'; g.fillRect(px, py, 16, 16);
        g.fillStyle = '#1a0f08'; g.fillRect(px, py + 8, 16, 8);
        g.fillStyle = '#7a2a2a'; g.fillRect(px + 1, py + 2, 14, 6);
        g.fillStyle = '#a84a3a'; g.fillRect(px + 1, py + 3, 14, 1); g.fillRect(px + 1, py + 6, 14, 1);
        break;
      case T.RUG:
        g.fillStyle = '#9a3a3a'; g.fillRect(px, py, 16, 16);
        g.fillStyle = '#c8a050';
        if (t(x, y - 1) !== T.RUG) g.fillRect(px, py + 1, 16, 1);
        if (t(x, y + 1) !== T.RUG) g.fillRect(px, py + 14, 16, 1);
        if (t(x - 1, y) !== T.RUG) g.fillRect(px + 1, py, 1, 16);
        if (t(x + 1, y) !== T.RUG) g.fillRect(px + 14, py, 1, 16);
        g.fillStyle = '#b85050'; g.fillRect(px + 6, py + 6, 4, 4);
        break;
      case T.BED: {
        const top = t(x, y - 1) !== T.BED;
        g.fillStyle = '#5a3416'; g.fillRect(px + 1, py + (top ? 1 : 0), 14, top ? 15 : 14);
        g.fillStyle = '#7a4a22'; g.fillRect(px + 2, py + (top ? 2 : 0), 12, top ? 14 : 13);
        if (top) { g.fillStyle = '#f4f0e6'; g.fillRect(px + 3, py + 3, 10, 5); g.fillStyle = '#4a7ac0'; g.fillRect(px + 2, py + 10, 12, 6); }
        else { g.fillStyle = '#4a7ac0'; g.fillRect(px + 2, py, 12, 11); g.fillStyle = '#3a62a0'; g.fillRect(px + 2, py + 4, 12, 1); }
        break;
      }
      case T.TABLE:
        g.fillStyle = '#4e2e14'; g.fillRect(px + 1, py + 4, 14, 9);
        g.fillStyle = '#9a6a38'; g.fillRect(px + 1, py + 3, 14, 8);
        g.fillStyle = '#b8844a'; g.fillRect(px + 2, py + 4, 12, 1);
        g.fillStyle = '#4e2e14'; g.fillRect(px + 2, py + 11, 2, 4); g.fillRect(px + 12, py + 11, 2, 4);
        if ((x + y) % 2) { g.fillStyle = '#e8e0d0'; g.fillRect(px + 6, py + 5, 4, 3); }
        break;
      case T.SHELF:
        g.fillStyle = '#4e2e14'; g.fillRect(px + 1, py, 14, 16);
        g.fillStyle = '#7a4a22'; g.fillRect(px + 2, py + 1, 12, 14);
        g.fillStyle = '#4e2e14'; g.fillRect(px + 2, py + 6, 12, 1); g.fillRect(px + 2, py + 11, 12, 1);
        for (let i = 0; i < 5; i++) { g.fillStyle = ['#c04a4a', '#4a7ac0', '#e0c060', '#5aa04a', '#a070c0'][(i + x) % 5]; g.fillRect(px + 3 + i * 2, py + 2 + (i % 2), 2, 4 - (i % 2)); g.fillRect(px + 3 + ((i * 3) % 10), py + 8, 2, 3); }
        break;
      case T.POT:
        g.fillStyle = '#5a5a62'; g.fillRect(px + 1, py + 6, 14, 10);
        g.fillStyle = '#7a7a84'; g.fillRect(px + 2, py + 7, 12, 8);
        g.fillStyle = '#ff9a3a'; g.fillRect(px + 5, py + 11, 6, 3); g.fillStyle = '#ffe07a'; g.fillRect(px + 7, py + 12, 2, 2);
        g.fillStyle = '#2a2a30'; g.fillRect(px + 3, py + 2, 10, 6);
        g.fillStyle = '#44444c'; g.fillRect(px + 3, py + 2, 10, 1);
        break;
      case T.ANVIL:
        g.fillStyle = '#3a3a42'; g.fillRect(px + 5, py + 9, 6, 6);
        g.fillStyle = '#5a5a64'; g.fillRect(px + 1, py + 5, 14, 5);
        g.fillStyle = '#8a8a94'; g.fillRect(px + 1, py + 5, 14, 1);
        g.fillStyle = '#2a2a30'; g.fillRect(px + 3, py + 15, 10, 1);
        break;
      case T.COUNTER:
        g.fillStyle = '#4e2e14'; g.fillRect(px, py + 2, 16, 14);
        g.fillStyle = '#9a6a38'; g.fillRect(px, py + 2, 16, 5);
        g.fillStyle = '#b8844a'; g.fillRect(px, py + 2, 16, 1);
        g.fillStyle = '#6e4422'; g.fillRect(px, py + 8, 16, 8);
        g.fillStyle = '#5a3818'; g.fillRect(px + 7, py + 9, 1, 7);
        break;
    }
  }

  const FULL = new Set([T.ROOF, T.WALL, T.WINDOW, T.DOOR, T.IWALL, T.EXIT, T.RUG]);
  const BASES = new Set([T.GRASS, T.PATH, T.STONE, T.WATER, T.FLOOR]);
  function renderScene(S) {
    S.canvas = document.createElement('canvas');
    S.canvas.width = S.w * TILE; S.canvas.height = S.h * TILE;
    const g = S.canvas.getContext('2d'), r = rng(S === world ? 777 : S.id.length * 131);
    S.lights = [];
    for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) {
      const t = gT(S, x, y), px = x * TILE, py = y * TILE;
      if (!FULL.has(t)) drawBase(S, g, BASES.has(t) ? t : S.base[y * S.w + x], px, py, r, x, y);
      drawTop(S, g, t, px, py, r, x, y);
    }
    if (S === world) S.lights.push({ x: WARP.x, y: WARP.y, r: 44, a: 0.8, warp: true });
  }

  const MM = 3;
  const mmBase = document.createElement('canvas');
  const MMCOL = { [T.GRASS]: '#5aa04a', [T.PATH]: '#d2b07a', [T.WATER]: '#3c7fc6', [T.TREE]: '#25622c', [T.ROOF]: '#c0603a',
    [T.WALL]: '#d8c49a', [T.WINDOW]: '#d8c49a', [T.DOOR]: '#7a4a22', [T.FENCE]: '#8a6a40', [T.FLOWER]: '#6cb556',
    [T.STONE]: '#bcb5a5', [T.ROCK]: '#8f8f96', [T.WELL]: '#9a9aa2', [T.BARREL]: '#8a5a2e', [T.SIGN]: '#c09a60' };
  function renderMinimap() {
    mmBase.width = world.w * MM; mmBase.height = world.h * MM;
    const g = mmBase.getContext('2d');
    for (let y = 0; y < world.h; y++) for (let x = 0; x < world.w; x++) { g.fillStyle = MMCOL[gT(world, x, y)] || '#5aa04a'; g.fillRect(x * MM, y * MM, MM, MM); }
    g.fillStyle = '#b080ff'; g.fillRect(16 * MM - 1, 23 * MM - 1, MM + 2, MM + 2);
  }

  // ================================================================
  // 4. 캐릭터·아이템 그림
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

  const HERO_PAL = { hair: '#1c1c24', hairL: '#3b3b4c', skin: '#f1c597', skinD: '#dfa97c', eye: '#6b3e1c', shine: '#fff4e0',
    brow: '#2a1a14', shirt: '#e8dcc0', shirtD: '#cbbb96', pants: '#6f5a36', patch: '#9a5f3a', cuff: '#d8c9a3',
    boot: '#7a4a1e', sole: '#4f3018', belt: '#4a2e18', buckle: '#b9b9c2', strap: '#5e3d1e', bag: '#a0703a', bagD: '#7d5228', mouth: '#c98a68' };

  function legs(R, f, P) {
    const L = f === 1 ? -1 : 0, Rr = f === 2 ? -1 : 0;
    R(4, 17 + L, 3, 1, P.pants); R(4, 18 + L, 3, 1, P.cuff); R(4, 19 + L, 3, 2, P.boot); R(4, 20 + L, 3, 1, P.sole);
    R(9, 17 + Rr, 3, 1, P.pants); R(9, 18 + Rr, 3, 1, P.cuff); R(9, 19 + Rr, 3, 2, P.boot); R(9, 20 + Rr, 3, 1, P.sole);
  }
  function heroDown(R, f, P) {
    R(3, 0, 2, 1, P.hair); R(7, 0, 2, 1, P.hair); R(11, 0, 2, 1, P.hair); R(2, 1, 12, 1, P.hair);
    R(1, 2, 14, 3, P.hair); R(5, 2, 3, 1, P.hairL); R(10, 3, 2, 1, P.hairL);
    R(3, 5, 10, 5, P.skin); R(4, 9, 8, 1, P.skinD);
    R(1, 5, 2, 4, P.hair); R(13, 5, 2, 4, P.hair);
    R(3, 5, 10, 1, P.hair); R(3, 6, 1, 1, P.hair); R(6, 6, 2, 1, P.hair); R(9, 6, 1, 1, P.hair); R(12, 6, 1, 1, P.hair);
    R(4, 7, 2, 1, P.brow); R(10, 7, 2, 1, P.brow);
    R(4, 8, 2, 2, P.eye); R(10, 8, 2, 2, P.eye); R(4, 8, 1, 1, P.shine); R(10, 8, 1, 1, P.shine);
    R(7, 9, 2, 1, P.mouth);
    R(4, 10, 8, 4, P.shirt); R(4, 13, 8, 1, P.shirtD);
    R(3, 10, 1, 2, P.shirt); R(12, 10, 1, 2, P.shirt); R(3, 12, 1, 2, P.skin); R(12, 12, 1, 2, P.skin);
    if (P.strap) { R(5, 10, 1, 1, P.strap); R(6, 11, 1, 1, P.strap); R(7, 12, 1, 1, P.strap); R(8, 12, 1, 1, P.strap); R(9, 13, 1, 1, P.strap); }
    R(4, 14, 8, 1, P.belt); R(7, 14, 2, 1, P.buckle);
    if (P.bag) { R(11, 13, 3, 3, P.bag); R(11, 13, 3, 1, P.bagD); }
    R(4, 15, 7, 2, P.pants); if (P.patch) { R(5, 15, 1, 1, P.patch); R(9, 16, 1, 1, P.patch); }
    legs(R, f, P);
    if (P.extra) P.extra(R);
  }
  function heroUp(R, f, P) {
    R(3, 0, 2, 1, P.hair); R(7, 0, 2, 1, P.hair); R(11, 0, 2, 1, P.hair); R(2, 1, 12, 1, P.hair);
    R(1, 2, 14, 7, P.hair); R(5, 2, 4, 1, P.hairL); R(9, 4, 3, 1, P.hairL); R(3, 9, 10, 1, P.hair);
    R(6, 9, 4, 1, P.skinD);
    R(4, 10, 8, 4, P.shirt); R(4, 13, 8, 1, P.shirtD);
    R(3, 10, 1, 2, P.shirt); R(12, 10, 1, 2, P.shirt); R(3, 12, 1, 2, P.skin); R(12, 12, 1, 2, P.skin);
    R(10, 10, 1, 1, P.strap); R(9, 11, 1, 1, P.strap); R(8, 12, 1, 1, P.strap); R(7, 12, 1, 1, P.strap); R(6, 13, 1, 1, P.strap);
    R(4, 14, 8, 1, P.belt);
    R(2, 13, 3, 3, P.bag); R(2, 13, 3, 1, P.bagD);
    R(5, 15, 7, 2, P.pants); R(10, 15, 1, 1, P.patch);
    legs(R, f, P);
  }
  function heroSide(R, f, P) {
    R(4, 0, 2, 1, P.hair); R(8, 0, 2, 1, P.hair); R(3, 1, 10, 1, P.hair); R(2, 2, 12, 3, P.hair); R(6, 2, 3, 1, P.hairL);
    R(6, 5, 7, 5, P.skin); R(7, 9, 5, 1, P.skinD);
    R(2, 5, 4, 4, P.hair); R(6, 5, 7, 1, P.hair); R(8, 6, 1, 1, P.hair); R(11, 6, 1, 1, P.hair);
    R(6, 7, 1, 2, P.skinD);
    R(10, 7, 2, 1, P.brow); R(10, 8, 2, 2, P.eye); R(10, 8, 1, 1, P.shine); R(12, 9, 1, 1, P.mouth);
    R(2, 12, 3, 3, P.bag); R(2, 12, 3, 1, P.bagD);
    R(5, 10, 6, 4, P.shirt); R(5, 13, 6, 1, P.shirtD);
    R(9, 10, 1, 1, P.strap); R(8, 11, 1, 1, P.strap); R(7, 12, 1, 1, P.strap); R(6, 13, 1, 1, P.strap);
    R(5, 14, 6, 1, P.belt);
    const ax = f === 1 ? 1 : (f === 2 ? -1 : 0);
    R(7 + ax, 11, 2, 2, P.shirt); R(7 + ax, 13, 2, 1, P.skin);
    R(5, 15, 6, 2, P.pants); R(6, 15, 1, 1, P.patch);
    const leg = (lx) => { R(lx, 17, 3, 1, P.pants); R(lx, 18, 3, 1, P.cuff); R(lx, 19, 4, 2, P.boot); R(lx, 20, 4, 1, P.sole); };
    if (f === 0) { leg(6); leg(7); } else if (f === 1) { leg(4); leg(8); } else { leg(8); leg(4); }
  }
  // 머리(0~9줄) 아래에 목 한 줄을 넣고 몸은 한 칸 내려 그림
  function personSprite(fn, f, P, neck) {
    return makeSprite(16, 22, (R) => {
      R(neck[0], 10, neck[1], 1, P.skinD);
      fn((x, y, w, h, c) => R(x, y >= 10 ? y + 1 : y, w, h, c), f, P);
    });
  }
  const heroSpr = { down: [], up: [], side: [] };

  // 마을 사람(아래를 보는 모습)
  const NPC_PAL = {
    chief: Object.assign({}, HERO_PAL, { hair: '#e4e4e4', hairL: '#ffffff', brow: '#f4f4f4', shirt: '#7a5a9a', shirtD: '#5a3f78',
      pants: '#5a3f78', cuff: '#5a3f78', belt: '#d8b040', buckle: '#d8b040', strap: null, bag: null, patch: null, boot: '#5a3a1a',
      extra: (R) => { R(4, 10, 8, 3, '#f4f4f4'); R(5, 13, 6, 1, '#f4f4f4'); R(13, 9, 1, 12, '#8a5a2a'); R(12, 8, 3, 2, '#8a5a2a'); } }),
    granny: Object.assign({}, HERO_PAL, { hair: '#a8a8b0', hairL: '#c8c8d0', shirt: '#3a7a5a', shirtD: '#2a5a42', pants: '#3a7a5a',
      cuff: '#3a7a5a', strap: null, bag: null, patch: null, belt: '#e8dcc0', buckle: '#e8dcc0' }),
    smith: Object.assign({}, HERO_PAL, { hair: '#6a3a1a', hairL: '#8a5a2a', skin: '#e0a878', skinD: '#c88a5a', shirt: '#8a8a90', shirtD: '#6a6a72',
      pants: '#3a3a44', cuff: '#3a3a44', strap: null, bag: null, patch: null, belt: '#5a3a1a', buckle: '#5a3a1a',
      extra: (R) => { R(5, 11, 6, 6, '#7a4a22'); R(5, 11, 6, 1, '#5a3416'); } }),
    cook: Object.assign({}, HERO_PAL, { hair: '#5a2a1a', hairL: '#7a4a2a', shirt: '#f4f0e6', shirtD: '#d8d0c0', pants: '#c0504a',
      cuff: '#c0504a', strap: null, bag: null, patch: null, belt: '#c0504a', buckle: '#c0504a',
      extra: (R) => { R(4, 0, 8, 2, '#ffffff'); R(5, 11, 6, 5, '#ffffff'); } }),
  };
  const npcSpr = {};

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
    green: { hp: 30, dmg: 8, spd: 55, sight: 90, col: ['#72d66a', '#3c9a3f', '#e6ffe0'], gold: [1, 3] },
    blue: { hp: 52, dmg: 12, spd: 68, sight: 118, col: ['#6aa8ff', '#3a64c8', '#e6f0ff'], gold: [3, 6] },
  };
  const slimeSpr = {};

  // 아이템 그림 (12x12)
  function swordIcon(R, blade, hilt) {
    for (let i = 0; i < 7; i++) R(4 + i, 7 - i, 2, 2, blade);
    R(2, 7, 5, 1, '#c9a040'); R(4, 5, 1, 5, '#c9a040'); R(1, 9, 3, 2, hilt);
  }
  const ICON_DRAW = {
    old_sword: (R) => swordIcon(R, '#a8aeb8', '#7a4a1e'),
    nov_sword: (R) => swordIcon(R, '#e6edf5', '#8a5a2a'),
    steel_sword: (R) => swordIcon(R, '#9fd8ff', '#c9a040'),
    nov_dagger: (R) => { for (let i = 0; i < 5; i++) R(5 + i, 6 - i, 2, 2, '#e6edf5'); R(3, 7, 4, 1, '#c9a040'); R(2, 8, 3, 3, '#7a4a1e'); },
    nov_axe: (R) => { for (let i = 0; i < 9; i++) R(2 + i, 10 - i, 1, 2, '#8a5a2a'); R(7, 0, 4, 6, '#b0b4bc'); R(6, 1, 1, 4, '#b0b4bc'); R(10, 0, 1, 6, '#e6edf5'); },
    herb: (R) => { R(5, 6, 1, 5, '#3f7d34'); R(2, 3, 4, 3, '#5ac04a'); R(6, 1, 4, 4, '#6cd25a'); R(3, 7, 3, 2, '#4ca83e'); },
    mushroom: (R) => { R(1, 2, 10, 4, '#d04a3a'); R(3, 1, 6, 1, '#d04a3a'); R(3, 3, 2, 1, '#fff'); R(7, 2, 2, 1, '#fff'); R(4, 6, 4, 5, '#f4e8d0'); },
    stone: (R) => { R(2, 4, 8, 6, '#93939b'); R(3, 3, 5, 1, '#93939b'); R(3, 4, 3, 2, '#b3b3bb'); R(2, 9, 8, 1, '#6a6a72'); },
    branch: (R) => { for (let i = 0; i < 9; i++) R(1 + i, 9 - i, 2, 1, '#8a5a2a'); R(5, 3, 1, 3, '#8a5a2a'); R(6, 2, 2, 1, '#5ac04a'); },
    jelly: (R) => { R(2, 4, 8, 6, '#72d66a'); R(3, 3, 6, 1, '#72d66a'); R(3, 9, 6, 1, '#3c9a3f'); R(3, 4, 2, 2, '#e6ffe0'); },
    bread: (R) => { R(1, 4, 10, 6, '#d8963a'); R(2, 3, 8, 1, '#d8963a'); R(2, 4, 8, 2, '#f0b860'); R(3, 5, 1, 1, '#a86a20'); R(6, 5, 1, 1, '#a86a20'); },
    herb_tea: (R) => { R(2, 4, 7, 6, '#f4f0e6'); R(3, 5, 5, 2, '#7ab050'); R(9, 5, 2, 3, '#f4f0e6'); R(4, 1, 1, 2, '#ddd'); R(6, 0, 1, 3, '#ddd'); },
    mush_soup: (R) => { R(1, 5, 10, 5, '#8a5a2a'); R(2, 4, 8, 2, '#e0a050'); R(4, 4, 2, 1, '#d04a3a'); R(3, 1, 1, 2, '#ddd'); R(7, 0, 1, 3, '#ddd'); },
    jelly_pudding: (R) => { R(2, 8, 8, 2, '#f4f0e6'); R(3, 3, 6, 5, '#7ad66a'); R(4, 2, 4, 1, '#7ad66a'); R(4, 4, 2, 2, '#e6ffe0'); R(5, 0, 2, 2, '#d04a3a'); },
    skewer: (R) => { for (let i = 0; i < 10; i++) R(1 + i, 10 - i, 1, 1, '#c9a060'); R(3, 6, 3, 3, '#a85a2a'); R(6, 3, 3, 3, '#d04a3a'); R(8, 1, 2, 2, '#a85a2a'); },
    gold: (R) => { R(2, 1, 4, 6, '#f0c030'); R(1, 2, 6, 4, '#f0c030'); R(2, 2, 2, 2, '#fff0a0'); R(3, 3, 2, 2, '#c89a10'); },
  };
  const iconSpr = {}, iconURL = {};
  const nodeSpr = {};

  function buildSprites() {
    for (let f = 0; f < 3; f++) {
      heroSpr.down[f] = personSprite(heroDown, f, HERO_PAL, [6, 4]);
      heroSpr.up[f] = personSprite(heroUp, f, HERO_PAL, [6, 4]);
      heroSpr.side[f] = personSprite(heroSide, f, HERO_PAL, [7, 3]);
    }
    for (const k in NPC_PAL) npcSpr[k] = personSprite(heroDown, 0, NPC_PAL[k], [6, 4]);
    for (const k in KINDS) {
      const [c, d, h] = KINDS[k].col;
      slimeSpr[k] = { n: slimeSprite(14, 11, c, d, h), wide: slimeSprite(16, 9, c, d, h), tall: slimeSprite(12, 13, c, d, h) };
    }
    for (const id in ICON_DRAW) {
      const size = id === 'gold' ? 8 : 12;
      iconSpr[id] = makeSprite(size, size, ICON_DRAW[id]);
      iconURL[id] = iconSpr[id].toDataURL();
    }
    nodeSpr.herb = makeSprite(10, 7, (R) => { R(1, 3, 2, 4, '#3f9440'); R(4, 1, 2, 6, '#5ac04a'); R(7, 2, 2, 5, '#4ca83e'); R(4, 0, 2, 1, '#9cf07a'); R(5, 3, 1, 1, '#ffffff'); });
    nodeSpr.mushroom = makeSprite(9, 8, (R) => { R(0, 1, 9, 3, '#d04a3a'); R(2, 0, 5, 1, '#d04a3a'); R(2, 1, 2, 1, '#fff'); R(6, 2, 1, 1, '#fff'); R(3, 4, 3, 4, '#f4e8d0'); });
    nodeSpr.stone = makeSprite(8, 5, (R) => { R(0, 1, 8, 4, '#93939b'); R(1, 0, 5, 1, '#93939b'); R(1, 1, 3, 1, '#c3c3cb'); R(0, 4, 8, 1, '#6a6a72'); });
    nodeSpr.branch = makeSprite(11, 5, (R) => { R(0, 3, 4, 1, '#8a5a2a'); R(3, 2, 4, 1, '#8a5a2a'); R(6, 1, 5, 1, '#8a5a2a'); R(4, 0, 1, 2, '#8a5a2a'); R(9, 0, 2, 1, '#5ac04a'); });
  }

  // ================================================================
  // 5. 소리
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
    coin: () => { tone(1320, 0.06, 'square', 0.05); setTimeout(() => tone(1760, 0.08, 'square', 0.05), 60); },
    pick: () => tone(880, 0.09, 'triangle', 0.09, 1320),
    eat: () => { noise(0.08, 0.2, 700); setTimeout(() => noise(0.08, 0.2, 600), 120); setTimeout(() => tone(660, 0.15, 'triangle', 0.08, 990), 240); },
    cook: () => { noise(0.5, 0.12, 2500); setTimeout(() => tone(784, 0.12, 'triangle', 0.09), 450); setTimeout(() => tone(1047, 0.18, 'triangle', 0.09), 570); },
    door: () => { tone(220, 0.08, 'square', 0.06); setTimeout(() => tone(165, 0.1, 'square', 0.06), 80); },
    equip: () => { tone(1200, 0.05, 'square', 0.05); setTimeout(() => tone(1600, 0.06, 'square', 0.05), 50); },
    save: () => { tone(660, 0.08, 'triangle', 0.07); setTimeout(() => tone(990, 0.1, 'triangle', 0.07), 90); },
    over: () => tone(330, 0.9, 'triangle', 0.14, 100),
    tired: () => tone(200, 0.2, 'triangle', 0.08, 150),
  };

  // ================================================================
  // 6. 화면·입력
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
    if (Math.hypot(nx, ny) < 0.18) { input.mx = 0; input.my = 0; } else { input.mx = nx; input.my = ny; }
  }
  function joyEnd() { joyId = null; input.mx = 0; input.my = 0; joyKnob.style.transform = ''; }
  joyZone.addEventListener('pointerdown', (e) => { ensureAudio(); joyId = e.pointerId; joyZone.setPointerCapture(e.pointerId); joyMove(e); e.preventDefault(); });
  joyZone.addEventListener('pointermove', (e) => { if (e.pointerId === joyId) joyMove(e); });
  joyZone.addEventListener('pointerup', (e) => { if (e.pointerId === joyId) joyEnd(); });
  joyZone.addEventListener('pointercancel', (e) => { if (e.pointerId === joyId) joyEnd(); });

  function bindBtn(el, key) {
    const down = (e) => {
      ensureAudio(); e.preventDefault(); el.setPointerCapture(e.pointerId); el.classList.add('down');
      if (dialog.open) { advanceDialog(); return; }
      input[key] = true; if (key !== 'skill') input[key + 'Edge'] = true;
    };
    const up = () => { el.classList.remove('down'); input[key] = false; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  bindBtn($('#btnAtk'), 'atk'); bindBtn($('#btnJump'), 'jump'); bindBtn($('#btnSkill'), 'skill');

  let padPref = null;
  try { padPref = localStorage.getItem('legendRpg_pad'); } catch (e) { /* 무시 */ }
  function setKbdMode(on) { document.body.classList.toggle('kbd', padPref === 'hide' ? true : padPref === 'show' ? false : on); }
  setKbdMode(window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  window.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && padPref == null) setKbdMode(false); }, true);

  const KEYMAP = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
  const visible = (id) => !$(id).classList.contains('hidden');
  window.addEventListener('keydown', (e) => {
    if (e.target && e.target.tagName === 'INPUT') return;
    ensureAudio();
    if (padPref == null && !e.repeat) setKbdMode(true);
    if (KEYMAP[e.code] || e.code === 'Space') e.preventDefault();
    if (KEYMAP[e.code]) input.keys.add(KEYMAP[e.code]);
    if (e.repeat) return;
    const enter = e.code === 'Enter' || e.code === 'NumpadEnter';
    if (visible('#howto')) { if (enter || e.code === 'Escape') $('#howClose').click(); return; }
    if (state === 'title' && visible('#title')) { if (enter) $('#startBtn').click(); return; }
    if (state === 'menu') { if (e.code === 'Escape') $('#mResume').click(); return; }
    if (state === 'inv') { if (e.code === 'Escape' || e.code === 'KeyI') closeInv(); return; }
    if (state === 'panel') { if (e.code === 'Escape') closePanel(); return; }
    if (state === 'over') { if (enter || e.code === 'Space') $('#goContinue').click(); return; }
    if (state !== 'play') return;
    if (dialog.open) { if (enter || e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyK') advanceDialog(); return; }
    if (e.code === 'KeyJ' || e.code === 'KeyZ' || enter) input.atkEdge = true;
    if (e.code === 'KeyK' || e.code === 'Space') input.jumpEdge = true;
    if (e.code === 'KeyL' || e.code === 'KeyX') input.skillKey = true;
    if (e.code === 'KeyI' || e.code === 'KeyB') openInv();
    if (e.code === 'Escape') openMenu();
  });
  window.addEventListener('keyup', (e) => {
    if (KEYMAP[e.code]) input.keys.delete(KEYMAP[e.code]);
    if (e.code === 'KeyL' || e.code === 'KeyX') input.skillKey = false;
  });
  window.addEventListener('blur', () => { input.keys.clear(); input.skillKey = false; });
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
  // 7. 저장
  // ================================================================
  const COL = 'legendRpg_saves';
  let db = null;
  try { firebase.initializeApp(firebaseConfig); db = firebase.firestore(); } catch (e) { db = null; }
  const player = { name: '', key: '', pinHash: '' };
  let lastSave = null;

  async function hashPin(name, pin) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('legend-rpg|' + name + '|' + pin));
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
    let x = hero.x, y = hero.y;
    if (cur !== world) { x = cur.house.front.x; y = cur.house.front.y; }
    return {
      x: Math.round(x), y: Math.round(y), hp: Math.round(hero.hp), tod: Math.round(tod) % CYCLE,
      kills: hero.kills, playTime: Math.round(hero.playTime), introSeen: !!hero.introSeen,
      gold: hero.gold, inv: Object.assign({}, hero.inv), equip: hero.equip, flags: Object.assign({}, hero.flags),
      savedAt: Date.now(), ver: VERSION,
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
        name: player.name, pinHash: player.pinHash, state: st, updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      }), 8000);
      flashSave('저장했어요 ✓');
      if (!silent) SFX.save();
    } catch (e) { flashSave('인터넷 저장 실패 · 이 태블릿에 저장했어요'); } finally { saving = false; }
  }
  let saveMsgTimer = 0;
  function flashSave(msg) {
    const el = $('#saveMsg'); el.textContent = msg; el.classList.add('show');
    clearTimeout(saveMsgTimer); saveMsgTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // ================================================================
  // 8. 게임 상태
  // ================================================================
  let state = 'title';
  let tod = 30;
  const hero = {
    x: START.x, y: START.y, z: 0, vz: 0, hp: 100, maxHp: 100, st: 100, maxSt: 100, tired: false, stIdle: 0,
    fx: 0, fy: 1, dir: 'down', flip: false, walkT: 0, moving: false, atkT: 0, atkDur: 0.28, atkCd: 0, hitSet: null,
    charging: false, charge: 0, chargedSfx: false, tiredBeep: false, kbx: 0, kby: 0,
    kills: 0, playTime: 0, introSeen: false, inVillage: true, safeT: 0,
    gold: 0, inv: { old_sword: 1 }, equip: 'old_sword', flags: {},
  };
  let invuln = 0;   // 맞은 뒤 잠깐 무적
  let slimes = [], shots = [], parts = [], texts = [], drops = [], nodes = [];
  let autoSaveT = 0, camX = 0, camY = 0, fade = 0, fadeTo = null;

  const SKILL_DRAIN = 30;   // 검기 모을 때 1초에 줄어드는 스태미나
  const HERO_HW = 4, HERO_H = 5;

  const addItem = (id, n = 1) => { hero.inv[id] = (hero.inv[id] || 0) + n; };
  const hasItem = (id, n = 1) => (hero.inv[id] || 0) >= n;
  const takeItem = (id, n = 1) => { hero.inv[id] = (hero.inv[id] || 0) - n; if (hero.inv[id] <= 0) delete hero.inv[id]; };
  const weapon = () => ITEMS[hero.equip] || ITEMS.old_sword;

  function solidPx(px, py) { return SOLID.has(getT(Math.floor(px / TILE), Math.floor(py / TILE))); }
  function boxHit(x, y, hw, h, extra) {
    const pts = [[x - hw, y - h], [x + hw, y - h], [x - hw, y], [x + hw, y]];
    for (const [px, py] of pts) { if (solidPx(px, py)) return true; if (extra && extra(px, py)) return true; }
    return false;
  }
  function npcBlock(px, py) {
    for (const n of activeNpcs()) if (Math.abs(px - n.x) < 6 && py < n.y + 2 && py > n.y - 6) return true;
    return false;
  }
  function moveBox(e, dx, dy, hw, h, extra) {
    if (dx && !boxHit(e.x + dx, e.y, hw, h, extra)) e.x += dx;
    if (dy && !boxHit(e.x, e.y + dy, hw, h, extra)) e.y += dy;
  }

  function dayPhase(t) {
    t = ((t % CYCLE) + CYCLE) % CYCLE;
    if (t < 200) return { name: '낮', icon: '☀️', dark: 0, tint: null, left: 240 - t, nextName: '밤' };
    if (t < 240) { const p = (t - 200) / 40; return { name: '노을', icon: '🌇', dark: 0.56 * p, tint: `rgba(255,110,40,${(0.3 * Math.sin(Math.PI * Math.min(1, p * 1.15))).toFixed(3)})`, left: 240 - t, nextName: '밤' }; }
    if (t < 440) return { name: '밤', icon: '🌙', dark: 0.58, tint: null, left: CYCLE - t, nextName: '낮' };
    const p = (t - 440) / 40;
    return { name: '새벽', icon: '🌅', dark: 0.58 * (1 - p), tint: `rgba(255,150,190,${(0.28 * Math.sin(Math.PI * p)).toFixed(3)})`, left: CYCLE - t, nextName: '낮' };
  }
  const isNight = () => { const n = dayPhase(tod).name; return n === '밤' || n === '노을'; };

  // ---------- 마을 사람 ----------
  const NPCS = [
    { id: 'chief', spr: 'chief', where: () => (isNight() ? 'chief' : 'world'),
      pos: () => (isNight() ? { x: 7 * TILE + 8, y: 3 * TILE + 12 } : { x: 13 * TILE + 8, y: 21 * TILE + 12 }), talk: () => talkChief() },
    { id: 'granny', spr: 'granny', where: () => 'chief', pos: () => ({ x: 3 * TILE + 8, y: 5 * TILE + 4 }),
      talk: () => showDialog(['이장님 부인: 어서 오렴.', '빈 집에 있는 냄비로 요리를 할 수 있단다.', '약초 두 개면 약초차, 버섯 두 개에 약초 하나면 버섯 수프!', '음식은 가방의 음식 칸에서 먹으면 돼.']) },
    { id: 'smith', spr: 'smith', where: () => 'smith', pos: () => ({ x: 6 * TILE + 8, y: 3 * TILE + 12 }),
      talk: () => showDialog(['대장장이: 어이, 모험가! 무기가 필요한가?', '슬라임을 잡다 보면 초급 무기를 줍기도 하지.', '돈이 모이면 내 강철 검도 한번 보게나.'], () => openShop('smith')) },
    { id: 'cook', spr: 'cook', where: () => 'inn', pos: () => ({ x: 6 * TILE + 8, y: 2 * TILE + 12 }),
      talk: () => showDialog(['식당 아주머니: 배고프지? 따끈한 음식 있어요!', '체력이 떨어지면 먹을 걸 챙겨서 나가요.'], () => openShop('inn')) },
  ];
  function activeNpcs() {
    const out = [];
    for (const n of NPCS) if (n.where() === cur.id) { const p = n.pos(); out.push({ npc: n, x: p.x, y: p.y }); }
    return out;
  }
  function talkChief() {
    if (!hero.flags.metChief) {
      hero.flags.metChief = 1;
      showDialog([
        '이장님: 오오, 정신이 들었구먼! 자네가 마을 앞에 쓰러져 있었다네.',
        '이 세계는 지금 드래곤이 점령하고 있지. 하늘이 붉어지는 날이 늘고 있어.',
        '광장의 이동기를 보았나? 원래는 마을과 마을을 순간이동으로 이어 주던 장치였다네.',
        '아주 먼 옛날, 각 지역에는 그곳을 지키는 신수들이 있었지. 거대한 동물 모양의 기계 말일세.',
        '신수를 깨울 수만 있다면 드래곤과 맞설 수 있을 텐데…',
        '우선 동쪽 들판의 슬라임을 상대하며 힘을 기르게. 돈과 재료도 모일 걸세.',
        '빈 집은 자네가 써도 좋네. 침대에서 쉬고, 냄비로 요리도 해 보게나.',
      ], () => saveGame(true));
    } else {
      const tips = [
        '이장님: 이동기는 고장 났지만, 언젠가 고칠 방법을 찾아보세.',
        '이장님: 밤에는 파란 슬라임이 나온다네. 조심하게.',
        '이장님: 대장간에서 더 좋은 무기를 살 수 있다네.',
        '이장님: 가방의 음식 칸에서 음식을 먹으면 HP가 차오르지.',
      ];
      showDialog([tips[(Math.random() * tips.length) | 0]]);
    }
  }

  // ---------- 채집물 ----------
  function placeNodes() {
    const r = rng(4242);
    nodes = [];
    const want = { herb: 14, mushroom: 9, stone: 9, branch: 7 };
    for (const type in want) {
      let n = 0, tries = 0;
      while (n < want[type] && tries++ < 4000) {
        const tx = 31 + ((r() * 30) | 0), ty = 3 + ((r() * 42) | 0);
        const t = gT(world, tx, ty);
        if (t !== T.GRASS && t !== T.FLOWER) continue;
        const nearTree = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => gT(world, tx + a, ty + b) === T.TREE);
        if ((type === 'mushroom' || type === 'branch') && !nearTree) continue;
        if (nodes.some((o) => Math.abs(o.tx - tx) + Math.abs(o.ty - ty) < 2)) continue;
        nodes.push({ type, tx, ty, x: tx * TILE + 8, y: ty * TILE + 11, alive: true, t: 0 });
        n++;
      }
    }
  }

  // ---------- 슬라임 ----------
  function spawnSlime() {
    const kind = isNight() && Math.random() < 0.5 ? 'blue' : 'green';
    for (let tries = 0; tries < 40; tries++) {
      const tx = 32 + ((Math.random() * (world.w - 35)) | 0), ty = 3 + ((Math.random() * (world.h - 6)) | 0);
      if (SOLID.has(gT(world, tx, ty))) continue;
      const x = tx * TILE + 8, y = ty * TILE + 12;
      if (cur === world && Math.hypot(x - hero.x, y - hero.y) < TILE * 9) continue;
      const k = KINDS[kind];
      slimes.push({ x, y, z: 0, kind, hp: k.hp, maxHp: k.hp, timer: Math.random(), hopT: 0, hopDur: 0.4, vx: 0, vy: 0, flash: 0, kbx: 0, kby: 0, bob: Math.random() * 6 });
      return;
    }
  }
  const slimeBlock = (px, py) => (px > VIL.x0 * TILE && px < (VIL.x1 + 1) * TILE && py > VIL.y0 * TILE && py < (VIL.y1 + 1) * TILE) || px < 30 * TILE;

  function dropAt(x, y, kind, id, n) {
    const a = Math.random() * Math.PI * 2, sp = 30 + Math.random() * 40;
    drops.push({ x, y, kind, id, n, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, z: 0.01, vz: 90 + Math.random() * 40, t: 0 });
  }
  function hurtSlime(s, dmg, fromX, fromY) {
    s.hp -= dmg; s.flash = 0.14;
    const a = Math.atan2(s.y - fromY, s.x - fromX);
    s.kbx = Math.cos(a) * 150; s.kby = Math.sin(a) * 150;
    texts.push({ x: s.x, y: s.y - 14, txt: String(dmg), t: 0.8, col: '#fff2a8' });
    for (let i = 0; i < 6; i++) parts.push({ x: s.x, y: s.y - 6, vx: (Math.random() - 0.5) * 120, vy: (Math.random() - 0.8) * 120, t: 0.35, max: 0.35, col: '#ffffff', size: 1.5 });
    SFX.hit();
    if (s.hp <= 0 && !s.dead) {
      s.dead = true; hero.kills++;
      const k = KINDS[s.kind];
      for (let i = 0; i < 16; i++) parts.push({ x: s.x, y: s.y - 5, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.7) * 160, t: 0.6, max: 0.6, col: k.col[0], size: 2 });
      SFX.pop();
      // 전리품: 돈은 항상, 젤리는 가끔, 초급 무기는 드물게
      const g = k.gold[0] + ((Math.random() * (k.gold[1] - k.gold[0] + 1)) | 0);
      dropAt(s.x, s.y, 'gold', 'gold', g);
      if (Math.random() < (s.kind === 'blue' ? 0.7 : 0.45)) dropAt(s.x, s.y, 'item', 'jelly', 1);
      if (Math.random() < (s.kind === 'blue' ? 0.16 : 0.08)) dropAt(s.x, s.y, 'item', NOVICE[(Math.random() * NOVICE.length) | 0], 1);
      if (hero.kills % 10 === 0) toast(`슬라임 ${hero.kills}마리 처치!`);
    }
  }

  // ---------- 집 드나들기 ----------
  function goScene(id, x, y, face) { if (fadeTo) return; fade = 1; fadeTo = { id, x, y, face }; SFX.door(); }
  function applyScene(f) {
    cur = scenes[f.id];
    hero.x = f.x; hero.y = f.y; hero.fx = 0; hero.fy = f.face; hero.kbx = hero.kby = 0; hero.z = 0; hero.atkT = 0;
    shots = []; parts = [];
    if (cur !== world) { const b = $('#banner'); b.textContent = cur.name; b.classList.add('show'); setTimeout(() => b.classList.remove('show'), 1100); }
    near.sign = null; near.warp = false;
    hudT = 0;
  }
  function enterHouse(h) { goScene(h.id, 6 * TILE, (RH - 2) * TILE + 12, -1); }
  function leaveHouse() { const h = cur.house; goScene('world', h.front.x, h.front.y + 2, 1); }

  // ---------- 말 걸기·조사하기 ----------
  let focus = null;
  function findFocus() {
    let best = null, bd = 1e9;
    const consider = (o, d) => { if (d < bd) { bd = d; best = o; } };
    for (const a of activeNpcs()) {
      const d = Math.hypot(hero.x - a.x, hero.y - a.y);
      if (d < 30) consider({ label: '대화', x: a.x, y: a.y - 26, act: () => a.npc.talk() }, d);
    }
    if (cur === world) {
      for (const h of HOUSES) {
        const d = Math.hypot(hero.x - h.front.x, hero.y - h.front.y);
        if (d < 14) consider({ label: '들어가기', sub: h.name, x: h.dx * TILE + 8, y: h.dy * TILE - 2, act: () => enterHouse(h) }, d);
      }
    } else if (cur.id === 'home') {
      for (let ty = 0; ty < cur.h; ty++) for (let tx = 0; tx < cur.w; tx++) {
        const t = gT(cur, tx, ty);
        if (t !== T.POT && !(t === T.BED && gT(cur, tx, ty - 1) !== T.BED)) continue;
        const px = tx * TILE + 8, py = ty * TILE + 8, d = Math.hypot(hero.x - px, hero.y - py - 10);
        if (d < 22) consider(t === T.POT ? { label: '요리하기', x: px, y: py - 10, act: openCook } : { label: '쉬기', x: px, y: py - 10, act: rest }, d);
      }
    }
    return best;
  }
  function rest() {
    hero.hp = hero.maxHp; hero.st = hero.maxSt; hero.tired = false;
    showDialog(['포근한 침대에서 푹 쉬었다.', 'HP와 스태미나가 가득 찼다! (저장됨)']);
    saveGame(false);
  }

  // ================================================================
  // 9. 업데이트
  // ================================================================
  function update(dt) {
    tod = (tod + dt) % CYCLE;
    hero.playTime += dt;
    const ph = dayPhase(tod);

    if (fade > 0) {
      fade -= dt * 3.2;
      if (fadeTo && fade <= 0.5) { applyScene(fadeTo); fadeTo = null; }
      if (fade < 0) fade = 0;
    }

    // ----- 이동 -----
    const busy = dialog.open || !!fadeTo;
    const mv = busy ? { x: 0, y: 0 } : readMove();
    let spd = 74;
    if (hero.tired) spd *= 0.5;
    if (hero.atkT > 0) spd *= 0.45;
    if (hero.charging) spd *= 0.6;
    const mag = Math.hypot(mv.x, mv.y);
    hero.moving = mag > 0.05;
    if (hero.moving) {
      const m = Math.min(1, mag), nx = mv.x / mag, ny = mv.y / mag;
      if (hero.atkT <= 0) { hero.fx = nx; hero.fy = ny; }
      moveBox(hero, nx * spd * m * dt, ny * spd * m * dt, HERO_HW, HERO_H, npcBlock);
      hero.walkT += dt * (hero.tired ? 5 : 9);
    } else hero.walkT = 0;
    if (hero.kbx || hero.kby) {
      moveBox(hero, hero.kbx * dt, hero.kby * dt, HERO_HW, HERO_H, npcBlock);
      hero.kbx *= Math.pow(0.0015, dt); hero.kby *= Math.pow(0.0015, dt);
      if (Math.abs(hero.kbx) < 2) hero.kbx = 0; if (Math.abs(hero.kby) < 2) hero.kby = 0;
    }
    if (Math.abs(hero.fx) > Math.abs(hero.fy)) { hero.dir = 'side'; hero.flip = hero.fx < 0; } else hero.dir = hero.fy < 0 ? 'up' : 'down';

    // ----- 집 문 / 나가는 문 -----
    if (!busy) {
      if (cur === world) {
        for (const h of HOUSES) {
          if (Math.abs(hero.x - h.front.x) < 7 && hero.y < h.front.y - 2 && hero.y > h.front.y - 14 && hero.moving && hero.fy < -0.6) { enterHouse(h); break; }
        }
      } else if (hero.y > (RH - 1) * TILE + 3) leaveHouse();
    }

    // ----- 대화·조사 (공격 버튼) -----
    focus = busy ? null : findFocus();
    const atkBtn = $('#btnAtk');
    atkBtn.classList.toggle('talk', !!focus);
    const lbl = focus ? (focus.label.length > 2 ? focus.label.slice(0, 2) : focus.label) : '공격';
    if (atkBtn.querySelector('span').textContent !== lbl) atkBtn.querySelector('span').textContent = lbl;
    if (input.atkEdge && focus && !busy) { input.atkEdge = false; focus.act(); }

    // ----- 점프 (스태미나 안 씀) -----
    if (input.jumpEdge && !dialog.open && !fadeTo && hero.z === 0) { hero.vz = 135; hero.z = 0.01; SFX.jump(); }
    if (hero.z > 0) { hero.z += hero.vz * dt; hero.vz -= 430 * dt; if (hero.z <= 0) { hero.z = 0; hero.vz = 0; } }

    // ----- 공격 (스태미나 안 씀) -----
    const wpn = weapon();
    hero.atkCd -= dt; if (hero.atkT > 0) hero.atkT -= dt;
    if (input.atkEdge && !dialog.open && !fadeTo && hero.atkCd <= 0 && !hero.charging) {
      hero.atkDur = Math.min(0.28, wpn.cd * 0.75);
      hero.atkT = hero.atkDur; hero.atkCd = wpn.cd; hero.hitSet = new Set(); SFX.swing();
    }
    if (hero.atkT > 0 && hero.hitSet && cur === world) {
      const cx = hero.x, cy = hero.y - 9, reach = 15 + wpn.len;
      for (const s of slimes) {
        if (s.dead || hero.hitSet.has(s)) continue;
        const dx = s.x - cx, dy = (s.y - 5) - cy, d = Math.hypot(dx, dy);
        if (d < reach && (dx * hero.fx + dy * hero.fy) / (d || 1) > 0.15) { hero.hitSet.add(s); hurtSlime(s, wpn.atk, hero.x, hero.y); }
      }
    }

    // ----- 검기: 기를 모으는 동안만 스태미나를 씀 -----
    const skillHeld = (input.skill || input.skillKey) && !busy;
    if (skillHeld && !hero.charging && hero.atkT <= 0) {
      if (!hero.tired && hero.st > 0) { hero.charging = true; hero.charge = 0; hero.chargedSfx = false; }
      else if (hero.tired && !hero.tiredBeep) { hero.tiredBeep = true; SFX.tired(); toast('지쳐서 기를 모을 수 없어요'); }
    }
    if (!skillHeld) hero.tiredBeep = false;
    if (hero.charging) {
      if (hero.charge < 1) { hero.st -= SKILL_DRAIN * dt; hero.stIdle = 0; hero.charge = Math.min(1, hero.charge + dt / 1.2); }
      if (hero.charge >= 1 && !hero.chargedSfx) { hero.chargedSfx = true; SFX.charged(); }
      let release = !skillHeld;
      if (hero.st <= 0) { hero.st = 0; hero.tired = true; release = true; SFX.tired(); toast('지쳤어요! 스태미나가 다 찰 때까지 느려져요'); }
      if (Math.random() < 0.5) {
        const a = Math.random() * Math.PI * 2, r0 = 16;
        parts.push({ x: hero.x + Math.cos(a) * r0, y: hero.y - 9 + Math.sin(a) * r0, vx: -Math.cos(a) * 40, vy: -Math.sin(a) * 40, t: 0.35, max: 0.35, col: hero.charge >= 1 ? '#fff2a8' : '#b9f0ff', size: 1.5 });
      }
      if (release) {
        if (hero.charge >= 0.35) {
          const ang = Math.atan2(hero.fy, hero.fx);
          shots.push({ x: hero.x + hero.fx * 8, y: hero.y - 9 + hero.fy * 8, vx: Math.cos(ang) * 190, vy: Math.sin(ang) * 190, ang, t: 0.65,
            dmg: Math.round(wpn.atk + 3 + 30 * hero.charge), size: 0.7 + hero.charge * 0.6, hit: new Set() });
          SFX.skill();
        }
        hero.charging = false; hero.charge = 0;
      }
    }
    $('#btnSkill').style.setProperty('--c', hero.charging ? hero.charge.toFixed(2) : 0);

    // ----- 스태미나 회복 -----
    hero.stIdle += dt;
    if (!hero.charging && (hero.stIdle > 0.5 || hero.tired)) hero.st = Math.min(hero.maxSt, hero.st + (hero.tired ? 20 : 26) * dt);
    if (hero.tired && hero.st >= hero.maxSt) { hero.tired = false; toast('다시 힘이 났어요!'); }

    // ----- 마을(안전 지역) -----
    const nowVillage = inVillagePx(hero.x, hero.y);
    if (nowVillage && !hero.inVillage) { autoSaveT = 0; saveGame(true); }
    hero.inVillage = nowVillage;
    if (nowVillage) {
      hero.safeT += dt;
      if (hero.safeT > 1.5 && hero.hp < hero.maxHp) hero.hp = Math.min(hero.maxHp, hero.hp + 4 * dt);
      autoSaveT += dt;
      if (autoSaveT > 20) { autoSaveT = 0; saveGame(true); }
    } else hero.safeT = 0;
    if (invuln > 0) invuln -= dt;

    // ----- 검기 날아가기 -----
    for (const sh of shots) {
      sh.t -= dt; sh.x += sh.vx * dt; sh.y += sh.vy * dt;
      const tt = getT(Math.floor(sh.x / TILE), Math.floor((sh.y + 6) / TILE));
      if (SOLID.has(tt) && tt !== T.WATER) sh.t = Math.min(sh.t, 0.05);
      if (cur === world) for (const s of slimes) {
        if (s.dead || sh.hit.has(s)) continue;
        if (Math.hypot(s.x - sh.x, (s.y - 5) - sh.y) < 13 * sh.size + 4) { sh.hit.add(s); hurtSlime(s, sh.dmg, sh.x - sh.vx, sh.y - sh.vy); }
      }
      if (Math.random() < 0.7) parts.push({ x: sh.x, y: sh.y, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, t: 0.25, max: 0.25, col: '#c8f4ff', size: 1.5 });
    }
    shots = shots.filter((s) => s.t > 0);

    // ----- 슬라임 -----
    const want = isNight() ? 13 : 8;
    if (slimes.length < want && Math.random() < dt * 0.8) spawnSlime();
    if (cur === world) for (const s of slimes) {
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
          const a = (d < k.sight && !hero.inVillage) ? Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.5 : Math.random() * Math.PI * 2;
          s.vx = Math.cos(a) * k.spd; s.vy = Math.sin(a) * k.spd;
          s.hopDur = 0.4; s.hopT = 0.4; s.timer = 0.7 + Math.random() * 0.7;
        }
      }
      if (!s.dead && invuln <= 0 && hero.z < 4 && Math.hypot(s.x - hero.x, s.y - hero.y) < 10) {
        hero.hp -= k.dmg; invuln = 0.9;
        const a = Math.atan2(hero.y - s.y, hero.x - s.x);
        hero.kbx = Math.cos(a) * 170; hero.kby = Math.sin(a) * 170;
        texts.push({ x: hero.x, y: hero.y - 24, txt: '-' + k.dmg, t: 0.8, col: '#ff8a7a' });
        SFX.hurt();
        if (hero.hp <= 0) { hero.hp = 0; gameOver(); return; }
      }
    }
    slimes = slimes.filter((s) => !s.dead);
    if (!isNight()) for (const s of slimes) if (s.kind === 'blue' && Math.random() < dt * 0.05 && (cur !== world || Math.hypot(s.x - hero.x, s.y - hero.y) > 160)) s.dead = true;

    // ----- 떨어진 물건 줍기 -----
    for (const d of drops) {
      d.t += dt;
      if (d.z > 0) { d.z += d.vz * dt; d.vz -= 320 * dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.z <= 0) { d.z = 0; d.vz = 0; } }
      if (d.t > 90) d.got = true;
      if (cur !== world || d.t < 0.45) continue;
      const dist = Math.hypot(hero.x - d.x, hero.y - d.y);
      if (dist < 34) { d.x += (hero.x - d.x) * Math.min(1, dt * 7); d.y += (hero.y - d.y) * Math.min(1, dt * 7); }
      if (dist < 9) {
        d.got = true;
        if (d.kind === 'gold') { hero.gold += d.n; SFX.coin(); texts.push({ x: hero.x, y: hero.y - 26, txt: `+${d.n}G`, t: 0.8, col: '#ffd66b' }); }
        else {
          addItem(d.id, d.n); SFX.pick();
          const it = ITEMS[d.id];
          if (it.cat === 'weapon') toast(`⚔️ ${it.name}을(를) 주웠어요! 가방의 무기 칸에서 장착하세요`);
          else texts.push({ x: hero.x, y: hero.y - 26, txt: `${it.name} +${d.n}`, t: 0.9, col: '#c8ffb0' });
        }
      }
    }
    drops = drops.filter((d) => !d.got);

    // ----- 채집 -----
    for (const n of nodes) {
      if (!n.alive) { n.t -= dt; if (n.t <= 0) n.alive = true; continue; }
      if (cur === world && hero.z < 4 && Math.hypot(hero.x - n.x, hero.y - n.y) < 10) {
        n.alive = false; n.t = 90;
        addItem(n.type, 1); SFX.pick();
        texts.push({ x: n.x, y: n.y - 12, txt: `${ITEMS[n.type].name} +1`, t: 0.9, col: '#c8ffb0' });
        for (let i = 0; i < 6; i++) parts.push({ x: n.x, y: n.y - 3, vx: (Math.random() - 0.5) * 60, vy: -Math.random() * 60, t: 0.4, max: 0.4, col: '#e6ffb0', size: 1 });
      }
    }

    // ----- 효과 -----
    for (const p of parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy *= 0.92; }
    parts = parts.filter((p) => p.t > 0);
    for (const t of texts) { t.t -= dt; t.y -= 22 * dt; }
    texts = texts.filter((t) => t.t > 0);
    if (cur === world && Math.random() < dt * 3) parts.push({ x: WARP.x + (Math.random() - 0.5) * 18, y: WARP.y + (Math.random() - 0.5) * 10, vx: 0, vy: -18, t: 0.8, max: 0.8, col: '#c9a0ff', size: 1 });

    if (!busy && cur === world) checkTriggers();

    input.atkEdge = false; input.jumpEdge = false;
    updateHud(ph);
  }

  const near = { sign: null, warp: false };
  function checkTriggers() {
    let ns = null;
    for (const s of world.signs) { const sx = s.tx * TILE + 8, sy = s.ty * TILE + 14; if (Math.hypot(hero.x - sx, hero.y - sy) < 18) ns = s; }
    if (ns && near.sign !== ns) showDialog(ns.lines);
    near.sign = ns;
    const nw = Math.hypot(hero.x - WARP.x, hero.y - WARP.y) < 16;
    if (nw && !near.warp) showDialog(['고장 난 순간이동 장치다.', '돌판이 깨져 있고, 보랏빛이 약하게 깜빡인다…', '(다음 단계에서 고칠 수 있어요)']);
    near.warp = nw;
  }

  // ================================================================
  // 10. 그리기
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
    for (let i = 0; i < 6; i++) { if (i === 2) continue; const a = i / 6 * Math.PI * 2 + 0.3; ctx.fillRect(Math.round(x + Math.cos(a) * 10.5), Math.round(y - 1 + Math.sin(a) * 6), 1, 1); }
  }

  function drawHero(time) {
    const x = hero.x, y = hero.y;
    drawShadow(x, y, 6 - Math.min(3, hero.z / 8), 0.32);
    if (invuln > 0 && Math.floor(time * 20) % 2 === 0) return;
    let f = 0;
    if (hero.moving) f = Math.floor(hero.walkT) % 2 === 0 ? 1 : 2;
    const spr = heroSpr[hero.dir][f];
    const bob = hero.moving && f ? -0.5 : 0;
    const sx = Math.round(x - 9), sy = Math.round(y - 23 - hero.z + bob);
    if (hero.dir === 'side' && hero.flip) { ctx.save(); ctx.translate(sx + 18, sy); ctx.scale(-1, 1); ctx.drawImage(spr, 0, 0); ctx.restore(); }
    else ctx.drawImage(spr, sx, sy);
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
    const w = weapon();
    const p = 1 - hero.atkT / hero.atkDur;
    const base = Math.atan2(hero.fy, hero.fx);
    const a0 = base - 1.3, a = a0 + 2.6 * Math.min(1, p * 1.2);
    const cx = hero.x, cy = hero.y - 9 - hero.z;
    ctx.strokeStyle = `rgba(255,255,255,${0.75 * (1 - p)})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, 5 + w.len, a0, a); ctx.stroke();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    ctx.fillStyle = '#7a4a1e'; ctx.fillRect(3, -1, 4, 2);
    if (w.axe) {
      ctx.fillStyle = '#8a5a2a'; ctx.fillRect(7, -1, w.len, 2);
      ctx.fillStyle = w.blade; ctx.fillRect(4 + w.len, -5, 4, 7);
      ctx.fillStyle = '#e6edf5'; ctx.fillRect(7 + w.len, -5, 1, 7);
    } else {
      ctx.fillStyle = '#c9a040'; ctx.fillRect(7, -2.5, 1.5, 5);
      ctx.fillStyle = w.blade; ctx.fillRect(8.5, -1, w.len, 2);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(8.5, -1, w.len, 0.8);
    }
    ctx.restore();
  }

  function drawSlime(s) {
    drawShadow(s.x, s.y, 6 - s.z / 3, 0.28);
    const set = slimeSpr[s.kind];
    let spr = set.n;
    if (s.hopT > 0) spr = s.z > 2 ? set.tall : set.n; else if (Math.sin(s.bob * 5) > 0.6) spr = set.wide;
    const sx = Math.round(s.x - spr.width / 2), sy = Math.round(s.y - spr.height + 1 - s.z);
    ctx.drawImage(spr, sx, sy);
    if (s.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(sx + 2, sy + 2, spr.width - 4, spr.height - 4); }
    if (s.hp < s.maxHp) {
      ctx.fillStyle = '#1b1b1b'; ctx.fillRect(Math.round(s.x - 7), sy - 4, 14, 2);
      ctx.fillStyle = '#ff6a5a'; ctx.fillRect(Math.round(s.x - 7), sy - 4, Math.max(0, 14 * s.hp / s.maxHp), 2);
    }
  }

  function drawNpc(a, time) {
    drawShadow(a.x, a.y, 6, 0.3);
    const bob = Math.sin(time * 2 + a.x) > 0.7 ? -0.5 : 0;
    ctx.drawImage(npcSpr[a.npc.spr], Math.round(a.x - 9), Math.round(a.y - 23 + bob));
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

  function drawDrop(d, time) {
    const spr = iconSpr[d.kind === 'gold' ? 'gold' : d.id];
    drawShadow(d.x, d.y, 3, 0.25);
    const bob = d.z > 0 ? d.z : Math.sin(time * 4 + d.x) * 1.2 + 1.5;
    const s = d.kind === 'gold' ? 1 : 0.85;
    ctx.drawImage(spr, Math.round(d.x - spr.width * s / 2), Math.round(d.y - spr.height * s - bob), spr.width * s, spr.height * s);
    if (d.kind === 'item' && ITEMS[d.id].cat === 'weapon' && Math.sin(time * 8) > 0.6) { ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(d.x + 3), Math.round(d.y - 11 - bob), 1, 1); }
  }

  function render(time) {
    const viewW = W / SCALE, viewH = H / SCALE;
    const mw = cur.w * TILE, mh = cur.h * TILE;
    camX = mw <= viewW ? (mw - viewW) / 2 : Math.max(0, Math.min(mw - viewW, hero.x - viewW / 2));
    camY = mh <= viewH ? (mh - viewH) / 2 : Math.max(0, Math.min(mh - viewH, hero.y - 10 - viewH / 2));
    camX = Math.round(camX * SCALE) / SCALE; camY = Math.round(camY * SCALE) / SCALE;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = cur === world ? '#163a1a' : '#120c08'; ctx.fillRect(0, 0, W, H);
    ctx.setTransform(SCALE, 0, 0, SCALE, -camX * SCALE, -camY * SCALE);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cur.canvas, 0, 0);
    if (cur === world) {
      drawWarp(time);
      for (const n of nodes) if (n.alive) { const s = nodeSpr[n.type]; ctx.drawImage(s, Math.round(n.x - s.width / 2), Math.round(n.y - s.height + 2)); }
      for (const d of drops) drawDrop(d, time);
    }

    // 앞뒤 순서대로 그리기 (위를 보고 휘두르면 검이 몸 뒤로)
    const swordBehind = hero.fy < -0.35;
    const ents = [{ y: hero.y, d: () => { if (swordBehind) drawSword(); drawHero(time); if (!swordBehind) drawSword(); } }];
    if (cur === world) for (const s of slimes) ents.push({ y: s.y, d: () => drawSlime(s) });
    for (const a of activeNpcs()) ents.push({ y: a.y, d: () => drawNpc(a, time) });
    ents.sort((a, b) => a.y - b.y);
    for (const e of ents) e.d();
    for (const sh of shots) drawShot(sh);
    for (const p of parts) { ctx.globalAlpha = Math.max(0, p.t / p.max); ctx.fillStyle = p.col; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); }
    ctx.globalAlpha = 1;

    // 낮과 밤 (집 안은 늘 밝음)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const ph = dayPhase(tod);
    if (cur === world && ph.dark > 0.01) {
      lctx.globalCompositeOperation = 'source-over';
      lctx.clearRect(0, 0, W, H);
      lctx.fillStyle = `rgba(10,14,46,${ph.dark})`; lctx.fillRect(0, 0, W, H);
      lctx.globalCompositeOperation = 'destination-out';
      const L = world.lights.slice();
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
      ctx.globalCompositeOperation = 'lighter';
      for (const l of world.lights) {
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
    if (cur === world && ph.tint) { ctx.fillStyle = ph.tint; ctx.fillRect(0, 0, W, H); }

    // 숫자·말풍선
    ctx.textAlign = 'center';
    ctx.font = `${Math.round(7 * SCALE)}px Galmuri11, sans-serif`;
    for (const t of texts) {
      const sx = (t.x - camX) * SCALE, sy = (t.y - camY) * SCALE;
      ctx.globalAlpha = Math.min(1, t.t * 2.5);
      ctx.fillStyle = '#1b1020'; ctx.fillText(t.txt, sx + SCALE * 0.6, sy + SCALE * 0.6);
      ctx.fillStyle = t.col; ctx.fillText(t.txt, sx, sy);
    }
    ctx.globalAlpha = 1;
    if (focus && state === 'play' && !dialog.open) {
      const kbd = document.body.classList.contains('kbd');
      const label = (kbd ? 'J ' : '') + focus.label + (focus.sub ? ` · ${focus.sub}` : '');
      const fs = Math.round(6 * SCALE);
      ctx.font = `${fs}px Galmuri11, sans-serif`;
      const sx = (focus.x - camX) * SCALE, sy = (focus.y - camY) * SCALE + Math.sin(time * 5) * SCALE;
      const w = ctx.measureText(label).width + fs * 1.2, h = fs * 1.7;
      ctx.fillStyle = 'rgba(20,16,30,.88)'; ctx.fillRect(sx - w / 2, sy - h, w, h);
      ctx.strokeStyle = '#ffd66b'; ctx.lineWidth = Math.max(2, SCALE / 3); ctx.strokeRect(sx - w / 2, sy - h, w, h);
      ctx.fillStyle = '#ffd66b'; ctx.fillText(label, sx, sy - h * 0.3);
    }
    if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, 1 - Math.abs(fade - 0.5) * 2)})`; ctx.fillRect(0, 0, W, H); }
  }

  // ---------- HUD ----------
  const mmCvs = $('#minimap'), mmCtx = mmCvs.getContext('2d');
  let hudT = 0;
  function updateHud(ph) {
    $('#hpFill').style.width = (hero.hp / hero.maxHp * 100) + '%';
    const st = $('#stFill'); st.style.width = (Math.max(0, hero.st) / hero.maxSt * 100) + '%'; st.classList.toggle('tired', hero.tired);
    $('#btnSkill').classList.toggle('off', hero.tired);
    hudT -= 1;
    if (hudT > 0) return;
    hudT = 6;
    const left = Math.max(0, Math.ceil(ph.left));
    $('#clock').textContent = `${ph.icon} ${ph.name} · ${ph.nextName}까지 ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    $('#kills').textContent = `처치 ${hero.kills}`;
    $('#goldBox').textContent = `💰 ${hero.gold}`;
    $('#weaponTxt').textContent = `⚔️ ${weapon().name} (공격 ${weapon().atk})`;
    $('#areaName').textContent = cur !== world ? cur.name : (hero.inVillage ? '시작 마을 (안전)' : '슬라임 들판');
    const vw = 40, vh = 30;
    const px = cur === world ? hero.x : cur.house.front.x, py = cur === world ? hero.y : cur.house.front.y;
    const ox = Math.max(0, Math.min(world.w - vw, Math.round(px / TILE - vw / 2)));
    const oy = Math.max(0, Math.min(world.h - vh, Math.round(py / TILE - vh / 2)));
    mmCvs.width = vw * MM; mmCvs.height = vh * MM;
    mmCtx.imageSmoothingEnabled = false;
    mmCtx.drawImage(mmBase, ox * MM, oy * MM, vw * MM, vh * MM, 0, 0, vw * MM, vh * MM);
    if (ph.dark > 0.01) { mmCtx.fillStyle = `rgba(10,14,46,${ph.dark * 0.6})`; mmCtx.fillRect(0, 0, mmCvs.width, mmCvs.height); }
    mmCtx.fillStyle = '#ff5a4a';
    for (const s of slimes) { const x = (s.x / TILE - ox) * MM, y = (s.y / TILE - oy) * MM; if (x >= 0 && y >= 0 && x < mmCvs.width && y < mmCvs.height) mmCtx.fillRect(x - 1, y - 1, 2, 2); }
    if (!isNight()) { const c = NPCS[0].pos(); mmCtx.fillStyle = '#c9a0ff'; mmCtx.fillRect((c.x / TILE - ox) * MM - 1, (c.y / TILE - oy) * MM - 1, 3, 3); }
    const hx = (px / TILE - ox) * MM, hy = (py / TILE - oy) * MM;
    mmCtx.fillStyle = '#ffffff'; mmCtx.fillRect(hx - 2, hy - 2, 5, 5);
    mmCtx.fillStyle = '#ffd66b'; mmCtx.fillRect(hx - 1, hy - 1, 3, 3);
  }

  // ---------- 알림·대화 ----------
  let toastTimer = 0;
  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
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
      input.atkEdge = false; input.jumpEdge = false;
      const d = dialog.done; dialog.done = null; if (d) d();
    } else $('#dlgText').textContent = dialog.lines[dialog.i];
  }
  $('#dialog').addEventListener('pointerdown', (e) => { e.preventDefault(); advanceDialog(); });

  // ================================================================
  // 11. 가방 · 상점 · 요리
  // ================================================================
  let invTab = 'weapon';
  function itemCard(id, count, btnText, onClick, disabled, extraClass) {
    const it = ITEMS[id];
    const el = document.createElement('div');
    el.className = 'item' + (extraClass ? ' ' + extraClass : '');
    el.innerHTML = '<img alt=""><div class="nm"></div><div class="ds"></div>';
    el.querySelector('img').src = iconURL[id];
    el.querySelector('.nm').textContent = it.name + (count > 1 ? ` ×${count}` : '');
    el.querySelector('.ds').textContent = it.cat === 'weapon' ? `공격 ${it.atk} · ${it.desc}` : it.desc;
    if (btnText) {
      const b = document.createElement('button'); b.textContent = btnText; b.disabled = !!disabled;
      b.addEventListener('click', onClick); el.appendChild(b);
    }
    return el;
  }
  function renderInv() {
    document.querySelectorAll('#inv .tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === invTab));
    $('#invGold').textContent = `💰 ${hero.gold}`;
    const grid = $('#invGrid'); grid.innerHTML = '';
    const ids = Object.keys(ITEMS).filter((id) => ITEMS[id].cat === invTab && (hero.inv[id] || 0) > 0);
    if (!ids.length) {
      const msg = { weapon: '무기가 없어요.', mat: '재료가 없어요.<br>들판에서 약초·버섯·돌멩이·나뭇가지를 주워 보세요.', food: '음식이 없어요.<br>식당에서 사거나 빈 집 냄비로 요리해 보세요.' }[invTab];
      grid.innerHTML = `<div class="empty">${msg}</div>`; return;
    }
    for (const id of ids) {
      const n = hero.inv[id];
      if (invTab === 'weapon') {
        const on = hero.equip === id;
        grid.appendChild(itemCard(id, n, on ? '장착 중' : '장착하기', () => { hero.equip = id; SFX.equip(); renderInv(); hudT = 0; updateHud(dayPhase(tod)); }, on, on ? 'eq' : ''));
      } else if (invTab === 'food') {
        grid.appendChild(itemCard(id, n, '먹기', () => eat(id), hero.hp >= hero.maxHp && !ITEMS[id].st));
      } else grid.appendChild(itemCard(id, n));
    }
  }
  function eat(id) {
    const it = ITEMS[id];
    if (!hasItem(id)) return;
    takeItem(id);
    hero.hp = Math.min(hero.maxHp, hero.hp + (it.hp || 0));
    if (it.st) { hero.st = Math.min(hero.maxSt, hero.st + it.st); if (hero.st >= hero.maxSt) hero.tired = false; }
    SFX.eat(); toast(`${it.name}을(를) 먹었어요! ${it.desc}`);
    renderInv(); hudT = 0; updateHud(dayPhase(tod));
  }
  function openInv() {
    if (state !== 'play' || dialog.open) return;
    state = 'inv'; renderInv(); show('#inv');
  }
  function closeInv() { hide('#inv'); state = 'play'; }
  document.querySelectorAll('#inv .tabs button').forEach((b) => b.addEventListener('click', () => { invTab = b.dataset.tab; renderInv(); }));
  $('#invClose').addEventListener('click', closeInv);
  $('#bagBtn').addEventListener('click', openInv);

  function openPanel(title, note, draw) {
    state = 'panel';
    $('#panelTitle').textContent = title; $('#panelNote').textContent = note;
    draw(); show('#panel');
  }
  function closePanel() { hide('#panel'); state = 'play'; hudT = 0; }
  $('#panelClose').addEventListener('click', closePanel);
  function openShop(sid) {
    const shop = SHOPS[sid];
    const draw = () => {
      $('#panelGold').textContent = `💰 ${hero.gold}`;
      const grid = $('#panelGrid'); grid.innerHTML = '';
      for (const s of shop.items) {
        const owned = hero.inv[s.id] || 0;
        const card = itemCard(s.id, 0, `${s.price}G 사기`, () => {
          if (hero.gold < s.price) return;
          hero.gold -= s.price; addItem(s.id, 1); SFX.coin();
          toast(`${ITEMS[s.id].name}을(를) 샀어요!`); draw();
        }, hero.gold < s.price);
        if (owned) card.querySelector('.nm').textContent += ` (가진 것 ${owned})`;
        grid.appendChild(card);
      }
    };
    openPanel(shop.title, '산 물건은 가방에 들어가요. 무기는 가방의 무기 칸에서 장착하세요.', draw);
  }
  function openCook() {
    const draw = () => {
      $('#panelGold').textContent = '';
      const grid = $('#panelGrid'); grid.innerHTML = '';
      for (const r of RECIPES) {
        const can = Object.keys(r.need).every((k) => hasItem(k, r.need[k]));
        const card = itemCard(r.out, 0, '요리하기', () => {
          if (!Object.keys(r.need).every((k) => hasItem(k, r.need[k]))) return;
          for (const k in r.need) takeItem(k, r.need[k]);
          addItem(r.out, 1); SFX.cook(); toast(`${ITEMS[r.out].name} 완성! 가방의 음식 칸에 넣었어요`); draw();
        }, !can);
        const needTxt = Object.keys(r.need).map((k) => `${ITEMS[k].name} ${hero.inv[k] || 0}/${r.need[k]}`).join(', ');
        const ds = card.querySelector('.ds');
        ds.textContent = `${ITEMS[r.out].desc}\n필요: ${needTxt}`; ds.style.whiteSpace = 'pre-line';
        grid.appendChild(card);
      }
    };
    openPanel('요리하기 (냄비)', '재료는 들판에서 채집하거나 슬라임에게서 얻어요.', draw);
  }

  // ================================================================
  // 12. 화면 흐름
  // ================================================================
  const show = (id) => $(id).classList.remove('hidden');
  const hide = (id) => $(id).classList.add('hidden');

  function applyState(st) {
    cur = world;
    hero.x = st && st.x ? st.x : START.x; hero.y = st && st.y ? st.y : START.y;
    if (boxHit(hero.x, hero.y, HERO_HW, HERO_H)) { hero.x = START.x; hero.y = START.y; }
    hero.hp = st && st.hp > 0 ? Math.min(100, st.hp) : 100;
    hero.st = 100; hero.tired = false; hero.z = 0; hero.vz = 0; hero.kbx = 0; hero.kby = 0; invuln = 1;
    hero.charging = false; hero.atkT = 0; hero.fx = 0; hero.fy = 1;
    tod = st && typeof st.tod === 'number' ? st.tod : 30;
    hero.kills = (st && st.kills) || 0;
    hero.playTime = (st && st.playTime) || 0;
    hero.introSeen = !!(st && st.introSeen);
    hero.gold = (st && st.gold) || 0;
    hero.inv = Object.assign({ old_sword: 1 }, (st && st.inv) || {});
    hero.equip = st && st.equip && hero.inv[st.equip] ? st.equip : 'old_sword';
    hero.flags = Object.assign({}, (st && st.flags) || {});
    hero.inVillage = inVillagePx(hero.x, hero.y);
    slimes = []; shots = []; parts = []; texts = []; drops = [];
    for (const n of nodes) { n.alive = true; n.t = 0; }
    for (let i = 0; i < 6; i++) spawnSlime();
    near.sign = null; near.warp = Math.hypot(hero.x - WARP.x, hero.y - WARP.y) < 16;
    fade = 0; fadeTo = null; hudT = 0;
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
        '광장에 계신 이장님께 이야기를 들어 보자.',
      ], () => { hero.introSeen = true; saveGame(true); }), 1600);
    }
  }

  function gameOver() {
    state = 'over'; SFX.over();
    hide('#controls'); show('#gameover');
  }
  $('#goContinue').addEventListener('click', () => {
    const st = Object.assign({}, lastSave || {}, { hp: 100 });
    hide('#gameover'); show('#controls');
    applyState(st);
    state = 'play';
    toast('마지막 저장 장소에서 다시 시작해요');
  });

  function padLabel() { $('#mPad').textContent = '화면 버튼: ' + (document.body.classList.contains('kbd') ? '숨김 (키보드)' : '보이기'); }
  function openMenu() {
    if (state !== 'play') return;
    state = 'menu'; show('#menu');
    $('#mSound').textContent = '소리: ' + (soundOn ? '켜짐' : '꺼짐');
    padLabel();
  }
  $('#menuBtn').addEventListener('click', openMenu);
  $('#mResume').addEventListener('click', () => { hide('#menu'); state = 'play'; });
  $('#mSave').addEventListener('click', () => { saveGame(false); hide('#menu'); state = 'play'; });
  $('#mHow').addEventListener('click', () => show('#howto'));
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
  $('#newYes').addEventListener('click', async () => { if (!pending) return; startPlay(null); await saveGame(true); });

  document.addEventListener('visibilitychange', () => { if (document.hidden && ['play', 'menu', 'inv', 'panel'].includes(state)) saveGame(true); });

  // ================================================================
  // 13. 시작
  // ================================================================
  $('#verText').textContent = VERSION;
  $('#menuVer').textContent = `${VERSION} · 기획 안매버 팀 · 제작 도움 푸르이든`;
  buildWorld(); HOUSES.forEach(buildRoom);
  Object.values(scenes).forEach(renderScene);
  renderMinimap(); buildSprites(); placeNodes(); resize();

  let lastT = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    if (state === 'play') update(dt);
    render(now / 1000);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // 확인용(개발자 도구에서만 사용)
  window.__legend = { hero, get tod() { return tod; }, set tod(v) { tod = v; }, get cur() { return cur.id; }, get slimes() { return slimes; },
    get drops() { return drops; }, hurtSlime, enter: (i) => enterHouse(HOUSES[i]), openInv, addItem,
    tp: (x, y) => { hero.x = x; hero.y = y; } };
})();
