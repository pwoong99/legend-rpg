/* (주인공)의 전설
 * 기획: 안매버 팀(변준형, 박성준) · 제작 도움: 푸르이든
 * 탑뷰 2D 픽셀 RPG — 시작 마을(집 안 들어가기, 이장님·대장장이·식당), 슬라임 들판(전리품·채집),
 * 가방(무기/재료/음식), 조이스틱·공격·점프·검기, HP·스태미나, 4분 낮밤, 이름+비밀번호 저장.
 */
'use strict';
(function () {
  /* 버전 기록: 작은 수정은 +0.01, 큰 변화는 +0.1. 맨 위가 현재 버전 (major: true = 큰 변화) */
  const VERSION_HISTORY = [
    { v: '1.42', date: '2026-12-09', major: true, text: '새 이야기: 이동기를 타고 카카리코 마을로 → 임파 족장의 신수 이야기 → 동쪽 출구의 네 갈래 길(헤브라·고론·겔드·라넬). 산으로 둘러싸인 큰 카카리코 마을(저택·대장간·재료 가게·잡화점·여관·밭). 매일 상품이 바뀌는 잡화점, 물건 팔기, 같은 무기 합성(+1마다 공격 +4), 직업별 무기(활·지팡이·낫), 궁수·마법사는 원거리 공격, 네크로맨서는 쓰러뜨린 몬스터를 동료로(최대 3), 채집물과 사람이 나무 뒤에 가려짐' },
    { v: '1.32', date: '2026-12-08', major: true, text: '제미나이로 만든 고화질 도트 그림으로 바꿈: 주인공 4방향 걷기·공격 동작, 이장님·부인·대장장이·식당 아주머니·전직사, 중세 기사·붉은 기사단장, 슬라임 3종, 아이템 18개, 나무·바위·우물·통·표지판·횃불·이동기·포탈, 마을 집·오두막' },
    { v: '1.22', date: '2026-12-08', text: '버전을 누르면 날짜와 함께 변경 기록을 볼 수 있게 함' },
    { v: '1.21', date: '2026-12-08', major: true, text: '이야기 미션 추가: 슬라임 5마리 → 밤의 거대 슬라임과 크리스탈 → 이동기 수리·나무꾼의 도끼 → 남쪽 숲 나무 베기 → 오두막 전직사(검사·궁수·마법사·네크로맨서) → 기사단의 던전(기사 무리 2분, 붉은 기사단장) → 전직 → 카카리코 마을로. 직업별 스킬, 네크로맨서 동료, 검기 방향 점선 화살표' },
    { v: '1.11', date: '2026-12-07', major: true, text: '이장님 등장, 집 4채 안에 들어가기(대장간·식당 상점, 빈 집 침대·요리), 슬라임 전리품(돈·젤리·초급 무기), 들판 채집, 가방(무기·재료·음식), 뒤돌아 공격할 때 검이 몸 뒤로, 버튼 작게, 스태미나는 검기 모을 때만' },
    { v: '1.01', date: '2026-12-04', text: 'PC·노트북에서 키보드로 할 수 있게 함 (화면 버튼 자동 숨김, 키 안내)' },
    { v: '1.00', date: '2026-12-04', major: true, text: '첫 완성: 시작 마을과 슬라임 들판, 조이스틱·공격·점프·검기, HP·스태미나, 4분마다 바뀌는 낮과 밤, 이름+비밀번호 저장' },
  ];
  const VERSION = 'v' + VERSION_HISTORY[0].v;
  const $ = (s) => document.querySelector(s);

  // ================================================================
  // 1. 아이템
  // ================================================================
  const ITEMS = {
    // 무기: atk 공격력, cd 다시 공격까지(초), len 길이, type 종류, job 직업 전용(맞는 직업이면 공격 +20%), val 가격
    old_sword: { cat: 'weapon', type: 'sword', name: '낡은 검', atk: 15, cd: 0.38, blade: '#c9ced6', len: 12, val: 20, desc: '처음부터 갖고 있던 검' },
    nov_dagger: { cat: 'weapon', type: 'sword', name: '초보자의 단검', atk: 13, cd: 0.24, blade: '#e6edf5', len: 8, val: 30, desc: '약하지만 아주 빠름' },
    nov_sword: { cat: 'weapon', type: 'sword', name: '초보자의 검', atk: 19, cd: 0.38, blade: '#e6edf5', len: 12, val: 45, desc: '균형 잡힌 검' },
    nov_axe: { cat: 'weapon', type: 'axe', name: '초보자의 도끼', atk: 25, cd: 0.56, blade: '#b0b4bc', len: 11, axe: true, val: 60, desc: '느리지만 강함' },
    steel_sword: { cat: 'weapon', type: 'sword', name: '강철 검', atk: 30, cd: 0.36, blade: '#9fd8ff', len: 14, val: 150, desc: '대장간의 자랑' },
    woodaxe: { cat: 'weapon', type: 'axe', name: '나무꾼의 도끼', atk: 18, cd: 0.5, blade: '#c9ced6', len: 10, axe: true, chop: true, val: 0, desc: '빨간 끈이 묶인 나무를 벨 수 있음' },
    knight_sword: { cat: 'weapon', type: 'sword', job: 'sword', name: '기사의 장검', atk: 36, cd: 0.36, blade: '#e6edf5', len: 15, val: 240, desc: '검사 전용 · 길고 묵직한 검' },
    flame_sword: { cat: 'weapon', type: 'sword', job: 'sword', name: '화염검', atk: 48, cd: 0.34, blade: '#ff9a5a', len: 15, val: 420, desc: '검사 전용 · 불꽃이 깃든 검' },
    short_bow: { cat: 'weapon', type: 'bow', job: 'archer', name: '짧은 활', atk: 16, cd: 0.32, len: 10, val: 60, desc: '궁수 전용 · 가볍고 빠른 활' },
    long_bow: { cat: 'weapon', type: 'bow', job: 'archer', name: '장궁', atk: 26, cd: 0.36, len: 10, val: 170, desc: '궁수 전용 · 멀리 쏘는 큰 활' },
    wind_bow: { cat: 'weapon', type: 'bow', job: 'archer', name: '바람의 활', atk: 36, cd: 0.3, len: 10, val: 400, desc: '궁수 전용 · 바람처럼 빠른 활' },
    wood_staff: { cat: 'weapon', type: 'staff', job: 'mage', name: '나무 지팡이', atk: 17, cd: 0.42, len: 10, val: 60, desc: '마법사 전용 · 마력을 모으는 지팡이' },
    crystal_staff: { cat: 'weapon', type: 'staff', job: 'mage', name: '수정 지팡이', atk: 27, cd: 0.4, len: 10, val: 170, desc: '마법사 전용 · 수정이 빛나는 지팡이' },
    sage_staff: { cat: 'weapon', type: 'staff', job: 'mage', name: '현자의 지팡이', atk: 38, cd: 0.38, len: 10, val: 400, desc: '마법사 전용 · 옛 현자의 지팡이' },
    old_scythe: { cat: 'weapon', type: 'scythe', job: 'necro', name: '녹슨 낫', atk: 20, cd: 0.46, len: 14, val: 60, desc: '네크로맨서 전용 · 넓게 베는 낫' },
    bone_scythe: { cat: 'weapon', type: 'scythe', job: 'necro', name: '뼈 낫', atk: 31, cd: 0.44, len: 15, val: 170, desc: '네크로맨서 전용 · 뼈로 만든 낫' },
    reaper_scythe: { cat: 'weapon', type: 'scythe', job: 'necro', name: '사신의 낫', atk: 44, cd: 0.42, len: 16, val: 400, desc: '네크로맨서 전용 · 영혼을 거두는 낫' },
    // 재료
    herb: { cat: 'mat', name: '약초', val: 6, desc: '들판 풀숲에서 채집' },
    mushroom: { cat: 'mat', name: '버섯', val: 8, desc: '나무 근처에서 채집' },
    stone: { cat: 'mat', name: '돌멩이', val: 4, desc: '들판에서 주움 · 무기 합성에 씀' },
    branch: { cat: 'mat', name: '나뭇가지', val: 4, desc: '나무 아래에서 주움' },
    jelly: { cat: 'mat', name: '슬라임 젤리', val: 10, desc: '슬라임이 떨어뜨림' },
    crystal: { cat: 'mat', name: '크리스탈', val: 0, desc: '이동기를 고칠 수 있는 신비한 돌' },
    // 음식: hp 회복, st 스태미나
    bread: { cat: 'food', name: '빵', hp: 25, val: 8, desc: 'HP +25' },
    honey_bread: { cat: 'food', name: '꿀빵', hp: 40, st: 30, val: 16, desc: 'HP +40, 스태미나 +30' },
    herb_tea: { cat: 'food', name: '약초차', hp: 15, st: 100, val: 15, desc: 'HP +15, 스태미나 가득' },
    mush_soup: { cat: 'food', name: '버섯 수프', hp: 50, val: 24, desc: 'HP +50' },
    jelly_pudding: { cat: 'food', name: '젤리 푸딩', hp: 35, st: 50, val: 22, desc: 'HP +35, 스태미나 +50' },
    skewer: { cat: 'food', name: '꼬치 구이', hp: 70, val: 30, desc: 'HP +70' },
    potion: { cat: 'food', name: '빨간 물약', hp: 60, val: 24, desc: 'HP +60' },
    big_potion: { cat: 'food', name: '큰 빨간 물약', hp: 130, val: 55, desc: 'HP +130' },
    st_drink: { cat: 'food', name: '기운 음료', st: 140, val: 18, desc: '스태미나 가득' },
  };
  const RECIPES = [
    { out: 'herb_tea', need: { herb: 2 } },
    { out: 'mush_soup', need: { mushroom: 2, herb: 1 } },
    { out: 'jelly_pudding', need: { jelly: 3 } },
    { out: 'skewer', need: { mushroom: 2, branch: 1, jelly: 1 } },
  ];
  // 직업별 대장간 무기 (앞에서부터 약한 순서)
  const JOB_WEAPONS = { sword: ['steel_sword', 'knight_sword', 'flame_sword'], archer: ['short_bow', 'long_bow', 'wind_bow'],
    mage: ['wood_staff', 'crystal_staff', 'sage_staff'], necro: ['old_scythe', 'bone_scythe', 'reaper_scythe'] };
  const SHOPS = {
    smith: { modes: ['buy', 'sell', 'fuse'], canSell: (it) => it.cat === 'weapon' },
    inn: { modes: ['buy'] },
    store: { modes: ['buy', 'sell'], canSell: (it) => it.cat === 'mat' || it.cat === 'food' },
    mat: { modes: ['buy', 'sell'], canSell: (it) => it.cat === 'mat' },
  };
  const NO_SELL = new Set(['crystal', 'woodaxe']);
  // 잡화점: 날마다 이 중에서 5가지를 골라 팜
  const STORE_POOL = ['bread', 'honey_bread', 'herb_tea', 'mush_soup', 'jelly_pudding', 'skewer', 'potion', 'big_potion', 'st_drink',
    'herb', 'mushroom', 'stone', 'branch', 'jelly', 'nov_dagger', 'nov_sword', 'nov_axe'];
  const NOVICE = ['nov_dagger', 'nov_sword', 'nov_axe'];
  const JOBS = {
    sword: { name: '검사', emoji: '⚔️', desc: '근거리 · 공격력 +6, 최대 HP 130, 더 크고 강한 검기', perk: '검사: 공격력이 오르고 검기가 커진다!' },
    archer: { name: '궁수', emoji: '🏹', desc: '원거리 · 공격 버튼으로 화살, 보라 버튼으로 강한 화살, 이동 속도 빠름', perk: '궁수: 공격 버튼으로 화살을, 보라 버튼으로 강한 화살을 쏠 수 있다!' },
    mage: { name: '마법사', emoji: '🔮', desc: '원거리 · 공격 버튼으로 마법탄, 보라 버튼으로 터지는 파이어볼, 스태미나 140', perk: '마법사: 공격 버튼으로 마법탄을, 보라 버튼으로 파이어볼을 쏠 수 있다!' },
    necro: { name: '네크로맨서', emoji: '💀', desc: '근거리(낫) · 영혼탄(맞히면 HP 회복), 쓰러뜨린 몬스터의 영혼이 가끔 동료가 됨(최대 3), 기사단장도 동료로', perk: '네크로맨서: 보라 버튼으로 영혼탄을 쏘고, 쓰러뜨린 몬스터의 영혼을 동료로 삼을 수 있다!' },
  };
  // 네 갈래 길 너머의 지역 (신수가 잠든 곳)
  const REGIONS = {
    hebra: { name: '헤브라 지역', emoji: '❄️', land: '눈보라가 몰아치는 설원' },
    goron: { name: '고론 지역', emoji: '🌋', land: '용암이 흐르는 화산' },
    gerudo: { name: '겔드 지역', emoji: '🏜️', land: '모래바람이 부는 사막' },
    ranel: { name: '라넬 지역', emoji: '🌧️', land: '비가 많이 오고 강이 많은 곳' },
  };

  // ================================================================
  // 2. 장면(지도) — 바깥 세계 + 집 안
  // ================================================================
  const TILE = 16;
  const T = { GRASS: 0, PATH: 1, WATER: 2, TREE: 3, ROOF: 4, WALL: 5, FENCE: 6, FLOWER: 7, STONE: 8,
    DOOR: 9, ROCK: 10, WELL: 11, WINDOW: 12, BARREL: 13, SIGN: 14,
    FLOOR: 15, IWALL: 16, BED: 17, TABLE: 18, SHELF: 19, POT: 20, ANVIL: 21, COUNTER: 22, RUG: 23, EXIT: 24,
    CTREE: 25, DFLOOR: 26, DWALL: 27, GATE: 28, TORCH: 29, CLIFF: 30, FARM: 31, SNOW: 32, SAND: 33, ASH: 34 };
  const SOLID = new Set([T.WATER, T.TREE, T.ROOF, T.WALL, T.FENCE, T.ROCK, T.WELL, T.DOOR, T.WINDOW, T.BARREL, T.SIGN,
    T.IWALL, T.BED, T.TABLE, T.SHELF, T.POT, T.ANVIL, T.COUNTER, T.CTREE, T.DWALL, T.GATE, T.TORCH, T.CLIFF, T.FARM]);
  const VIL = { x0: 4, y0: 6, x1: 28, y1: 40 };
  const WARP = { x: 16 * TILE + 8, y: 23 * TILE + 8 };
  const START = { x: 16 * TILE + 8, y: 26 * TILE + 12 };
  const CYCLE = 480;
  const HOUSES = [
    { id: 'chief', x: 6, y: 9, name: '이장님 댁' },
    { id: 'smith', x: 21, y: 9, name: '대장간' },
    { id: 'store', x: 6, y: 19, name: '잡화점' },
    { id: 'inn', x: 6, y: 31, name: '마을 식당' },
    { id: 'home', x: 21, y: 31, name: '빈 집 (내 쉼터)' },
  ];
  // 카카리코 마을: 맨 위 가운데가 임파 족장의 저택(가장 큼)
  const K_HOUSES = [
    { id: 'k_mansion', x: 27, y: 5, w: 9, h: 7, name: '임파 족장의 저택' },
    { id: 'k_smith', x: 9, y: 12, name: '카카리코 대장간' },
    { id: 'k_mat', x: 16, y: 12, name: '재료 가게' },
    { id: 'k_store', x: 42, y: 12, name: '카카리코 잡화점' },
    { id: 'k_inn', x: 49, y: 12, name: '카카리코 여관' },
    { id: 'kh1', x: 9, y: 28, name: '주민의 집', deco: true },
    { id: 'kh2', x: 16, y: 28, name: '주민의 집', deco: true },
    { id: 'kh3', x: 42, y: 28, name: '주민의 집', deco: true },
    { id: 'kh4', x: 49, y: 28, name: '주민의 집', deco: true },
  ];
  function setupHouse(h, scene) {
    h.scene = scene; h.w = h.w || 5; h.h = h.h || 5;
    h.dx = h.x + (h.w >> 1); h.dy = h.y + h.h - 1;
    h.front = { x: h.dx * TILE + 8, y: (h.dy + 1) * TILE + 10 };
  }
  HOUSES.forEach((h) => setupHouse(h, 'world'));
  K_HOUSES.forEach((h) => setupHouse(h, 'kakariko'));
  function stampHouse(S, h) {
    fT(S, h.x, h.y, h.x + h.w - 1, h.y + h.h - 3, T.ROOF);
    fT(S, h.x, h.y + h.h - 2, h.x + h.w - 1, h.y + h.h - 1, T.WALL);
    sT(S, h.x + 1, h.y + h.h - 2, T.WINDOW); sT(S, h.x + h.w - 2, h.y + h.h - 2, T.WINDOW); sT(S, h.dx, h.dy, T.DOOR);
  }

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeScene(id, w, h, oob) {
    return { id, w, h, oob, map: new Uint8Array(w * h), base: new Uint8Array(w * h), canvas: null, lights: [], signs: [], ctrees: [], name: '' };
  }
  const gT = (S, x, y) => (x < 0 || y < 0 || x >= S.w || y >= S.h) ? S.oob : S.map[y * S.w + x];
  const sT = (S, x, y, t) => { if (x >= 0 && y >= 0 && x < S.w && y < S.h) S.map[y * S.w + x] = t; };
  const fT = (S, x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) sT(S, x, y, t); };
  const deco = (S, x, y, t) => { const b = gT(S, x, y); S.base[y * S.w + x] = [T.STONE, T.SNOW, T.SAND, T.ASH].includes(b) ? b : T.GRASS; sT(S, x, y, t); };
  const placeCT = (S, x, y) => { const b = gT(S, x, y); S.base[y * S.w + x] = b === T.PATH ? T.PATH : T.GRASS; sT(S, x, y, T.CTREE); S.ctrees.push({ x, y, base: S.base[y * S.w + x] }); };

  const world = makeScene('world', 64, 48, T.TREE);
  world.name = '시작 마을';
  const scenes = { world };
  world.houses = HOUSES;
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
      stampHouse(S, h);
      const py = h.dy + 1;
      if (h.dx < 15) fT(S, h.dx, py, 14, py, T.PATH); else fT(S, 18, py, h.dx, py, T.PATH);
    });
    deco(S, 11, 17, T.WELL);
    deco(S, 11, 13, T.BARREL); deco(S, 26, 13, T.BARREL); deco(S, 26, 14, T.BARREL); deco(S, 11, 35, T.BARREL);
    S.signs = [
      { tx: 30, ty: 21, lines: ['[표지판] 동쪽: 슬라임 들판', '슬라임이 살고 있어요. 조심하세요!', '약초·버섯·돌멩이·나뭇가지는 위로 지나가면 주울 수 있어요.'] },
      { tx: 19, ty: 20, lines: ['[표지판] 마을 광장', '가운데에 있는 것은 고장 난 순간이동 장치(이동기)예요.'] },
      { tx: 18, ty: 42, lines: () => ((hero.flags.q || 0) >= 3
        ? ['[표지판] 남쪽 숲길', '빨간 끈이 묶인 나무는 나무꾼의 도끼로 벨 수 있어요.', '숲 안쪽에 오두막이 있다고 해요.']
        : ['[표지판] 남쪽 숲길', '나무가 길을 막고 있어요. 지금은 지나갈 수 없어요.']) },
    ];
    S.signs.forEach((s) => deco(S, s.tx, s.ty, T.SIGN));
    fT(S, 15, 46, 17, 47, T.PATH);
    for (let x = 15; x <= 17; x++) placeCT(S, x, 44);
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
    } else if (h.id === 'store' || h.id === 'k_store') {
      [1, 2, 3, 8, 9, 10].forEach((x) => put(x, 2, T.SHELF));
      for (let x = 4; x <= 8; x++) put(x, 4, T.COUNTER);
      put(1, 5, T.BARREL); put(10, 5, T.BARREL); put(10, 6, T.BARREL);
    } else if (h.id === 'k_smith') {
      put(2, 2, T.POT); put(3, 3, T.ANVIL); put(8, 2, T.SHELF); put(9, 2, T.SHELF); put(10, 2, T.SHELF);
      for (let x = 4; x <= 8; x++) put(x, 4, T.COUNTER);
      put(1, 6, T.BARREL);
    } else if (h.id === 'k_mat') {
      [1, 2, 9, 10].forEach((x) => put(x, 2, T.SHELF));
      for (let x = 4; x <= 8; x++) put(x, 4, T.COUNTER);
      put(1, 5, T.BARREL); put(1, 6, T.BARREL); put(10, 6, T.POT);
    } else if (h.id === 'k_inn') {
      put(2, 2, T.POT); put(3, 2, T.SHELF);
      for (let x = 5; x <= 7; x++) put(x, 3, T.COUNTER);
      put(9, 2, T.BED); put(9, 3, T.BED); put(10, 5, T.BED); put(10, 6, T.BED);
      put(2, 5, T.TABLE); put(3, 5, T.TABLE);
    } else if (h.id === 'k_mansion') {
      fT(S, 3, 3, 8, 6, T.RUG);
      put(1, 2, T.SHELF); put(2, 2, T.SHELF); put(9, 2, T.SHELF); put(10, 2, T.SHELF);
      put(1, 6, T.POT); put(10, 6, T.BARREL); put(10, 5, T.BARREL);
    }
    scenes[h.id] = S;
    return S;
  }

  // 남쪽 숲: 나무꾼의 도끼로 길을 열고 오두막의 전직사를 만남
  const forest = makeScene('forest', 40, 30, T.TREE);
  forest.name = '남쪽 숲'; scenes.forest = forest;
  const FOREST_IN = { x: 19 * TILE + 8, y: 2 * TILE + 4 };
  const CABIN_FRONT = { x: 17 * TILE + 8, y: 23 * TILE + 10 };
  const PORTAL = { x: 25 * TILE + 8, y: 22 * TILE + 8 };
  function buildForest() {
    const S = forest;
    fT(S, 0, 0, S.w - 1, S.h - 1, T.TREE);
    fT(S, 12, 16, 28, 27, T.GRASS);
    const r = rng(5150);
    for (let y = 16; y <= 27; y++) for (let x = 12; x <= 28; x++) if (r() < 0.08) sT(S, x, y, T.FLOWER);
    const pts = [[19, 0], [19, 6], [9, 6], [9, 13], [24, 13], [24, 25], [17, 25], [17, 23]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) fT(S, x - 1, y0 - 1, x + 1, y0 + 1, T.PATH);
      for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) fT(S, x1 - 1, y - 1, x1 + 1, y + 1, T.PATH);
    }
    const C = { x: 15, y: 18 };
    fT(S, C.x, C.y, C.x + 4, C.y + 2, T.ROOF); fT(S, C.x, C.y + 3, C.x + 4, C.y + 4, T.WALL);
    sT(S, C.x + 1, C.y + 3, T.WINDOW); sT(S, C.x + 3, C.y + 3, T.WINDOW); sT(S, C.x + 2, C.y + 4, T.DOOR);
    const block = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) placeCT(S, x, y); };
    block(18, 4, 20, 4); block(8, 10, 10, 10); block(16, 12, 16, 14); block(23, 15, 25, 15);
    S.signs = [{ tx: 21, ty: 2, lines: ['[표지판] 남쪽 숲 · 오두막', '빨간 끈이 묶인 나무는 나무꾼의 도끼로 벨 수 있어요.', '(가방의 무기 칸에서 도끼를 장착하고 나무를 공격하세요)'] }];
    S.signs.forEach((g) => deco(S, g.tx, g.ty, T.SIGN));
  }

  // 기사단의 던전: 아래는 기사 무리와 싸우는 곳, 위는 기사단장의 방
  const dungeon = makeScene('dungeon', 26, 30, T.DWALL);
  dungeon.name = '기사단의 던전'; scenes.dungeon = dungeon;
  const DUN_IN = { x: 13 * TILE, y: 27 * TILE + 8 };
  const GATE_TILES = [[11, 14], [12, 14], [13, 14], [14, 14]];
  function buildDungeon() {
    const S = dungeon;
    fT(S, 0, 0, S.w - 1, S.h - 1, T.DWALL);
    fT(S, 1, 16, 24, 28, T.DFLOOR);
    fT(S, 4, 2, 21, 13, T.DFLOOR);
    fT(S, 11, 13, 14, 15, T.DFLOOR);
    GATE_TILES.forEach(([x, y]) => sT(S, x, y, T.GATE));
    [[5, 15], [20, 15], [7, 1], [18, 1], [3, 5], [22, 5], [3, 10], [22, 10], [0, 20], [25, 20], [0, 25], [25, 25]].forEach(([x, y]) => sT(S, x, y, T.TORCH));
  }

  // 카카리코 마을: 산으로 둘러싸인 큰 마을 (시작 마을 + 들판 크기)
  const kakariko = makeScene('kakariko', 64, 48, T.CLIFF);
  kakariko.name = '카카리코 마을'; scenes.kakariko = kakariko; kakariko.houses = K_HOUSES;
  const K_WARP = { x: 31 * TILE + 8, y: 23 * TILE + 8 };
  const K_ARRIVE = { x: 31 * TILE + 8, y: 25 * TILE + 12 };
  const K_BACK = { x: 62 * TILE, y: 23 * TILE + 12 };
  function buildKakariko() {
    const S = kakariko, r = rng(77177);
    fT(S, 0, 0, S.w - 1, S.h - 1, T.GRASS);
    for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) {
      const e = Math.min(x, y, S.w - 1 - x, S.h - 1 - y);
      if (e < 3 || (e === 3 && r() < 0.45) || (e === 4 && r() < 0.1)) sT(S, x, y, T.CLIFF);
    }
    fT(S, 5, 22, 63, 24, T.PATH);     // 동서 큰길 (동쪽 끝이 마을 출구)
    fT(S, 30, 12, 32, 42, T.PATH);    // 남북 큰길
    fT(S, 25, 12, 37, 14, T.STONE);   // 저택 앞마당
    fT(S, 26, 19, 36, 27, T.STONE);   // 이동기 광장
    K_HOUSES.forEach((h) => {
      stampHouse(S, h);
      const py = h.dy + 1;
      if (h.id === 'k_mansion') return;
      if (h.dx < 30) fT(S, h.dx, py, 29, py, T.PATH); else fT(S, 33, py, h.dx, py, T.PATH);
    });
    fT(S, 6, 36, 20, 41, T.FARM); fT(S, 42, 36, 56, 41, T.FARM);   // 밭
    fT(S, 5, 35, 21, 35, T.PATH); fT(S, 41, 35, 57, 35, T.PATH);
    deco(S, 27, 20, T.WELL); deco(S, 35, 20, T.BARREL); deco(S, 35, 21, T.BARREL);
    deco(S, 14, 17, T.BARREL); deco(S, 47, 17, T.BARREL); deco(S, 21, 41, T.BARREL);
    S.signs = [
      { tx: 34, ty: 26, lines: ['[표지판] 카카리코 마을', '↑ 맨 위 가운데: 임파 족장의 저택', '← 서쪽: 대장간 · 재료 가게     → 동쪽: 잡화점 · 여관', '→ 동쪽 끝: 마을 출구 (네 갈래 길)'] },
      { tx: 58, ty: 21, lines: () => ((hero.flags.q || 0) >= 7
        ? ['[표지판] → 마을 동쪽 출구', '이 길을 따라가면 커다란 네 갈래 길이 나와요.', '떠나기 전에 준비를 단단히 하세요!']
        : ['[표지판] → 마을 동쪽 출구', '먼저 임파 족장님을 만나 보세요.']) },
    ];
    S.signs.forEach((g) => deco(S, g.tx, g.ty, T.SIGN));
    // 나무와 꽃 (길·건물과 붙지 않게)
    const free = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = gT(S, x + dx, y + dy); if (t !== T.GRASS && t !== T.CLIFF && t !== T.FLOWER) return false; } return true; };
    for (let y = 4; y < S.h - 4; y++) for (let x = 4; x < S.w - 4; x++) {
      if (gT(S, x, y) !== T.GRASS) continue;
      const v = r();
      if (v < 0.05 && free(x, y)) sT(S, x, y, T.TREE); else if (v < 0.09) sT(S, x, y, T.FLOWER);
    }
    const clear = (cx, cy) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = gT(S, cx + dx, cy + dy); if (t === T.TREE || t === T.FLOWER) sT(S, cx + dx, cy + dy, T.GRASS); } };
    clear(58, 25); clear(34, 38); clear(28, 21);
  }

  // 네 갈래 길: 북 헤브라 · 동 고론 · 남 겔드 · 서 라넬
  const cross = makeScene('cross', 44, 34, T.CLIFF);
  cross.name = '네 갈래 길'; scenes.cross = cross;
  const CROSS_IN = { x: 1 * TILE + 8, y: 26 * TILE + 14 };
  function buildCross() {
    const S = cross, r = rng(40404);
    fT(S, 0, 0, S.w - 1, S.h - 1, T.GRASS);
    for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) {
      const e = Math.min(x, y, S.w - 1 - x, S.h - 1 - y);
      if (e < 2 || (e === 2 && r() < 0.4)) sT(S, x, y, T.CLIFF);
    }
    fT(S, 4, 5, 5, 25, T.WATER); fT(S, 8, 9, 10, 11, T.WATER);   // 라넬 쪽 강
    fT(S, 18, 13, 26, 21, T.STONE);                               // 가운데 광장
    fT(S, 21, 0, 23, 12, T.PATH); fT(S, 21, 22, 23, 33, T.PATH);   // 북 · 남
    fT(S, 27, 16, 43, 18, T.PATH); fT(S, 0, 16, 17, 18, T.PATH);   // 동 · 서 (서쪽 길은 강 위 다리)
    fT(S, 0, 26, 17, 27, T.PATH); fT(S, 16, 21, 17, 27, T.PATH);   // 카카리코에서 오는 작은 길
    for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) {   // 길 끝의 땅 색
      if (gT(S, x, y) !== T.GRASS) continue;
      if (y < 9) sT(S, x, y, T.SNOW); else if (x > 34) sT(S, x, y, T.ASH); else if (y > 26 && x > 8) sT(S, x, y, T.SAND);
    }
    S.signs = [
      { tx: 20, ty: 11, lines: ['[표지판] ↑ 북쪽: 헤브라 지역', '❄️ 눈보라가 몰아치는 설원이에요.', '몹시 추우니 따뜻한 음식을 챙기세요.'] },
      { tx: 28, ty: 15, lines: ['[표지판] → 동쪽: 고론 지역', '🌋 용암이 흐르는 화산이에요.', '바닥이 뜨거우니 물약을 넉넉히 챙기세요.'] },
      { tx: 24, ty: 23, lines: ['[표지판] ↓ 남쪽: 겔드 지역', '🏜️ 모래바람이 부는 사막이에요.', '낮에는 덥고 밤에는 추워요.'] },
      { tx: 16, ty: 15, lines: ['[표지판] ← 서쪽: 라넬 지역', '🌧️ 비가 많이 오고 강이 많은 곳이에요.', '다리를 건너 계속 가세요.'] },
      { tx: 12, ty: 25, lines: ['[표지판] ← 카카리코 마을'] },
    ];
    S.signs.forEach((g) => deco(S, g.tx, g.ty, T.SIGN));
    const free = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = gT(S, x + dx, y + dy); if (![T.GRASS, T.SNOW, T.SAND, T.ASH, T.CLIFF].includes(t)) return false; } return true; };
    for (let y = 2; y < S.h - 2; y++) for (let x = 2; x < S.w - 2; x++) {
      const t = gT(S, x, y), v = r();
      if (t === T.GRASS && v < 0.08 && free(x, y)) sT(S, x, y, T.TREE);
      else if ((t === T.SNOW || t === T.SAND || t === T.ASH) && v < 0.05 && free(x, y)) deco(S, x, y, T.ROCK);
      else if (t === T.GRASS && v < 0.12) sT(S, x, y, T.FLOWER);
    }
  }

  const inVillagePx = (x, y) => !!cur.house || cur === kakariko ||
    (cur === world && x > VIL.x0 * TILE && x < (VIL.x1 + 1) * TILE && y > VIL.y0 * TILE && y < (VIL.y1 + 1) * TILE);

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
    if (b === T.FARM) {   // 밭
      g.fillStyle = '#7a5530'; g.fillRect(px, py, 16, 16);
      for (let row = 0; row < 4; row++) {
        g.fillStyle = '#5e3f22'; g.fillRect(px, py + row * 4 + 3, 16, 1);
        for (let c = 0; c < 3; c++) { const sx = px + 2 + c * 5 + ((row + x) % 2), sy = py + row * 4; g.fillStyle = '#4ca83e'; g.fillRect(sx, sy, 2, 2); g.fillStyle = '#8ae07a'; g.fillRect(sx, sy, 1, 1); }
      }
      return;
    }
    if (b === T.SNOW || b === T.SAND || b === T.ASH) {
      const C = { [T.SNOW]: ['#e8eef6', '#ffffff', '#d0dae8', '#dfe8f2'], [T.SAND]: ['#e2c98c', '#d4b878', '#ecd8a4', '#c9ad6a'], [T.ASH]: ['#5a4c4a', '#4a3e3c', '#6a5a56', '#4e403e'] }[b];
      g.fillStyle = C[0]; g.fillRect(px, py, 16, 16);
      speckle(g, px, py, r, 12, C.slice(1));
      if (b === T.SAND && r() < 0.5) { g.fillStyle = '#c9ad6a'; g.fillRect(px + 2 + ((r() * 8) | 0), py + 4 + ((r() * 8) | 0), 5, 1); }
      if (b === T.ASH && r() < 0.35) { g.fillStyle = '#ff7a3a'; g.fillRect(px + ((r() * 15) | 0), py + ((r() * 15) | 0), 1, 1); }
      return;
    }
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
    } else if (b === T.DFLOOR) {
      g.fillStyle = '#4a4458'; g.fillRect(px, py, 16, 16);
      g.fillStyle = '#3a3448'; g.fillRect(px, py, 16, 1); g.fillRect(px, py, 1, 16); g.fillRect(px + 8, py + 8, 8, 1); g.fillRect(px + 8, py + 8, 1, 8);
      speckle(g, px, py, r, 6, ['#544e64', '#3e384c']);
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

  const TILE_ART = { [T.TREE]: ['tree', 16], [T.CTREE]: ['ctree', 16], [T.ROCK]: ['rock', 15], [T.WELL]: ['well', 16], [T.BARREL]: ['barrel', 15], [T.SIGN]: ['sign', 16] };
  function drawTop(S, g, tt, px, py, r, x, y) {
    const t = (xx, yy) => gT(S, xx, yy);
    const ta = TILE_ART[tt];
    if (ta && ART[ta[0]]) { drawArt(g, ART[ta[0]], px + 8, py + ta[1]); return; }
    switch (tt) {
      case T.CLIFF: {   // 산 · 절벽
        const open = (v) => v !== T.CLIFF;
        g.fillStyle = '#857562'; g.fillRect(px, py, 16, 16);
        speckle(g, px, py, r, 14, ['#958570', '#74665a', '#a39380', '#6a5e52']);
        if (open(t(x, y + 1))) {
          g.fillStyle = '#5e5246'; g.fillRect(px, py + 7, 16, 9);
          g.fillStyle = '#4a4038';
          for (let i = 0; i < 4; i++) g.fillRect(px + ((r() * 15) | 0), py + 8 + ((r() * 3) | 0), 1, 5 + ((r() * 3) | 0));
          g.fillStyle = '#9a8a76'; g.fillRect(px, py + 7, 16, 1);
          g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(px, py + 15, 16, 1);
        }
        if (open(t(x, y - 1))) { g.fillStyle = '#5aa04a'; g.fillRect(px, py, 16, 2); g.fillStyle = '#4c8f3e'; g.fillRect(px + ((r() * 12) | 0), py + 2, 3, 1); }
        if (open(t(x - 1, y))) { g.fillStyle = '#5e5246'; g.fillRect(px, py, 1, 16); }
        if (open(t(x + 1, y))) { g.fillStyle = '#5e5246'; g.fillRect(px + 15, py, 1, 16); }
        break;
      }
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
      case T.CTREE: {
        g.fillStyle = '#6b4423'; g.fillRect(px + 7, py + 10, 2, 6);
        for (let yy = 0; yy < 13; yy++) for (let xx = 0; xx < 16; xx++) {
          const d = Math.hypot(xx + 0.5 - 8, yy + 0.5 - 6);
          if (d <= 6) { g.fillStyle = Math.hypot(xx + 0.5 - 6, yy + 0.5 - 4) < 2.5 ? '#6cb04a' : (d > 4.5 && yy > 7 ? '#3a7a30' : '#4f963c'); g.fillRect(px + xx, py + yy, 1, 1); }
          else if (d <= 6.8) { g.fillStyle = '#1e4a1e'; g.fillRect(px + xx, py + yy, 1, 1); }
        }
        g.fillStyle = '#e04a3a'; g.fillRect(px + 6, py + 12, 4, 2); g.fillRect(px + 10, py + 13, 2, 2);
        break;
      }
      case T.DWALL: case T.TORCH: {
        const below = t(x, y + 1), front = below === T.DFLOOR || below === T.GATE;
        g.fillStyle = '#1e1a28'; g.fillRect(px, py, 16, 16);
        g.fillStyle = '#26202f'; g.fillRect(px + 2, py + 2, 12, 2);
        if (front) {
          g.fillStyle = '#3a3448'; g.fillRect(px, py + 4, 16, 12);
          g.fillStyle = '#2a2436';
          for (let row = 0; row < 3; row++) {
            g.fillRect(px, py + 4 + row * 4, 16, 1);
            const off = (row + x) % 2 ? 4 : 0;
            for (let cx = off; cx < 16; cx += 8) g.fillRect(px + cx, py + 4 + row * 4, 1, 4);
          }
          g.fillStyle = '#4a445a'; g.fillRect(px, py + 4, 16, 1);
        }
        if (tt === T.TORCH && ART.torch) {
          drawArt(g, ART.torch, px + 8, py + 15);
          S.lights.push({ x: px + 8, y: py + 8, r: 46, a: 0.85, warm: true });
        } else if (tt === T.TORCH) {
          g.fillStyle = '#5a3a1a'; g.fillRect(px + 7, py + 8, 2, 6);
          g.fillStyle = '#ff9a3a'; g.fillRect(px + 6, py + 4, 4, 4);
          g.fillStyle = '#ffe07a'; g.fillRect(px + 7, py + 5, 2, 2);
          S.lights.push({ x: px + 8, y: py + 8, r: 46, a: 0.85, warm: true });
        }
        break;
      }
      case T.GATE:
        g.fillStyle = '#2a2430'; g.fillRect(px, py, 16, 16);
        g.fillStyle = '#5a5a66'; for (let i = 1; i < 16; i += 4) g.fillRect(px + i, py, 2, 16);
        g.fillStyle = '#6e4a2a'; g.fillRect(px, py + 3, 16, 2); g.fillRect(px, py + 11, 16, 2);
        g.fillStyle = '#d8b040'; g.fillRect(px + 2, py + 3, 1, 1); g.fillRect(px + 13, py + 11, 1, 1);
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

  const FULL = new Set([T.ROOF, T.WALL, T.WINDOW, T.DOOR, T.IWALL, T.EXIT, T.RUG, T.DWALL, T.GATE, T.TORCH, T.CLIFF]);
  const BASES = new Set([T.GRASS, T.PATH, T.STONE, T.WATER, T.FLOOR, T.DFLOOR, T.FARM, T.SNOW, T.SAND, T.ASH]);
  function tileBase(S, g, x, y) {
    const t = gT(S, x, y), px = x * TILE, py = y * TILE, r = rng(x * 7919 + y * 104729 + S.id.length * 31);
    if (FULL.has(t)) drawTop(S, g, t, px, py, r, x, y);
    else drawBase(S, g, BASES.has(t) ? t : S.base[y * S.w + x], px, py, r, x, y);
  }
  function tileTop(S, g, x, y) {
    const t = gT(S, x, y);
    if ((t === T.TREE || t === T.CTREE) && ART.tree) return;   // 나무는 앞뒤 순서에 맞춰 화면에서 따로 그림
    if (!FULL.has(t)) drawTop(S, g, t, x * TILE, y * TILE, rng(x * 7919 + y * 104729 + S.id.length * 31 + 7), x, y);
  }
  // 지도는 2배 해상도로 그림 (그림 물건이 선명하게 보이도록)
  function renderScene(S) {
    S.canvas = document.createElement('canvas');
    S.canvas.width = S.w * TILE * 2; S.canvas.height = S.h * TILE * 2;
    const g = S.canvas.getContext('2d');
    g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;
    S.lights = [];
    for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) tileBase(S, g, x, y);
    for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) tileTop(S, g, x, y);
    drawBuildings(S, g);
    if (S === world) S.lights.push({ x: WARP.x, y: WARP.y, r: 44, a: 0.8, warp: true });
    if (S === kakariko) S.lights.push({ x: K_WARP.x, y: K_WARP.y, r: 44, a: 0.8, warp: true });
  }
  function drawBuildings(S, g) {
    const grass = (x0, y0, x1, y1) => { const r = rng(99); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) drawBase(S, g, T.GRASS, x * TILE, y * TILE, r, x, y); };
    if (S === kakariko || S === cross) drawPeaks(S, g);
    if (ART.house) for (const h of S.houses || []) {
      grass(h.x, h.y, h.x + h.w - 1, h.y + h.h - 1);
      drawArt(g, ART.house, (h.x + h.w / 2) * TILE, (h.y + h.h) * TILE + 1, h.w / 5);
      if (h.id === 'k_mansion') {   // 저택 깃발
        for (const fx of [h.x * TILE - 2, (h.x + h.w) * TILE + 1]) {
          g.fillStyle = '#5a3a1a'; g.fillRect(fx, (h.y + 2) * TILE, 2, 4 * TILE);
          g.fillStyle = '#c0303a'; g.fillRect(fx + 2, (h.y + 2) * TILE + 1, 9, 13);
          g.fillStyle = '#ffd66b'; g.fillRect(fx + 5, (h.y + 2) * TILE + 5, 3, 3);
        }
      }
    }
    if (S === forest && ART.cabin) { grass(15, 18, 19, 22); drawArt(g, ART.cabin, 17.5 * TILE + 4, 23 * TILE + 2); }
  }
  // 산봉우리 (눈 덮인 꼭대기)
  function drawPeaks(S, g) {
    const r = rng(S.id.length * 131 + 7), isC = (x, y) => gT(S, x, y) === T.CLIFF;
    const tri = (a, b, c, d, e, f) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.lineTo(e, f); g.closePath(); g.fill(); };
    for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) {
      if (!isC(x, y) || r() > 0.45) continue;
      let all = true;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!isC(x + dx, y + dy)) all = false;
      if (!all) continue;
      const cx = x * TILE + 8 + (r() - 0.5) * 6, by = y * TILE + 15, w = 22 + r() * 12, h = 16 + r() * 12;
      g.fillStyle = '#5e5246'; tri(cx - w / 2, by, cx, by - h, cx + w / 2, by);
      g.fillStyle = '#7c6e5c'; tri(cx - w / 2, by, cx, by - h, cx - w * 0.05, by);
      g.fillStyle = '#e8eef6'; tri(cx - w * 0.17, by - h * 0.66, cx, by - h, cx + w * 0.17, by - h * 0.66);
      g.fillStyle = '#c8d2e0'; tri(cx, by - h, cx + w * 0.17, by - h * 0.66, cx + w * 0.04, by - h * 0.7);
    }
  }
  // 게임 중에 칸 하나를 바꿈 (나무 베기, 문 열기)
  function setLive(S, x, y, t) {
    sT(S, x, y, t);
    const g = S.canvas.getContext('2d'), keep = S.lights.length;
    const cells = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= S.w || yy >= S.h) continue;
      cells.push([xx, yy]); g.clearRect(xx * TILE, yy * TILE, TILE, TILE);
    }
    for (const [xx, yy] of cells) tileBase(S, g, xx, yy);
    for (const [xx, yy] of cells) tileTop(S, g, xx, yy);
    // 아래 줄 나무의 잎이 위 칸까지 올라오므로 한 줄 아래 나무도 다시 그림
    for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + 2; if (xx >= 0 && yy < S.h && xx < S.w) tileTop(S, g, xx, yy); }
    S.lights.length = keep;
  }

  const MM = 3;
  const MMCOL = { [T.GRASS]: '#5aa04a', [T.PATH]: '#d2b07a', [T.WATER]: '#3c7fc6', [T.TREE]: '#25622c', [T.ROOF]: '#c0603a',
    [T.WALL]: '#d8c49a', [T.WINDOW]: '#d8c49a', [T.DOOR]: '#7a4a22', [T.FENCE]: '#8a6a40', [T.FLOWER]: '#6cb556',
    [T.STONE]: '#bcb5a5', [T.ROCK]: '#8f8f96', [T.WELL]: '#9a9aa2', [T.BARREL]: '#8a5a2e', [T.SIGN]: '#c09a60',
    [T.CTREE]: '#e04a3a', [T.DFLOOR]: '#5a5468', [T.DWALL]: '#1e1a28', [T.GATE]: '#9a9aa6', [T.TORCH]: '#ff9a3a',
    [T.CLIFF]: '#7a6a58', [T.FARM]: '#8a6a3a', [T.SNOW]: '#e8f0f8', [T.SAND]: '#e0c888', [T.ASH]: '#5a4a4a' };
  function renderMinimap(S) {
    const c = S.mm || document.createElement('canvas');
    c.width = S.w * MM; c.height = S.h * MM;
    const g = c.getContext('2d');
    for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) { g.fillStyle = MMCOL[gT(S, x, y)] || '#5aa04a'; g.fillRect(x * MM, y * MM, MM, MM); }
    if (S === world) { g.fillStyle = '#b080ff'; g.fillRect(16 * MM - 1, 23 * MM - 1, MM + 2, MM + 2); }
    if (S === kakariko) { g.fillStyle = '#9fe8ff'; g.fillRect(31 * MM - 1, 23 * MM - 1, MM + 2, MM + 2); }
    S.mm = c;
  }

  // ================================================================
  // 4. 캐릭터·아이템 그림
  // ================================================================
  // 제미나이 그림 (assets/sprites.png). 크기는 월드 픽셀의 2배라서 반으로 줄여 그림
  const ART = {};
  function loadArt() {
    return new Promise((res) => {
      if (typeof ART_FRAMES === 'undefined') return res(false);
      const img = new Image();
      img.onload = () => {
        for (const k in ART_FRAMES) {
          const [x, y, w, h, ax, ay] = ART_FRAMES[k];
          const c = document.createElement('canvas'); c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h);
          ART[k] = { c, w, h, ax, ay, white: null };
        }
        res(true);
      };
      img.onerror = () => res(false);
      img.src = 'assets/sprites.png?v=' + VERSION;
    });
  }
  const snap = (v) => Math.round(v * 2) / 2;
  function drawArt(g, a, x, y, sc) {
    sc = sc || 1;
    g.drawImage(a.c, snap(x - a.ax / 2 * sc), snap(y - a.ay / 2 * sc), a.w / 2 * sc, a.h / 2 * sc);
  }
  function drawArtWhite(g, a, x, y, sc) {
    sc = sc || 1;
    if (!a.white) a.white = whiten(a.c);
    g.drawImage(a.white, snap(x - a.ax / 2 * sc), snap(y - a.ay / 2 * sc), a.w / 2 * sc, a.h / 2 * sc);
  }

  function tintArt(src, dst, filter) {
    const a = ART[src]; if (!a) return;
    const c = document.createElement('canvas'); c.width = a.w; c.height = a.h;
    const g = c.getContext('2d'); g.filter = filter; g.drawImage(a.c, 0, 0);
    ART[dst] = { c, w: a.w, h: a.h, ax: a.ax, ay: a.ay, white: null };
  }
  // 피부색은 그대로 두고 옷·머리 색만 바꿈
  function recolor(src, dst, deg) {
    const a = ART[src]; if (!a) return;
    const c = document.createElement('canvas'); c.width = a.w; c.height = a.h;
    const g = c.getContext('2d'); g.drawImage(a.c, 0, 0);
    const im = g.getImageData(0, 0, a.w, a.h), d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), l = (mx + mn) / 2, dd = mx - mn;
      if (dd < 0.06) continue;
      const sat = dd / (1 - Math.abs(2 * l - 1));
      let h = mx === r ? ((gg - b) / dd) % 6 : mx === gg ? (b - r) / dd + 2 : (r - gg) / dd + 4;
      h *= 60; if (h < 0) h += 360;
      if (h > 8 && h < 48 && l > 0.5) continue;   // 피부
      h = (h + deg) % 360;
      const C = (1 - Math.abs(2 * l - 1)) * sat, X = C * (1 - Math.abs((h / 60) % 2 - 1)), m = l - C / 2;
      const [r1, g1, b1] = h < 60 ? [C, X, 0] : h < 120 ? [X, C, 0] : h < 180 ? [0, C, X] : h < 240 ? [0, X, C] : h < 300 ? [X, 0, C] : [C, 0, X];
      d[i] = (r1 + m) * 255; d[i + 1] = (g1 + m) * 255; d[i + 2] = (b1 + m) * 255;
    }
    g.putImageData(im, 0, 0);
    ART[dst] = { c, w: a.w, h: a.h, ax: a.ax, ay: a.ay, white: null };
  }
  function makeVariants() {
    for (const f of [0, 1]) {
      recolor(`npc_cook_${f}`, `npc_clerk_${f}`, 150);
      recolor(`npc_cook_${f}`, `npc_matkeeper_${f}`, 70);
      recolor(`npc_cook_${f}`, `npc_innkeeper_${f}`, 250);
      recolor(`npc_cook_${f}`, `npc_farmer_${f}`, 30);
      recolor(`npc_smith_${f}`, `npc_ksmith_${f}`, 200);
      recolor(`npc_granny_${f}`, `npc_impa_${f}`, 290);
      recolor(`npc_chief_${f}`, `npc_villager_${f}`, 110);
    }
    tintArt('knight_walk_0', 'npc_guard_0', 'none'); tintArt('knight_walk_0', 'npc_guard_1', 'brightness(1.06)');
    const ghost = 'grayscale(1) sepia(1) hue-rotate(220deg) saturate(3) brightness(1.15)';
    tintArt('slime_green_0', 'ghost_green', ghost); tintArt('slime_blue_0', 'ghost_blue', ghost); tintArt('knight_walk_0', 'ghost_knight', ghost);
  }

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
  NPC_PAL.master = Object.assign({}, HERO_PAL, { hair: '#3a2a6a', hairL: '#5a4a8a', shirt: '#2f3a7a', shirtD: '#222a5a', pants: '#2f3a7a',
    cuff: '#2f3a7a', belt: '#d8b040', buckle: '#d8b040', strap: null, bag: null, patch: null, boot: '#3a2a1a',
    extra: (R) => { R(4, 10, 8, 2, '#cfcfd8'); R(1, 6, 1, 15, '#8a5a2a'); R(0, 4, 3, 3, '#7ad0ff'); } });
  NPC_PAL.knight = Object.assign({}, HERO_PAL, { hair: '#9aa0aa', hairL: '#d0d4dc', shirt: '#8a909a', shirtD: '#6a707a', pants: '#5a5f68',
    cuff: '#5a5f68', boot: '#3a3d44', sole: '#2a2d34', belt: '#5a3a1a', buckle: '#d8b040', strap: null, bag: null, patch: null,
    extra: (R) => { R(3, 5, 10, 4, '#9aa0aa'); R(4, 7, 8, 1, '#1a1c22'); R(7, 5, 2, 2, '#c0c4cc'); R(13, 8, 1, 9, '#d0d4dc'); R(12, 13, 3, 1, '#c9a040'); } });
  NPC_PAL.boss = Object.assign({}, NPC_PAL.knight, { hair: '#a8282a', hairL: '#d84a3a', shirt: '#c0302a', shirtD: '#8a1a1a', pants: '#7a1a1a',
    cuff: '#7a1a1a', boot: '#3a1a1a',
    extra: (R) => { R(3, 5, 10, 4, '#a8282a'); R(4, 7, 8, 1, '#1a0a0a'); R(5, 7, 1, 1, '#ffd66b'); R(10, 7, 1, 1, '#ffd66b'); R(7, 0, 2, 2, '#ffd66b');
      R(13, 6, 2, 13, '#e8e8f0'); R(12, 13, 4, 1, '#ffd66b'); R(1, 11, 2, 9, '#7a1a1a'); } });
  const npcSpr = {}, npcWhite = {};
  function whiten(c) {
    const w = document.createElement('canvas'); w.width = c.width; w.height = c.height;
    const g = w.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, w.width, w.height);
    return w;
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
    green: { hp: 30, dmg: 8, spd: 55, sight: 90, col: ['#72d66a', '#3c9a3f', '#e6ffe0'], gold: [1, 3] },
    blue: { hp: 52, dmg: 12, spd: 68, sight: 118, col: ['#6aa8ff', '#3a64c8', '#e6f0ff'], gold: [3, 6] },
    giant: { hp: 320, dmg: 16, spd: 40, sight: 170, col: ['#5ac85a', '#2f8a3a', '#e6ffe0'], gold: [25, 35], scale: 2.6 },
  };
  const slimeSpr = {};

  // 아이템 그림 (12x12)
  function swordIcon(R, blade, hilt) {
    for (let i = 0; i < 7; i++) R(4 + i, 7 - i, 2, 2, blade);
    R(2, 7, 5, 1, '#c9a040'); R(4, 5, 1, 5, '#c9a040'); R(1, 9, 3, 2, hilt);
  }
  function bowIcon(R, wood, dark, str) {
    for (let i = 0; i <= 20; i++) { const th = (-98 + i * 5.2) * Math.PI / 180; R(Math.round(2 + 8.3 * Math.cos(th)), Math.round(9.6 + 8.3 * Math.sin(th)), 1, 1, i % 7 === 3 ? dark : wood); }
    for (let i = 0; i <= 9; i++) R(Math.round(1 + i * 0.95), Math.round(1.2 + i * 0.95), 1, 1, str);
    for (let i = 0; i < 6; i++) R(4 + i, 7 - i, 1, 1, '#c9a060');
    R(10, 0, 2, 2, '#e6edf5'); R(3, 8, 1, 1, '#ff7a5a');
  }
  function staffIcon(R, wood, orb, hi) {
    for (let i = 0; i < 8; i++) { R(1 + i, 11 - i, 1, 1, wood); R(2 + i, 11 - i, 1, 1, '#5a3a1a'); }
    R(8, 1, 3, 3, orb); R(9, 0, 1, 5, orb); R(7, 2, 5, 1, orb); R(8, 1, 1, 1, hi); R(9, 2, 1, 1, '#ffffff');
  }
  function scytheIcon(R, wood, blade, edge) {
    for (let i = 0; i < 9; i++) { R(2 + i * 0.75 | 0, 11 - i, 1, 1, wood); R(3 + i * 0.75 | 0, 11 - i, 1, 1, '#4a3020'); }
    R(3, 1, 7, 1, blade); R(1, 2, 4, 1, blade); R(0, 3, 2, 2, blade); R(4, 2, 5, 1, edge); R(8, 0, 3, 2, '#6a6a72');
  }
  function potionIcon(R, col, dark) {
    R(5, 0, 2, 2, '#c9a060'); R(4, 2, 4, 1, '#d8dde6'); R(3, 3, 6, 2, col); R(2, 5, 8, 5, col); R(3, 10, 6, 1, dark); R(3, 5, 2, 2, '#ffffff');
  }
  const ICON_DRAW = {
    knight_sword: (R) => { swordIcon(R, '#e6edf5', '#3a5ab0'); R(1, 9, 3, 2, '#3a5ab0'); },
    flame_sword: (R) => { swordIcon(R, '#ff9a5a', '#b03a2a'); R(8, 1, 2, 1, '#ffd66b'); R(10, 2, 1, 2, '#ffd66b'); R(6, 4, 1, 1, '#fff2a8'); },
    short_bow: (R) => bowIcon(R, '#a0703a', '#6a4422', '#f4f0e6'),
    long_bow: (R) => bowIcon(R, '#6a4422', '#c9a040', '#f4f0e6'),
    wind_bow: (R) => bowIcon(R, '#5ac0a0', '#e6fff4', '#d8f8ff'),
    wood_staff: (R) => staffIcon(R, '#a0703a', '#7ad66a', '#e6ffe0'),
    crystal_staff: (R) => staffIcon(R, '#8a6a9a', '#9fd8ff', '#ffffff'),
    sage_staff: (R) => staffIcon(R, '#c9a040', '#ff6aa0', '#ffe0ee'),
    old_scythe: (R) => scytheIcon(R, '#8a5a2a', '#8a8a90', '#b0b0b8'),
    bone_scythe: (R) => scytheIcon(R, '#e6dcc8', '#d8d0bc', '#ffffff'),
    reaper_scythe: (R) => scytheIcon(R, '#3a2a4a', '#9a6aff', '#e0c8ff'),
    honey_bread: (R) => { R(1, 4, 10, 6, '#d8963a'); R(2, 3, 8, 1, '#d8963a'); R(2, 4, 8, 2, '#f0b860'); R(3, 2, 6, 3, '#ffc83a'); R(4, 2, 2, 1, '#fff0a0'); },
    potion: (R) => potionIcon(R, '#e0403a', '#9a2020'),
    big_potion: (R) => { potionIcon(R, '#ff2a5a', '#9a1030'); R(1, 6, 1, 3, '#ff2a5a'); R(10, 6, 1, 3, '#ff2a5a'); R(5, 7, 2, 2, '#ffe0e8'); },
    st_drink: (R) => potionIcon(R, '#f0c030', '#a07010'),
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
    woodaxe: (R) => { for (let i = 0; i < 9; i++) R(2 + i, 10 - i, 1, 2, '#a0703a'); R(6, 0, 5, 5, '#c9ced6'); R(5, 1, 1, 3, '#c9ced6'); R(10, 0, 1, 5, '#ffffff'); R(3, 9, 2, 1, '#e04a3a'); },
    crystal: (R) => { R(5, 0, 2, 1, '#e6d0ff'); R(4, 1, 4, 2, '#c9a0ff'); R(3, 3, 6, 4, '#a070f0'); R(4, 7, 4, 2, '#8050d0'); R(5, 9, 2, 2, '#6030b0'); R(4, 2, 1, 3, '#ffffff'); },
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
    for (const k in NPC_PAL) { npcSpr[k] = personSprite(heroDown, 0, NPC_PAL[k], [6, 4]); npcWhite[k] = whiten(npcSpr[k]); }
    for (const k in KINDS) {
      const [c, d, h] = KINDS[k].col;
      slimeSpr[k] = { n: slimeSprite(14, 11, c, d, h), wide: slimeSprite(16, 9, c, d, h), tall: slimeSprite(12, 13, c, d, h) };
    }
    for (const id in ICON_DRAW) {
      const size = id === 'gold' ? 8 : 12;
      const a = ART['icon_' + id];
      iconSpr[id] = a ? a.c : makeSprite(size, size, ICON_DRAW[id]);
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
    chop: () => { noise(0.12, 0.35, 600); setTimeout(() => noise(0.12, 0.3, 500), 110); },
    fanfare: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'square', 0.06), i * 110)); setTimeout(() => tone(1568, 0.7, 'triangle', 0.1), 600); },
    portal: () => { tone(200, 0.8, 'sine', 0.12, 900); noise(0.6, 0.08, 1200); },
    boom: () => { noise(0.35, 0.4, 300); tone(120, 0.3, 'sawtooth', 0.12, 50); },
    fire: () => { noise(0.25, 0.25, 900); tone(300, 0.2, 'sawtooth', 0.06, 600); },
    arrow: () => { noise(0.08, 0.3, 4000); tone(900, 0.06, 'triangle', 0.05, 1400); },
    gate: () => { tone(90, 0.9, 'sawtooth', 0.12, 60); noise(0.8, 0.15, 400); },
    bossIn: () => { tone(110, 0.5, 'sawtooth', 0.12); setTimeout(() => tone(98, 0.7, 'sawtooth', 0.12), 400); },
    dash: () => noise(0.25, 0.3, 1500),
    slam: () => { noise(0.4, 0.4, 250); tone(80, 0.4, 'square', 0.12, 40); },
    zap: () => tone(760, 0.12, 'sine', 0.08, 1500),
    soul: () => { tone(300, 0.5, 'sine', 0.1, 900); setTimeout(() => tone(600, 0.3, 'triangle', 0.06, 1200), 200); },
    crystal: () => { [1047, 1319, 1568].forEach((f, i) => setTimeout(() => tone(f, 0.2, 'triangle', 0.08), i * 90)); },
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
    if (visible('#verPanel')) { if (enter || e.code === 'Escape') hide('#verPanel'); return; }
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
    let x = hero.x, y = hero.y, scene = cur.id;
    if (cur === dungeon) { scene = 'forest'; x = PORTAL.x; y = PORTAL.y + 26; }
    else if (cur.house) { scene = cur.house.scene; x = cur.house.front.x; y = cur.house.front.y; }
    return {
      x: Math.round(x), y: Math.round(y), scene, hp: Math.round(hero.hp), tod: Math.round(tod) % CYCLE,
      kills: hero.kills, playTime: Math.round(hero.playTime), introSeen: !!hero.introSeen,
      gold: hero.gold, inv: Object.assign({}, hero.inv), equip: hero.equip, flags: JSON.parse(JSON.stringify(hero.flags)),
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
  let minions = [];
  let foes = [], waves = [], rings = [], dun = null, ally = null, celeb = null, chopHintT = 0, giantNoticed = false;
  let autoSaveT = 0, camX = 0, camY = 0, fade = 0, fadeTo = null;

  const HERO_HW = 4, HERO_H = 5;

  const addItem = (id, n = 1) => { hero.inv[id] = (hero.inv[id] || 0) + n; };
  const hasItem = (id, n = 1) => (hero.inv[id] || 0) >= n;
  const takeItem = (id, n = 1) => { hero.inv[id] = (hero.inv[id] || 0) - n; if (hero.inv[id] <= 0) delete hero.inv[id]; };
  const weapon = () => ITEMS[hero.equip] || ITEMS.old_sword;
  const wLv = (id) => ((hero.flags.plus || {})[id] || 0);
  // 공격력 = 기본 + 강화(+1마다 4) , 직업 전용 무기는 20% 더
  function wAtk(id, lv) {
    const it = ITEMS[id] || ITEMS.old_sword;
    let a = it.atk + (lv === undefined ? wLv(id) : lv) * 4;
    if (it.job && it.job === hero.flags.job) a = Math.round(a * 1.2);
    return a;
  }
  const wName = (id) => ITEMS[id].name + (wLv(id) ? ` +${wLv(id)}` : '');
  const curAtk = () => wAtk(hero.equip) + jobAtk();
  const isRanged = () => (hero.flags.job === 'archer' || hero.flags.job === 'mage') && !weapon().chop;
  const useSwordArt = () => { const w = weapon(); return !isRanged() && !w.axe && (!w.type || w.type === 'sword'); };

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
      talk: () => showDialog(['대장장이: 어이, 모험가! 무기가 필요한가?', '슬라임에게서 주운 무기는 나한테 팔아도 되고,', '같은 무기가 두 개 있으면 합성해서 더 강하게 만들어 주지!',
        hero.flags.job ? `${JOBS[hero.flags.job].name}에게 맞는 무기도 갖다 놨다네.` : '전직을 하면 직업에 맞는 무기도 팔지.'], () => openShop('smith')) },
    { id: 'cook', spr: 'cook', where: () => 'inn', pos: () => ({ x: 6 * TILE + 8, y: 2 * TILE + 12 }),
      talk: () => showDialog(['식당 아주머니: 배고프지? 따끈한 음식 있어요!', '체력이 떨어지면 먹을 걸 챙겨서 나가요.'], () => openShop('inn')) },
    { id: 'master', spr: 'master', where: () => 'forest', pos: () => ({ x: 21 * TILE + 8, y: 22 * TILE + 4 }), talk: () => talkMaster() },
    { id: 'clerk', spr: 'clerk', where: () => 'store', pos: () => ({ x: 6 * TILE + 8, y: 3 * TILE + 12 }),
      talk: () => showDialog(['잡화점 주인: 어서 오세요! 우리 가게 물건은 날마다 바뀐답니다.', '필요 없는 재료나 음식은 제가 사 드릴게요.'], () => openShop('store')) },
    { id: 'impa', spr: 'impa', where: () => 'k_mansion', pos: () => ({ x: 6 * TILE, y: 3 * TILE + 8 }), talk: () => talkImpa() },
    { id: 'ksmith', spr: 'ksmith', where: () => 'k_smith', pos: () => ({ x: 6 * TILE + 8, y: 3 * TILE + 12 }),
      talk: () => showDialog(['카카리코 대장장이: 먼 길 오느라 고생했네!', '자네 직업에 딱 맞는 좋은 무기를 갖다 놨지.', '같은 무기가 두 개 있으면 합성도 해 주겠네.'], () => openShop('smith')) },
    { id: 'matkeeper', spr: 'matkeeper', where: () => 'k_mat', pos: () => ({ x: 6 * TILE + 8, y: 3 * TILE + 12 }),
      talk: () => showDialog(['재료 가게 주인: 약초, 버섯, 돌멩이… 요리와 합성에 필요한 재료는 다 있어요!', '모아 온 재료도 사 드려요.'], () => openShop('mat')) },
    { id: 'kclerk', spr: 'clerk', where: () => 'k_store', pos: () => ({ x: 6 * TILE + 8, y: 3 * TILE + 12 }),
      talk: () => showDialog(['카카리코 잡화점 주인: 어서 오세요! 오늘은 어떤 물건이 들어왔을까요?', '물건은 날마다 바뀌어요.'], () => openShop('store')) },
    { id: 'innkeeper', spr: 'innkeeper', where: () => 'k_inn', pos: () => ({ x: 6 * TILE, y: 2 * TILE + 12 }),
      talk: () => showDialog(['여관 주인: 먼 길 오셨네요. 따뜻한 음식 드시고 가세요.', '침대에서 쉬면 10G예요.'], () => openShop('inn')) },
    { id: 'villager', spr: 'villager', where: () => 'kakariko', pos: () => ({ x: 28 * TILE + 8, y: 21 * TILE + 12 }),
      talk: () => showDialog(['카카리코 주민: 이동기가 다시 연결되다니! 시작 마을 소식이 궁금했어요.', '임파 족장님은 마을 맨 위 큰 저택에 계세요.']) },
    { id: 'farmer', spr: 'farmer', where: () => 'kakariko', pos: () => ({ x: 34 * TILE + 8, y: 38 * TILE + 12 }),
      talk: () => showDialog(['농부: 요즘 드래곤 때문에 하늘이 자주 붉어져서 밭 작물이 걱정이에요.', '신수님들이 깨어나면 다시 평화로워질까요?']) },
    { id: 'guard', spr: 'guard', where: () => 'kakariko', pos: () => ({ x: 58 * TILE + 8, y: 25 * TILE + 12 }),
      talk: () => showDialog((hero.flags.q || 0) >= 7
        ? ['경비병: 동쪽 출구로 나가면 네 갈래 길이오.', '길이 험하니 음식과 물약을 넉넉히 챙기시오.']
        : ['경비병: 이 동쪽 출구 너머는 위험한 길이오.', '먼저 저택의 임파 족장님을 뵙고 오시오.']) },
  ];
  function activeNpcs() {
    const out = [];
    for (const n of NPCS) if (n.where() === cur.id) { const p = n.pos(); out.push({ npc: n, x: p.x, y: p.y }); }
    return out;
  }
  function talkChief() {
    const F = hero.flags, q = F.q || 0;
    if (q === 0) {
      showDialog([
        '이장님: 오오, 정신이 들었구먼! 자네가 마을 앞에 쓰러져 있었다네.',
        '이 세계는 지금 드래곤이 점령하고 있지. 하늘이 붉어지는 날이 늘고 있어.',
        '광장의 이동기를 보았나? 원래는 마을과 마을을 순간이동으로 이어 주던 장치였다네.',
        '아주 먼 옛날, 각 지역에는 그곳을 지키는 신수들이 있었지. 거대한 동물 모양의 기계 말일세.',
        '빈 집은 자네가 써도 좋네. 침대에서 쉬고, 냄비로 요리도 해 보게나.',
        '그리고 부탁이 하나 있네. 동쪽 들판의 슬라임을 5마리 물리치고 다시 와 주겠나?',
      ], () => { F.metChief = 1; F.q = 1; F.killBase = hero.kills; toast('📜 새 미션: 슬라임 5마리 물리치기'); saveGame(true); });
    } else if (q === 1) {
      const n = hero.kills - (F.killBase || 0);
      if (n < 5) return showDialog([`이장님: 슬라임을 ${5 - n}마리 더 물리치고 오게.`]);
      showDialog([
        '이장님: 오오, 정말 해냈구먼!',
        '사실 광장의 이동기를 고치려면 크리스탈이 필요하다네.',
        '그런데 그 크리스탈은… 밤마다 들판에 나타나는 거대 슬라임이 품고 있지.',
        '밤이 되면 들판 동쪽으로 가 보게. 아주 크고 힘이 세니 조심하게나!',
      ], () => { F.q = 2; toast('📜 새 미션: 밤에 나타나는 거대 슬라임에게서 크리스탈 얻기'); saveGame(true); });
    } else if (q === 2) {
      if (!hasItem('crystal')) return showDialog(['이장님: 거대 슬라임은 밤에만 들판 동쪽에 나타난다네.', '크리스탈을 가져오면 이동기를 고쳐 주겠네.']);
      showDialog([
        '이장님: 이, 이것은 크리스탈! 정말 거대 슬라임을 물리쳤구먼!',
        '……(뚝딱뚝딱)……',
        '이동기 수리가 다 되었네! 푸르게 빛나는 게 보이나?',
        '하지만 떠나기 전에 할 일이 있네. 남쪽 숲의 나무를 베며 가다 보면 오두막이 나올 걸세.',
        '그곳에 사는 전직사를 만나 보게. 자네에게 새로운 힘을 줄 걸세.',
        '이 나무꾼의 도끼를 가져가게. 가방의 무기 칸에서 장착하고 빨간 끈이 묶인 나무를 공격하면 벨 수 있다네.',
      ], () => {
        takeItem('crystal'); F.warp = 1; F.q = 3; addItem('woodaxe');
        SFX.crystal(); toast('🪓 나무꾼의 도끼를 받았다! 가방에서 장착해 보세요');
        for (let i = 0; i < 30; i++) parts.push({ x: WARP.x, y: WARP.y - 4, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 120, t: 0.9, max: 0.9, col: '#9fe8ff', size: 2 });
        saveGame(true);
      });
    } else if (q === 3) showDialog(['이장님: 남쪽 숲 오두막의 전직사를 찾아가게.', '나무꾼의 도끼를 장착하고 빨간 끈이 묶인 나무를 공격하면 길이 열린다네.']);
    else if (q === 4) showDialog(['이장님: 전직사의 시험을 통과하고 오게나. 자네라면 할 수 있어!']);
    else if (q === 5) {
      showDialog([
        `이장님: 오오! ${JOBS[F.job].name}이(가) 되어 돌아왔구먼! 정말 대단하네.`,
        '이제 이동기를 타고 카카리코 마을로 가 보게.',
        '카카리코 마을의 이동기는 아직 살아 있다네. 우리 쪽 이동기가 고장 나는 바람에 한동안 연락이 끊겼었지.',
        '그곳의 족장인 임파님을 찾아가게.',
        '드래곤 토벌에 대한 이야기를 자세히 들을 수 있을 걸세.',
      ], () => { F.q = 6; toast('📜 새 미션: 이동기를 타고 카카리코 마을로'); saveGame(true); });
    } else if (q === 6) showDialog(['이장님: 광장의 이동기를 타고 카카리코 마을로 가게나.', '임파 족장님께 드래곤 이야기를 자세히 들어 보게!']);
    else showDialog(['이장님: 임파님께 이야기를 들었구먼.', '신수들을 되찾는 길은 험할 걸세. 이동기로 언제든 돌아와 쉬어 가게나.']);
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
    drops.push({ scene: cur.id, x, y, kind, id, n, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, z: 0.01, vz: 90 + Math.random() * 40, t: 0 });
  }
  function hurtSlime(s, dmg, fromX, fromY) {
    s.hp -= dmg; s.flash = 0.14;
    const a = Math.atan2(s.y - fromY, s.x - fromX);
    const kbm = s.kind === 'giant' ? 0.15 : 1;
    s.kbx = Math.cos(a) * 150 * kbm; s.kby = Math.sin(a) * 150 * kbm;
    texts.push({ x: s.x, y: s.y - 14 * (KINDS[s.kind].scale || 1), txt: String(dmg), t: 0.8, col: '#fff2a8' });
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
      if (s.kind === 'giant') { dropAt(s.x, s.y, 'item', 'crystal', 1); SFX.crystal(); toast('거대 슬라임을 물리쳤다! 💎 크리스탈이 떨어졌다'); for (let i = 0; i < 30; i++) parts.push({ x: s.x, y: s.y - 14, vx: (Math.random() - 0.5) * 220, vy: (Math.random() - 0.8) * 220, t: 0.8, max: 0.8, col: '#72d66a', size: 3 }); }
      if (Math.random() < (s.kind === 'blue' ? 0.7 : 0.45)) dropAt(s.x, s.y, 'item', 'jelly', 1);
      if (Math.random() < (s.kind === 'blue' ? 0.16 : 0.08)) dropAt(s.x, s.y, 'item', NOVICE[(Math.random() * NOVICE.length) | 0], 1);
      if (hero.kills % 10 === 0) toast(`슬라임 ${hero.kills}마리 처치!`);
      if (s.kind !== 'giant') tryRaise(s.kind, s.x, s.y);
    }
  }

  // ---------- 집 드나들기 ----------
  function goScene(id, x, y, face) { if (fadeTo) return; fade = 1; fadeTo = { id, x, y, face }; SFX.door(); }
  function applyScene(f) {
    cur = scenes[f.id];
    hero.x = f.x; hero.y = f.y; hero.fx = 0; hero.fy = f.face; hero.kbx = hero.kby = 0; hero.z = 0; hero.atkT = 0;
    shots = []; parts = [];
    if (cur !== world) banner(cur.name, 1100);
    near.sign = null; near.warp = false;
    if (ally) { ally.x = hero.x - 12; ally.y = hero.y + 4; }
    minions.forEach((m, i) => { m.x = hero.x - 10 - i * 8; m.y = hero.y + 8; });
    hudT = 0;
  }
  function enterHouse(h) { goScene(h.id, 6 * TILE, (RH - 2) * TILE + 12, -1); }
  function leaveHouse() { const h = cur.house; goScene(h.scene, h.front.x, h.front.y + 2, 1); }

  // ---------- 말 걸기·조사하기 ----------
  let focus = null;
  function findFocus() {
    let best = null, bd = 1e9;
    const consider = (o, d) => { if (d < bd) { bd = d; best = o; } };
    for (const a of activeNpcs()) {
      const d = Math.hypot(hero.x - a.x, hero.y - a.y);
      if (d < 30) consider({ label: '대화', x: a.x, y: a.y - 26, act: () => a.npc.talk() }, d);
    }
    if (cur === world && hero.flags.warp && (hero.flags.q || 0) >= 6) {
      const d = Math.hypot(hero.x - WARP.x, hero.y - WARP.y);
      if (d < 20) consider({ label: '이동기 타기', x: WARP.x, y: WARP.y - 18, act: travelWarp }, d);
    }
    if (cur === kakariko) {
      const d = Math.hypot(hero.x - K_WARP.x, hero.y - K_WARP.y);
      if (d < 20) consider({ label: '이동기 타기', sub: '시작 마을', x: K_WARP.x, y: K_WARP.y - 18, act: travelWarp }, d);
    }
    if (cur === forest && hero.flags.q === 4) {
      const d = Math.hypot(hero.x - PORTAL.x, hero.y - PORTAL.y);
      if (d < 22) consider({ label: '포탈 들어가기', x: PORTAL.x, y: PORTAL.y - 30, act: enterDungeon }, d);
    }
    if (cur.houses) {
      for (const h of cur.houses) {
        const d = Math.hypot(hero.x - h.front.x, hero.y - h.front.y);
        if (d >= 14) continue;
        if (h.deco) consider({ label: '두드리기', sub: h.name, x: h.dx * TILE + 8, y: h.dy * TILE - 2, act: () => showDialog(['똑똑…', '아무도 없는 것 같다.']) }, d);
        else consider({ label: '들어가기', sub: h.name, x: h.dx * TILE + 8, y: h.dy * TILE - 2, act: () => enterHouse(h) }, d);
      }
    } else if (cur.id === 'home' || cur.id === 'k_inn') {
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
    if (cur.id === 'k_inn') {
      if (hero.gold < 10) return showDialog(['여관 침대는 10G예요.', '돈이 모자라요.']);
      hero.gold -= 10; SFX.coin();
    }
    hero.hp = hero.maxHp; hero.st = hero.maxSt; hero.tired = false;
    showDialog(['포근한 침대에서 푹 쉬었다.', 'HP와 스태미나가 가득 찼다! (저장됨)']);
    saveGame(false);
  }

  // ================================================================
  // 8-2. 공격 대상 · 직업 스킬 · 나무 베기
  // ================================================================
  function targets() {
    if (cur === world) return slimes.filter((s) => !s.dead);
    if (cur === dungeon) return foes.filter((f) => !f.dead && !(f.spawnT > 0));
    return [];
  }
  const tR = (t) => t.r || 6, tH = (t) => t.hh || 5;
  function hurtAny(t, dmg, fx, fy) { if (t.foe) hurtFoe(t, dmg, fx, fy); else hurtSlime(t, dmg, fx, fy); }
  const jobAtk = () => (hero.flags.job === 'sword' ? 6 : 0);

  function hurtHero(dmg, fromX, fromY) {
    if (invuln > 0 || state !== 'play') return;
    hero.hp -= dmg; invuln = 0.9;
    const a = Math.atan2(hero.y - fromY, hero.x - fromX);
    hero.kbx = Math.cos(a) * 170; hero.kby = Math.sin(a) * 170;
    texts.push({ x: hero.x, y: hero.y - 24, txt: '-' + dmg, t: 0.8, col: '#ff8a7a' });
    SFX.hurt();
    if (hero.hp <= 0) { hero.hp = 0; gameOver(); }
  }

  function skillDef() {
    const j = hero.flags.job;
    if (j === 'archer') return { name: '화살', kind: 'arrow', speed: 300, life: 0.75, charge: 0.7, drain: 20, col: '#ffe9a0', dmg: (c, w) => w.atk + 6 + 24 * c };
    if (j === 'mage') return { name: '파이어', kind: 'fire', speed: 150, life: 0.85, charge: 1.1, drain: 30, aoe: 34, col: '#ff9a3a', dmg: (c) => 24 + 42 * c };
    if (j === 'necro') return { name: '영혼탄', kind: 'soul', speed: 170, life: 0.85, charge: 1.0, drain: 26, col: '#c08aff', dmg: (c, w) => w.atk + 4 + 28 * c };
    if (j === 'sword') return { name: '검기', kind: 'wave', speed: 215, life: 0.7, charge: 1.0, drain: 28, big: 1.3, col: '#9fe8ff', dmg: (c, w) => w.atk + 14 + 38 * c };
    return { name: '검기', kind: 'wave', speed: 190, life: 0.65, charge: 1.2, drain: 30, col: '#9fe8ff', dmg: (c, w) => w.atk + 3 + 30 * c };
  }
  function spawnShot(sk, w) {
    const ang = Math.atan2(hero.fy, hero.fx), c = hero.charge;
    shots.push({ kind: sk.kind, x: hero.x + hero.fx * 8, y: hero.y - 9 + hero.fy * 8, vx: Math.cos(ang) * sk.speed, vy: Math.sin(ang) * sk.speed, ang, t: sk.life,
      dmg: Math.round(sk.dmg(c, w)), size: (0.7 + c * 0.6) * (sk.big || 1), hit: new Set(), aoe: sk.aoe || 0, col: sk.col });
    if (sk.kind === 'arrow') SFX.arrow(); else if (sk.kind === 'fire') SFX.fire(); else SFX.skill();
  }
  function explode(sh) {
    if (sh.boom) return;
    sh.boom = true; sh.t = 0;
    for (const s of targets()) if (Math.hypot(s.x - sh.x, (s.y - tH(s)) - sh.y) < sh.aoe + tR(s)) hurtAny(s, sh.dmg, sh.x, sh.y);
    for (let i = 0; i < 26; i++) { const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 110; parts.push({ x: sh.x, y: sh.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0.5, max: 0.5, col: ['#ffd66b', '#ff9a3a', '#ff5a3a'][i % 3], size: 2.5 }); }
    rings.push({ x: sh.x, y: sh.y, r: 4, max: sh.aoe, t: 0.35, col: '255,160,60' });
    SFX.boom();
  }

  function tryChop() {
    const tx = Math.floor((hero.x + hero.fx * 13) / TILE), ty = Math.floor((hero.y - 4 + hero.fy * 13) / TILE);
    if (gT(cur, tx, ty) !== T.CTREE) return;
    if (!weapon().chop) { if (chopHintT <= 0) { toast('🪓 나무꾼의 도끼를 장착하면 이 나무를 벨 수 있어요'); chopHintT = 3; } return; }
    const stack = [[tx, ty]], seen = new Set();
    hero.flags.cut = hero.flags.cut || {};
    while (stack.length) {
      const [x, y] = stack.pop(), k = x + ',' + y;
      if (seen.has(k) || gT(cur, x, y) !== T.CTREE) continue;
      seen.add(k);
      setLive(cur, x, y, cur.base[y * cur.w + x] || T.GRASS);
      hero.flags.cut[cur.id + ':' + k] = 1;
      for (let i = 0; i < 8; i++) parts.push({ x: x * TILE + 8, y: y * TILE + 6, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 100, t: 0.6, max: 0.6, col: i % 2 ? '#4f963c' : '#8a5a2a', size: 2 });
      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    renderMinimap(cur);
    SFX.chop(); toast('나무를 베었다!'); saveGame(true);
  }
  function restoreTiles() {
    const cut = hero.flags.cut || {};
    for (const S of [world, forest]) {
      for (const c of S.ctrees) {
        const want = cut[S.id + ':' + c.x + ',' + c.y] ? c.base : T.CTREE;
        if (gT(S, c.x, c.y) !== want) setLive(S, c.x, c.y, want);
      }
      renderMinimap(S);
    }
  }

  // ---------- 직업 ----------
  function applyJob() {
    const j = hero.flags.job;
    hero.maxHp = j === 'sword' ? 130 : 100;
    hero.maxSt = j === 'mage' ? 140 : 100;
    hero.hp = Math.min(hero.hp, hero.maxHp); hero.st = Math.min(hero.st, hero.maxSt);
    if (hero.flags.ally) makeAlly(); else ally = null;
    syncMinions();
  }
  function makeAlly() { ally = { x: hero.x - 14, y: hero.y + 6, cool: 1, slashT: 0, slashA: 0 }; }
  function updateAlly(dt) {
    if (!ally || cur.house) return;
    const tx = hero.x - hero.fx * 18, ty = hero.y - hero.fy * 18 + 2;
    const d = Math.hypot(tx - ally.x, ty - ally.y);
    if (d > 200) { ally.x = tx; ally.y = ty; }
    else if (d > 4) { const sp = Math.min(110, d * 3); ally.x += (tx - ally.x) / d * sp * dt; ally.y += (ty - ally.y) / d * sp * dt; }
    ally.cool -= dt; if (ally.slashT > 0) ally.slashT -= dt;
    if (ally.cool <= 0) {
      let best = null, bd = 46;
      for (const s of targets()) { const dd = Math.hypot(s.x - ally.x, s.y - ally.y) - tR(s); if (dd < bd) { bd = dd; best = s; } }
      if (best) { ally.slashT = 0.25; ally.slashA = Math.atan2(best.y - ally.y, best.x - ally.x); hurtAny(best, 20, ally.x, ally.y); ally.cool = 1.1; }
    }
  }

  // ---------- 선택 창 (직업, 동료) ----------
  function openChoice(title, note, opts) {
    openPanel(title, note, () => {
      $('#panelGold').textContent = '';
      const grid = $('#panelGrid'); grid.innerHTML = '';
      for (const o of opts) {
        const el = document.createElement('div'); el.className = 'item';
        el.innerHTML = '<div class="emo"></div><div class="nm"></div><div class="ds"></div>';
        el.querySelector('.emo').textContent = o.emoji;
        el.querySelector('.nm').textContent = o.title;
        el.querySelector('.ds').textContent = o.desc;
        const b = document.createElement('button'); b.textContent = o.btn || '선택';
        b.addEventListener('click', () => { closePanel(); o.act(); });
        el.appendChild(b); grid.appendChild(el);
      }
    });
  }
  function openJobChoice() {
    openChoice('어떤 직업으로 전직하겠느냐?', '포탈 너머의 시험(던전)을 통과하면 고른 직업을 얻어요.', Object.keys(JOBS).map((id) => ({
      emoji: JOBS[id].emoji, title: JOBS[id].name, desc: JOBS[id].desc, btn: '이 직업 고르기',
      act: () => {
        hero.flags.jobPick = id; hero.flags.q = 4;
        SFX.portal();
        for (let i = 0; i < 40; i++) { const a = Math.random() * Math.PI * 2; parts.push({ x: PORTAL.x, y: PORTAL.y - 10, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, t: 0.8, max: 0.8, col: i % 2 ? '#9fd8ff' : '#c9a0ff', size: 2 }); }
        showDialog([`전직사: ${JOBS[id].name}의 길을 택했구나.`, '시험의 문을 열겠다…! (오른쪽에 포탈이 열렸다)', '포탈 너머에서 기사 무리를 물리치고, 붉은 기사단장을 쓰러뜨려라.', '행운을 빈다.'], () => saveGame(true));
      },
    })));
  }
  function talkMaster() {
    const q = hero.flags.q || 0;
    if (q < 3) return showDialog(['수상한 노인: …나는 전직사다.', '아직 너를 기다릴 때가 아니다. 마을 이장의 부탁부터 들어 주거라.']);
    if (q === 3) return showDialog(['전직사: 나무를 베며 여기까지 왔구나. 이장이 보냈군.', '나는 모험가에게 새 힘을 열어 주는 전직사다.', '네 앞에는 네 가지 길이 있다.'], openJobChoice);
    if (q === 4) return showDialog([`전직사: ${JOBS[hero.flags.jobPick].name}의 시험이 포탈 너머에서 기다린다.`, '행운을 빈다.']);
    showDialog([`전직사: ${JOBS[hero.flags.job] ? JOBS[hero.flags.job].name : ''}의 힘이 잘 어울리는구나.`, '이장에게 돌아가 보거라.']);
  }

  // ---------- 던전 ----------
  function enterDungeon() {
    if (fadeTo || hero.flags.q !== 4) return;
    hero.x = PORTAL.x; hero.y = PORTAL.y + 26;
    saveGame(true);   // 쓰러지면 포탈 앞에서 다시 도전
    foes = []; waves = []; dun = { phase: 'waves', t: 120, spawn: 1.5, boss: null };
    for (const [x, y] of GATE_TILES) if (gT(dungeon, x, y) !== T.GATE) setLive(dungeon, x, y, T.GATE);
    goScene('dungeon', DUN_IN.x, DUN_IN.y, -1);
    SFX.portal();
    setTimeout(() => toast('⚔️ 기사 무리가 몰려온다! 2분 동안 버텨라!'), 700);
  }
  function spawnKnight() {
    for (let i = 0; i < 30; i++) {
      const tx = 1 + ((Math.random() * 24) | 0), ty = 16 + ((Math.random() * 13) | 0);
      if (SOLID.has(gT(dungeon, tx, ty))) continue;
      const x = tx * TILE + 8, y = ty * TILE + 12;
      if (Math.hypot(x - hero.x, y - hero.y) < 100) continue;
      foes.push({ foe: true, type: 'knight', x, y, hp: 45, maxHp: 45, r: 6, hh: 11, cool: 0.8, wind: 0, slashT: 0, flash: 0, kbx: 0, kby: 0, spawnT: 0.6 });
      for (let k = 0; k < 10; k++) parts.push({ x, y: y - 8, vx: (Math.random() - 0.5) * 60, vy: -Math.random() * 60, t: 0.5, max: 0.5, col: '#b0b8c8', size: 1.5 });
      return;
    }
  }
  function hurtFoe(f, dmg, fromX, fromY) {
    if (f.dead || f.spawnT > 0) return;
    f.hp -= dmg; f.flash = 0.12;
    const a = Math.atan2(f.y - fromY, f.x - fromX), kb = f.type === 'boss' ? 30 : 140;
    f.kbx = Math.cos(a) * kb; f.kby = Math.sin(a) * kb;
    if (f.type === 'knight') f.wind = 0;
    texts.push({ x: f.x, y: f.y - (f.type === 'boss' ? 40 : 26), txt: String(dmg), t: 0.8, col: '#fff2a8' });
    for (let i = 0; i < 6; i++) parts.push({ x: f.x, y: f.y - 12, vx: (Math.random() - 0.5) * 120, vy: (Math.random() - 0.8) * 120, t: 0.35, max: 0.35, col: '#ffffff', size: 1.5 });
    SFX.hit();
    if (f.hp <= 0) {
      f.dead = true;
      if (f.type === 'knight') {
        hero.kills++;
        dropAt(f.x, f.y, 'gold', 'gold', 3 + ((Math.random() * 4) | 0));
        for (let i = 0; i < 14; i++) parts.push({ x: f.x, y: f.y - 10, vx: (Math.random() - 0.5) * 150, vy: (Math.random() - 0.7) * 150, t: 0.6, max: 0.6, col: i % 2 ? '#9aa0aa' : '#d0d4dc', size: 2 });
        SFX.pop(); tryRaise('knight', f.x, f.y);
      } else onBossDefeated(f);
    }
  }
  function onBossDefeated(f) {
    const job = hero.flags.jobPick || 'sword';
    hero.flags.job = job; hero.flags.q = 5;
    applyJob(); hero.hp = hero.maxHp; hero.st = hero.maxSt; hero.tired = false;
    dun.phase = 'reward'; dun.t = 60;
    waves = []; foes.forEach((o) => { o.dead = true; });
    celeb = { t: 4.5, x: f.x, y: f.y };
    for (let i = 0; i < 90; i++) { const a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 220; parts.push({ x: f.x, y: f.y - 16, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 1.2, max: 1.2, col: ['#ffd66b', '#ffffff', '#ff8a5a', '#c9a0ff'][i % 4], size: 2.5 }); }
    for (let i = 0; i < 4; i++) rings.push({ x: f.x, y: f.y - 12, r: 4, max: 60 + i * 35, t: 0.7 + i * 0.25, col: '255,214,107' });
    SFX.fanfare();
    banner(`전직 완료! ${JOBS[job].emoji} ${JOBS[job].name}`, 3200);
    setTimeout(() => {
      const gift = JOB_WEAPONS[job][0];
      addItem(gift); hero.equip = gift; hudT = 0;
      showDialog(['붉은 기사단장: 크윽… 훌륭한 솜씨다.', `약속대로 보상을 주지. 이제부터 너는 ${JOBS[job].name}이다!`, JOBS[job].perk, `🎁 보상으로 ${ITEMS[gift].name}을(를) 받아 바로 장착했다!`], () => {
        if (job === 'necro') {
          openChoice('기사단장을 동료로 삼을까요?', '네크로맨서는 쓰러뜨린 적의 영혼을 동료로 삼을 수 있어요.', [
            { emoji: '💀', title: '동료로 삼기', desc: '기사단장의 영혼이 따라다니며 함께 싸워요', btn: '동료로 삼기', act: () => { hero.flags.ally = 1; makeAlly(); toast('붉은 기사단장이 동료가 되었다!'); saveGame(true); } },
            { emoji: '🕊️', title: '편히 보내 주기', desc: '기사단장을 편히 쉬게 해요', btn: '보내 주기', act: () => { toast('기사단장의 영혼이 편히 잠들었다.'); } },
          ]);
        }
        saveGame(true);
      });
    }, 1800);
  }
  function updateDungeon(dt) {
    if (!dun) return;
    if (dun.phase === 'waves') {
      dun.t -= dt; dun.spawn -= dt;
      const alive = foes.filter((f) => !f.dead).length;
      if (dun.spawn <= 0 && alive < 6) { spawnKnight(); dun.spawn = Math.max(1.1, 2.4 - (120 - dun.t) / 80); }
      if (dun.t <= 0) { dun.phase = 'clear'; toast('남은 기사를 모두 물리쳐라!'); }
    } else if (dun.phase === 'clear') {
      if (!foes.some((f) => !f.dead)) {
        dun.phase = 'open'; foes = [];
        for (const [x, y] of GATE_TILES) setLive(dungeon, x, y, T.DFLOOR);
        renderMinimap(dungeon); SFX.gate(); banner('거대한 문이 열렸다!', 1600);
      }
    } else if (dun.phase === 'open') {
      if (hero.y < 12 * TILE) {
        dun.phase = 'boss';
        for (const [x, y] of GATE_TILES) setLive(dungeon, x, y, T.GATE);
        renderMinimap(dungeon);
        const b = { foe: true, type: 'boss', x: 13 * TILE, y: 5 * TILE, hp: 650, maxHp: 650, r: 10, hh: 18, cool: 1, wind: 0, slashT: 0, flash: 0, kbx: 0, kby: 0, mode: 'chase', mt: 2.5, spawnT: 1.2 };
        foes.push(b); dun.boss = b; SFX.bossIn(); banner('붉은 기사단장', 1600);
        showDialog(['붉은 갑옷의 기사단장: 여기까지 오다니… 제법이군.', '하지만 나를 넘어서지 못하면 전직은 없다!']);
      }
    } else if (dun.phase === 'reward') {
      dun.t -= dt;
      if (dun.t <= 0 && !fadeTo && !dialog.open && state === 'play') {
        dun = null; foes = []; waves = [];
        goScene('forest', CABIN_FRONT.x, CABIN_FRONT.y + 4, 1);
        setTimeout(() => toast('오두막으로 돌아왔다. 이장님께 가 보자!'), 600);
        return;
      }
    }
    if (!dialog.open) updateFoes(dt);
  }
  function updateFoes(dt) {
    for (const f of foes) {
      if (f.dead) continue;
      if (f.flash > 0) f.flash -= dt;
      if (f.spawnT > 0) { f.spawnT -= dt; continue; }
      if (f.kbx || f.kby) {
        moveBox(f, f.kbx * dt, f.kby * dt, 5, 5);
        f.kbx *= Math.pow(0.003, dt); f.kby *= Math.pow(0.003, dt);
        if (Math.abs(f.kbx) < 3) f.kbx = 0; if (Math.abs(f.kby) < 3) f.kby = 0;
      }
      const dx = hero.x - f.x, dy = hero.y - f.y, d = Math.hypot(dx, dy) || 1;
      if (f.slashT > 0) f.slashT -= dt;
      if (f.type === 'knight') {
        f.cool -= dt;
        if (f.wind > 0) {
          f.wind -= dt;
          if (f.wind <= 0) { f.slashT = 0.22; f.slashA = Math.atan2(dy, dx); SFX.swing(); if (d < 24) hurtHero(10, f.x, f.y); f.cool = 1.1; }
        } else {
          if (d > 15) moveBox(f, dx / d * 42 * dt, dy / d * 42 * dt, 5, 5);
          if (d < 20 && f.cool <= 0) f.wind = 0.45;
        }
      } else {
        const fast = f.hp < f.maxHp / 2 ? 1.3 : 1;
        f.mt -= dt * fast;
        if (f.mode === 'chase') {
          f.cool -= dt;
          if (f.wind > 0) {
            f.wind -= dt;
            if (f.wind <= 0) { f.slashT = 0.25; f.slashA = Math.atan2(dy, dx); SFX.swing(); if (d < 34) hurtHero(18, f.x, f.y); f.cool = 0.9; }
          } else {
            if (d > 20) moveBox(f, dx / d * 52 * fast * dt, dy / d * 52 * fast * dt, 6, 6);
            if (d < 30 && f.cool <= 0) f.wind = 0.5 / fast;
          }
          if (f.mt <= 0 && f.wind <= 0) { f.mode = Math.random() < 0.5 ? 'dashPrep' : 'wavePrep'; f.mt = f.mode === 'dashPrep' ? 0.8 : 0.7; f.dashA = Math.atan2(dy, dx); }
        } else if (f.mode === 'dashPrep') {
          if (f.mt <= 0) { f.mode = 'dash'; f.mt = 0.45; SFX.dash(); }
        } else if (f.mode === 'dash') {
          const sp = 270 * fast, ox = f.x, oy = f.y;
          moveBox(f, Math.cos(f.dashA) * sp * dt, Math.sin(f.dashA) * sp * dt, 6, 6);
          if (Math.random() < 0.8) parts.push({ x: f.x, y: f.y - 14, vx: 0, vy: 0, t: 0.3, max: 0.3, col: '#ff5a4a', size: 3 });
          if (d < 22 && hero.z < 4) hurtHero(22, f.x, f.y);
          if (f.mt <= 0 || (ox === f.x && oy === f.y)) { f.mode = 'chase'; f.mt = 2.2 + Math.random(); }
        } else if (f.mode === 'wavePrep') {
          if (f.mt <= 0) {
            waves.push({ x: f.x, y: f.y, r: 6, sp: 130, max: 160, hit: false, delay: 0 });
            if (fast > 1) waves.push({ x: f.x, y: f.y, r: 6, sp: 130, max: 160, hit: false, delay: 0.5 });
            SFX.slam();
            for (let i = 0; i < 20; i++) { const a = Math.random() * Math.PI * 2; parts.push({ x: f.x, y: f.y, vx: Math.cos(a) * 140, vy: Math.sin(a) * 70, t: 0.4, max: 0.4, col: '#ffb06a', size: 2 }); }
            f.mode = 'chase'; f.mt = 2.4;
          }
        }
      }
    }
  }
  function updateWaves(dt) {
    if (dialog.open) return;
    for (const w of waves) {
      if (w.delay > 0) { w.delay -= dt; continue; }
      w.r += w.sp * dt;
      if (!w.hit && hero.z < 4 && Math.abs(Math.hypot(hero.x - w.x, hero.y - w.y) - w.r) < 7) { w.hit = true; hurtHero(14, w.x, w.y); }
    }
    waves = waves.filter((w) => w.r < w.max);
  }

  // ---------- 이동기 (시작 마을 ↔ 카카리코 마을) ----------
  function travelWarp() {
    const toK = cur === world;
    showDialog(['이동기가 푸른빛으로 빛나기 시작한다…', toK ? '카카리코 마을로 이동한다!' : '시작 마을로 이동한다!'], () => {
      SFX.portal();
      const w = toK ? WARP : K_WARP;
      for (let i = 0; i < 30; i++) parts.push({ x: w.x, y: w.y - 4, vx: (Math.random() - 0.5) * 80, vy: -Math.random() * 140, t: 0.7, max: 0.7, col: '#9fe8ff', size: 2 });
      if (toK) goScene('kakariko', K_ARRIVE.x, K_ARRIVE.y, 1); else goScene('world', START.x, START.y, 1);
      setTimeout(() => {
        if (toK && !hero.flags.kArrived) {
          hero.flags.kArrived = 1;
          showDialog(['카카리코 마을에 도착했다!', '산으로 둘러싸인 아주 커다란 마을이다.', '마을 맨 위 가운데의 가장 큰 저택에 임파 족장님이 계시다고 했다.'], () => saveGame(true));
        } else saveGame(true);
      }, 900);
    });
  }
  function talkImpa() {
    const F = hero.flags, q = F.q || 0;
    if (q < 6) return showDialog(['임파: 어서 오렴. 먼 곳에서 왔구나.']);
    if (q === 6) {
      return showDialog([
        '임파: 오오… 시작 마을의 이동기가 다시 빛나는 것을 보았단다. 네가 고친 게로구나.',
        `나는 카카리코 마을의 족장 임파란다. 잘 왔구나, ${player.name}.`,
        '옛날 옛적, 드래곤을 봉인할 때 꼭 필요했던 고대병기가 네 개 있었단다.',
        '그 고대병기의 정체는 바로 신수… 각 지역을 지키던, 거대한 동물 모양의 기계들이지.',
        '신수는 헤브라 지역(설원), 고론 지역(화산), 겔드 지역(사막), 라넬 지역(비가 많이 오고 강이 많은 곳)에 하나씩 있단다.',
        '그런데 지금은 드래곤에게 힘을 빼앗겨 버린 상태란다.',
        '신수들을 다시 원래대로 되돌린다면, 드래곤 토벌에 큰 도움이 될 게다.',
        '쉽지 않은 길이니, 떠나기 전에 단단히 준비를 하는 것이 좋을 게야.',
        '그런데 하필이면… 각 지역의 마을로 이어지는 이동기들이 모두 망가져 버렸단다.',
        '그러니 각 마을까지는 네 힘으로 가야 해.',
        '마을 동쪽에 작은 출구가 있단다. 그리로 나가면 커다란 네 갈래 길이 나올 게야.',
        '갈림길에 표지판이 있을 테니, 원하는 곳을 골라 떠나거라.',
      ], () => { F.q = 7; toast('📜 새 미션: 마을 동쪽 출구로 나가 네 갈래 길로'); saveGame(true); });
    }
    showDialog(['임파: 마을 동쪽 출구로 나가면 네 갈래 길이란다.', '대장간과 재료 가게, 잡화점에서 준비를 단단히 하고 가거라.']);
  }
  // 네 갈래 길의 끝: 아직 준비 중인 지역
  function crossEdges() {
    const F = hero.flags;
    if (!F.crossSeen) {
      F.crossSeen = 1;
      if ((F.q || 0) === 7) { F.q = 8; setTimeout(() => toast('📜 표지판을 보고 어디로 갈지 정하자'), 1400); }
      saveGame(true);
    }
    let reg = null;
    if (hero.y < 20) { reg = 'hebra'; hero.y += 16; }
    else if (hero.x > 43 * TILE - 12) { reg = 'goron'; hero.x -= 16; }
    else if (hero.y > 33 * TILE - 2) { reg = 'gerudo'; hero.y -= 16; }
    else if (hero.x < 10) {
      if (hero.y > 23 * TILE) { goScene('kakariko', K_BACK.x, K_BACK.y, 1); return; }
      reg = 'ranel'; hero.x += 16;
    }
    if (reg) {
      const R = REGIONS[reg];
      showDialog([`${R.emoji} ${R.name} — ${R.land}`, `이 길 끝 어딘가에 ${R.name}의 신수가 잠들어 있다고 한다.`, '……하지만 이 길 너머는 아직 준비 중이에요. (다음 업데이트에서 이어져요!)']);
    }
  }

  // ---------- 네크로맨서의 몬스터 동료 ----------
  const MINION = {
    green: { name: '슬라임', dmg: 9, art: 'ghost_green', sc: 0.85 },
    blue: { name: '파란 슬라임', dmg: 12, art: 'ghost_blue', sc: 0.85 },
    knight: { name: '중세 기사', dmg: 15, art: 'ghost_knight', sc: 0.8 },
  };
  function syncMinions() {
    minions = (hero.flags.minions || []).filter((k) => MINION[k]).map((k, i) => ({ kind: k, x: hero.x - 10 - i * 8, y: hero.y + 8, cool: 0.5 + i * 0.3, slashT: 0, slashA: 0, hop: Math.random() * 6 }));
  }
  function tryRaise(kind, x, y) {
    if (hero.flags.job !== 'necro' || !MINION[kind]) return;
    const list = hero.flags.minions || (hero.flags.minions = []);
    if (list.length >= 3 || Math.random() > 0.3) return;
    list.push(kind);
    minions.push({ kind, x, y, cool: 1, slashT: 0, slashA: 0, hop: 0 });
    for (let i = 0; i < 18; i++) parts.push({ x: x + (Math.random() - 0.5) * 10, y: y - 6, vx: (Math.random() - 0.5) * 40, vy: -40 - Math.random() * 60, t: 0.9, max: 0.9, col: i % 2 ? '#c08aff' : '#e6d0ff', size: 1.5 });
    SFX.soul(); toast(`💀 ${MINION[kind].name}의 영혼이 동료가 되었다! (동료 ${list.length}/3)`);
  }
  function updateMinions(dt) {
    if (cur.house || !minions.length) return;
    const n = minions.length;
    minions.forEach((m, i) => {
      m.hop += dt;
      const ang = Math.atan2(hero.fy, hero.fx) + Math.PI + (i - (n - 1) / 2) * 0.9;
      const tx = hero.x + Math.cos(ang) * 22, ty = hero.y + Math.sin(ang) * 15 + 2;
      const d = Math.hypot(tx - m.x, ty - m.y);
      if (d > 200) { m.x = tx; m.y = ty; } else if (d > 3) { const sp = Math.min(105, d * 3); m.x += (tx - m.x) / d * sp * dt; m.y += (ty - m.y) / d * sp * dt; }
      m.cool -= dt; if (m.slashT > 0) m.slashT -= dt;
      if (m.cool <= 0) {
        let best = null, bd = 40;
        for (const s of targets()) { const dd = Math.hypot(s.x - m.x, s.y - m.y) - tR(s); if (dd < bd) { bd = dd; best = s; } }
        if (best) { m.slashT = 0.22; m.slashA = Math.atan2(best.y - m.y, best.x - m.x); hurtAny(best, MINION[m.kind].dmg, m.x, m.y); m.cool = 1.2; }
      }
    });
  }

  // ---------- 궁수·마법사의 원거리 기본 공격 ----------
  function spawnBolt() {
    const arch = hero.flags.job === 'archer', ang = Math.atan2(hero.fy, hero.fx), sp = arch ? 280 : 220;
    shots.push({ kind: arch ? 'arrow' : 'bolt', x: hero.x + hero.fx * 8, y: hero.y - 9 + hero.fy * 8, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, ang,
      t: arch ? 0.5 : 0.55, dmg: curAtk(), size: 0.7, hit: new Set(), aoe: 0, col: arch ? '#ffe9a0' : '#9fd0ff' });
    if (arch) SFX.arrow(); else SFX.zap();
  }

  function questText() {
    const F = hero.flags, q = F.q || 0;
    if (q === 0) return '광장의 이장님과 이야기하기';
    if (q === 1) { const n = Math.min(5, hero.kills - (F.killBase || 0)); return n >= 5 ? '이장님께 돌아가기' : `동쪽 들판의 슬라임 물리치기 ${n}/5`; }
    if (q === 2) return hasItem('crystal') ? '크리스탈을 이장님께 가져가기' : '밤에 들판 동쪽의 거대 슬라임 무찌르기';
    if (q === 3) return hero.equip === 'woodaxe' || cur === forest ? '남쪽 숲의 나무를 베고 오두막의 전직사 만나기' : '나무꾼의 도끼를 장착하고 남쪽 숲으로';
    if (q === 4) return cur === dungeon ? '기사단의 시험 통과하기' : '전직사 옆의 포탈로 들어가기';
    if (q === 5) return '시작 마을의 이장님께 돌아가기';
    if (q === 6) return (cur === kakariko || (cur.house && cur.house.scene === 'kakariko')) ? '마을 맨 위 가장 큰 저택의 임파 족장 만나기' : '광장의 이동기를 타고 카카리코 마을로';
    if (q === 7) return '카카리코 마을 동쪽 출구로 나가 네 갈래 길로';
    return '네 갈래 길의 표지판을 보고 갈 곳 정하기 (다음 이야기 준비 중)';
  }
  function dunText() {
    const mmss = (s) => { const c = Math.max(0, Math.ceil(s)); return `${Math.floor(c / 60)}:${String(c % 60).padStart(2, '0')}`; };
    if (dun.phase === 'waves') return `⏱ 기사 무리를 상대하라 ${mmss(dun.t)}`;
    if (dun.phase === 'clear') return `남은 기사 ${foes.filter((f) => !f.dead).length}명`;
    if (dun.phase === 'open') return '↑ 거대한 문으로 들어가라';
    if (dun.phase === 'boss') return '⚔️ 붉은 기사단장과의 결투';
    return `🏠 오두막으로 돌아가기까지 ${Math.ceil(dun.t)}초`;
  }
  function banner(txt, ms) {
    const b = $('#banner'); b.textContent = txt; b.classList.add('show');
    clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.remove('show'), ms || 1600);
  }

  // ================================================================
  // 9. 업데이트
  // ================================================================
  function update(dt) {
    const prevTod = tod;
    tod = (tod + dt) % CYCLE;
    if (tod < prevTod) { hero.flags.day = (hero.flags.day || 0) + 1; toast('🌅 새로운 날이 밝았다! 잡화점 상품이 바뀌었어요'); }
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
    let spd = 74 * (hero.flags.job === 'archer' ? 1.12 : 1);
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
      if (cur.houses) {
        for (const h of cur.houses) {
          if (h.deco) continue;
          if (Math.abs(hero.x - h.front.x) < 7 && hero.y < h.front.y - 2 && hero.y > h.front.y - 14 && hero.moving && hero.fy < -0.6) { enterHouse(h); break; }
        }
      } else if (cur.house) { if (hero.y > (RH - 1) * TILE + 3) leaveHouse(); }
      if (cur === world && hero.y > 47 * TILE + 6) goScene('forest', FOREST_IN.x, FOREST_IN.y, 1);
      else if (cur === forest && hero.y < 14) goScene('world', 16 * TILE + 8, 45 * TILE + 8, -1);
      else if (cur === forest && hero.flags.q === 4 && Math.hypot(hero.x - PORTAL.x, hero.y - PORTAL.y) < 9) enterDungeon();
      else if (cur === kakariko && hero.x > 63 * TILE - 6) {
        if ((hero.flags.q || 0) < 7) { hero.x -= 20; showDialog(['경비병: 잠깐! 이 너머는 위험한 길이오.', '먼저 마을 맨 위 저택의 임파 족장님을 뵙고 오시오.']); }
        else goScene('cross', CROSS_IN.x, CROSS_IN.y, 1);
      } else if (cur === cross) crossEdges();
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
    const wpn = weapon(), sk = skillDef();
    hero.atkCd -= dt; if (hero.atkT > 0) hero.atkT -= dt;
    if (input.atkEdge && !dialog.open && !fadeTo && hero.atkCd <= 0 && !hero.charging) {
      hero.atkDur = Math.min(0.28, wpn.cd * 0.75);
      hero.atkT = hero.atkDur; hero.atkCd = wpn.cd;
      if (isRanged()) { hero.hitSet = null; spawnBolt(); } else { hero.hitSet = new Set(); SFX.swing(); tryChop(); }
    }
    if (hero.atkT > 0 && hero.hitSet) {
      const cx = hero.x, cy = hero.y - 9, reach = 15 + wpn.len;
      for (const s of targets()) {
        if (hero.hitSet.has(s)) continue;
        const dx = s.x - cx, dy = (s.y - tH(s)) - cy, dd = Math.hypot(dx, dy) || 1;
        if (dd - tR(s) < reach && (dx * hero.fx + dy * hero.fy) / dd > 0.15) { hero.hitSet.add(s); hurtAny(s, curAtk(), hero.x, hero.y); }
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
      if (hero.charge < 1) { hero.st -= sk.drain * dt; hero.stIdle = 0; hero.charge = Math.min(1, hero.charge + dt / sk.charge); }
      if (hero.charge >= 1 && !hero.chargedSfx) { hero.chargedSfx = true; SFX.charged(); }
      let release = !skillHeld;
      if (hero.st <= 0) { hero.st = 0; hero.tired = true; release = true; SFX.tired(); toast('지쳤어요! 스태미나가 다 찰 때까지 느려져요'); }
      if (Math.random() < 0.5) {
        const a = Math.random() * Math.PI * 2, r0 = 16;
        parts.push({ x: hero.x + Math.cos(a) * r0, y: hero.y - 9 + Math.sin(a) * r0, vx: -Math.cos(a) * 40, vy: -Math.sin(a) * 40, t: 0.35, max: 0.35, col: hero.charge >= 1 ? '#fff2a8' : '#b9f0ff', size: 1.5 });
      }
      if (release) {
        if (hero.charge >= 0.35) spawnShot(sk, { atk: wAtk(hero.equip) });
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

    // ----- 스킬 날아가기 -----
    for (const sh of shots) {
      if (sh.kind === 'soul') {   // 가까운 적 쪽으로 살짝 휘어짐
        let best = null, bd = 90;
        for (const s of targets()) { if (sh.hit.has(s)) continue; const d = Math.hypot(s.x - sh.x, s.y - tH(s) - sh.y); if (d < bd) { bd = d; best = s; } }
        if (best) {
          const want = Math.atan2(best.y - tH(best) - sh.y, best.x - sh.x);
          let da = want - sh.ang; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
          sh.ang += Math.max(-4 * dt, Math.min(4 * dt, da));
          const sp = Math.hypot(sh.vx, sh.vy); sh.vx = Math.cos(sh.ang) * sp; sh.vy = Math.sin(sh.ang) * sp;
        }
      }
      sh.t -= dt; sh.x += sh.vx * dt; sh.y += sh.vy * dt;
      const tt = getT(Math.floor(sh.x / TILE), Math.floor((sh.y + 6) / TILE));
      if (SOLID.has(tt) && tt !== T.WATER) { if (sh.kind === 'fire') explode(sh); else sh.t = Math.min(sh.t, 0.05); }
      for (const s of targets()) {
        if (sh.boom || sh.hit.has(s)) continue;
        if (Math.hypot(s.x - sh.x, (s.y - tH(s)) - sh.y) < 9 * sh.size + tR(s)) {
          if (sh.kind === 'fire') { explode(sh); break; }
          sh.hit.add(s); hurtAny(s, sh.dmg, sh.x - sh.vx, sh.y - sh.vy);
          if (sh.kind === 'soul') hero.hp = Math.min(hero.maxHp, hero.hp + 3);
          if (sh.kind === 'arrow' || sh.kind === 'bolt') { sh.t = 0; break; }
        }
      }
      if (sh.kind === 'fire' && sh.t <= 0 && !sh.boom) explode(sh);
      if (Math.random() < 0.7) parts.push({ x: sh.x, y: sh.y, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, t: 0.25, max: 0.25, col: sh.col || '#c8f4ff', size: 1.5 });
    }
    shots = shots.filter((s) => s.t > 0);

    // ----- 슬라임 -----
    const want = isNight() ? 13 : 8;
    if (slimes.length < want && Math.random() < dt * 0.8) spawnSlime();
    // 거대 슬라임: 미션 중 밤에만 들판 동쪽에 나타남
    if (isNight() && hero.flags.q === 2 && !hasItem('crystal') && !slimes.some((s) => s.kind === 'giant') && !drops.some((d) => d.id === 'crystal')) {
      const k = KINDS.giant;
      slimes.push({ x: 52 * TILE + 8, y: 22 * TILE + 12, z: 0, kind: 'giant', hp: k.hp, maxHp: k.hp, r: 18, hh: 14, timer: 1, hopT: 0, hopDur: 0.4, vx: 0, vy: 0, flash: 0, kbx: 0, kby: 0, bob: 0 });
      if (!giantNoticed) { giantNoticed = true; toast('🌙 밤이 되자 들판 동쪽에 거대 슬라임이 나타났다!'); }
    }
    if (!isNight()) giantNoticed = false;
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
      if (!s.dead && invuln <= 0 && hero.z < 4 && Math.hypot(s.x - hero.x, s.y - hero.y) < (s.kind === 'giant' ? 22 : 10)) {
        hurtHero(k.dmg, s.x, s.y);
        if (state !== 'play') return;
      }
    }
    slimes = slimes.filter((s) => !s.dead);
    if (!isNight()) for (const s of slimes) if ((s.kind === 'blue' || s.kind === 'giant') && Math.random() < dt * 0.05 && (cur !== world || Math.hypot(s.x - hero.x, s.y - hero.y) > 160)) s.dead = true;

    // ----- 던전·동료·효과 -----
    if (cur === dungeon) { updateDungeon(dt); if (state !== 'play') return; }
    updateWaves(dt); if (state !== 'play') return;
    updateAlly(dt); updateMinions(dt);
    if (celeb) {
      celeb.t -= dt;
      if (Math.random() < 0.6) parts.push({ x: hero.x + (Math.random() - 0.5) * 40, y: hero.y - 10 + (Math.random() - 0.5) * 30, vx: 0, vy: -30, t: 0.7, max: 0.7, col: '#ffd66b', size: 1.5 });
      if (celeb.t <= 0) celeb = null;
    }
    for (const g of rings) { g.t -= dt; g.r += (g.max - g.r) * Math.min(1, dt * 6); }
    rings = rings.filter((g) => g.t > 0);
    if (cur === forest && hero.flags.q === 4 && Math.random() < dt * 8) parts.push({ x: PORTAL.x + (Math.random() - 0.5) * 16, y: PORTAL.y - 4, vx: 0, vy: -25, t: 0.8, max: 0.8, col: Math.random() < 0.5 ? '#9fd8ff' : '#c9a0ff', size: 1 });
    if (chopHintT > 0) chopHintT -= dt;

    // ----- 떨어진 물건 줍기 -----
    for (const d of drops) {
      d.t += dt;
      if (d.z > 0) { d.z += d.vz * dt; d.vz -= 320 * dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.z <= 0) { d.z = 0; d.vz = 0; } }
      if (d.t > 90) d.got = true;
      if (d.scene !== cur.id || d.t < 0.45) continue;
      const dist = Math.hypot(hero.x - d.x, hero.y - d.y);
      if (dist < 34) { d.x += (hero.x - d.x) * Math.min(1, dt * 7); d.y += (hero.y - d.y) * Math.min(1, dt * 7); }
      if (dist < 9) {
        d.got = true;
        if (d.kind === 'gold') { hero.gold += d.n; SFX.coin(); texts.push({ x: hero.x, y: hero.y - 26, txt: `+${d.n}G`, t: 0.8, col: '#ffd66b' }); }
        else {
          addItem(d.id, d.n); SFX.pick();
          const it = ITEMS[d.id];
          if (d.id === 'crystal') toast('💎 크리스탈을 얻었다! 이장님께 가져가자');
          else if (it.cat === 'weapon') toast(`⚔️ ${it.name}을(를) 주웠어요! 가방의 무기 칸에서 장착하세요`);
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
    if (cur === kakariko && Math.random() < dt * 3) parts.push({ x: K_WARP.x + (Math.random() - 0.5) * 18, y: K_WARP.y + (Math.random() - 0.5) * 10, vx: 0, vy: -18, t: 0.8, max: 0.8, col: '#9fe8ff', size: 1 });
    if (cur === world && Math.random() < dt * 3) parts.push({ x: WARP.x + (Math.random() - 0.5) * 18, y: WARP.y + (Math.random() - 0.5) * 10, vx: 0, vy: -18, t: 0.8, max: 0.8, col: '#c9a0ff', size: 1 });

    if (!busy && OUTDOOR(cur)) checkTriggers();

    input.atkEdge = false; input.jumpEdge = false;
    updateHud(ph);
  }

  const OUTDOOR = (S) => S === world || S === forest || S === kakariko || S === cross;
  const near = { sign: null, warp: false };
  function checkTriggers() {
    let ns = null;
    for (const s of cur.signs) { const sx = s.tx * TILE + 8, sy = s.ty * TILE + 14; if (Math.hypot(hero.x - sx, hero.y - sy) < 18) ns = s; }
    if (ns && near.sign !== ns) showDialog(typeof ns.lines === 'function' ? ns.lines() : ns.lines);
    near.sign = ns;
    if (cur !== world) return;
    const nw = Math.hypot(hero.x - WARP.x, hero.y - WARP.y) < 16;
    if (nw && !near.warp) {
      if (!hero.flags.warp) showDialog(['고장 난 순간이동 장치다.', '돌판이 깨져 있고, 보랏빛이 약하게 깜빡인다…', '(이장님께 이야기를 들어 보자)']);
      else if ((hero.flags.q || 0) < 6) showDialog(['이동기가 고쳐져서 푸르게 빛나고 있다.', '어디로 가야 할지는 이장님께 여쭤보자.']);
    }
    near.warp = nw;
  }

  // ================================================================
  // 10. 그리기
  // ================================================================
  function drawShadow(x, y, w, a) {
    ctx.fillStyle = `rgba(0,0,0,${a})`;
    ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.4, 0, 0, Math.PI * 2); ctx.fill();
  }
  function drawWarp(time, x, y, fixed) {
    if (ART.warp_fixed) {
      if (fixed) {
        drawArt(ctx, ART.warp_fixed, x, y + 11);
        const p = 0.25 + 0.2 * Math.sin(time * 3);
        ctx.fillStyle = `rgba(140,235,255,${p})`; ctx.beginPath(); ctx.ellipse(x, y, 12, 6.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(150,230,255,${0.12 + 0.08 * Math.sin(time * 5)})`; ctx.fillRect(x - 8, y - 32, 16, 32);
      } else {
        drawArt(ctx, ART.warp_broken, x, y + 11);
        const fl = 0.25 * Math.max(0, Math.sin(time * 7) * Math.sin(time * 2.3));
        ctx.fillStyle = `rgba(190,140,255,${fl})`; ctx.beginPath(); ctx.ellipse(x, y, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
      }
      return;
    }
    if (fixed) {   // 고쳐진 이동기
      ctx.fillStyle = '#4a4656'; ctx.beginPath(); ctx.ellipse(x, y, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a86a0'; ctx.beginPath(); ctx.ellipse(x, y - 1, 13, 7.5, 0, 0, Math.PI * 2); ctx.fill();
      const p = 0.6 + 0.3 * Math.sin(time * 3);
      ctx.fillStyle = `rgba(120,220,255,${p})`; ctx.beginPath(); ctx.ellipse(x, y - 1, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(200,250,255,${p})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(x, y - 1, 11, 6.3, 0, time * 2, time * 2 + Math.PI * 1.4); ctx.stroke();
      ctx.fillStyle = `rgba(150,230,255,${0.15 + 0.1 * Math.sin(time * 5)})`; ctx.fillRect(x - 7, y - 30, 14, 29);
      return;
    }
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
    const bob = hero.moving && f ? -0.5 : 0;
    let sx, sy;
    const d4 = hero.dir === 'side' ? (hero.flip ? 'left' : 'right') : hero.dir;
    let art = null;
    if (ART.hero_walk_down_0) {
      if (hero.atkT > 0 && useSwordArt()) { const p = 1 - hero.atkT / hero.atkDur; art = ART[`hero_atk_${d4}_${p < 0.3 ? 0 : p < 0.7 ? 1 : 2}`]; }
      else art = ART[`hero_walk_${d4}_${f}`];
    }
    if (art) {
      drawArt(ctx, art, x, y + 1 - hero.z + bob);
      sx = Math.round(x - 9); sy = Math.round(y + 1 - hero.z - art.ay / 2);
    } else {
      const spr = heroSpr[hero.dir][f];
      sx = Math.round(x - 9); sy = Math.round(y - 23 - hero.z + bob);
      if (hero.dir === 'side' && hero.flip) { ctx.save(); ctx.translate(sx + 18, sy); ctx.scale(-1, 1); ctx.drawImage(spr, 0, 0); ctx.restore(); }
      else ctx.drawImage(spr, sx, sy);
    }
    if (hero.tired) {
      ctx.fillStyle = '#9fd8ff';
      const t = (time * 2) % 1;
      ctx.fillRect(Math.round(x + 8), Math.round(sy + 2 + t * 6), 1, 2);
      ctx.fillRect(Math.round(x - 9), Math.round(sy + 4 + ((t + 0.5) % 1) * 6), 1, 2);
    }
    if (hero.charging) {
      // 날아갈 방향과 거리를 점선 화살표로 보여 줌
      const sk = skillDef(), range = sk.speed * sk.life;
      const ox = x + hero.fx * 10, oy = y - 9 - hero.z + hero.fy * 10, ex = ox + hero.fx * range, ey = oy + hero.fy * range;
      const a = Math.atan2(hero.fy, hero.fx);
      ctx.save();
      ctx.setLineDash([3, 3]); ctx.lineDashOffset = -time * 24;
      ctx.strokeStyle = `rgba(255,255,255,${0.35 + 0.45 * hero.charge})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = sk.col;
      ctx.beginPath(); ctx.moveTo(ex + Math.cos(a) * 6, ey + Math.sin(a) * 6); ctx.lineTo(ex + Math.cos(a + 2.5) * 5, ey + Math.sin(a + 2.5) * 5); ctx.lineTo(ex + Math.cos(a - 2.5) * 5, ey + Math.sin(a - 2.5) * 5); ctx.closePath(); ctx.fill();
      if (sk.aoe) { ctx.strokeStyle = 'rgba(255,150,60,.65)'; ctx.beginPath(); ctx.arc(ex, ey, sk.aoe, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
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
    const cx = hero.x, cy = hero.y - 9 - hero.z;
    const ic = iconSpr[hero.equip];
    if (isRanged()) return;   // 원거리는 날아가는 화살·마법탄만 보임
    const a0 = base - 1.3, a = a0 + 2.6 * Math.min(1, p * 1.2);
    ctx.strokeStyle = `rgba(255,255,255,${0.75 * (1 - p)})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, 5 + w.len, a0, a); ctx.stroke();
    if (ART.hero_atk_down_0 && useSwordArt()) return;   // 그림 속 칼을 씀
    if (!w.axe && w.type && w.type !== 'sword' && ic) {   // 낫·활·지팡이는 아이콘 그림을 휘두름
      const k = (w.len + 2) / Math.max(ic.width, ic.height);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.translate(6 + w.len * 0.45, 0); ctx.rotate(Math.PI / 4);
      ctx.drawImage(ic, -ic.width * k / 2, -ic.height * k / 2, ic.width * k, ic.height * k); ctx.restore();
      return;
    }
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
    const sc = KINDS[s.kind].scale || 1;
    drawShadow(s.x, s.y, (6 - s.z / 3) * sc, 0.28);
    const set = slimeSpr[s.kind];
    let spr = set.n;
    if (s.hopT > 0) spr = s.z > 2 ? set.tall : set.n; else if (Math.sin(s.bob * 5) > 0.6) spr = set.wide;
    const idx = spr === set.wide ? 1 : spr === set.tall ? 2 : 0;
    const art = ART[s.kind === 'giant' ? `slimeG_giant_${idx}` : `slime_${s.kind}_${idx}`];
    if (art) {
      drawArt(ctx, art, s.x, s.y + 1 - s.z * sc);
      if (s.flash > 0) { ctx.globalAlpha = 0.75; drawArtWhite(ctx, art, s.x, s.y + 1 - s.z * sc); ctx.globalAlpha = 1; }
      if (s.kind === 'giant') return;
      const top = Math.round(s.y + 1 - s.z - art.ay / 2);
      if (s.hp < s.maxHp) {
        ctx.fillStyle = '#1b1b1b'; ctx.fillRect(Math.round(s.x - 7), top - 4, 14, 2);
        ctx.fillStyle = '#ff6a5a'; ctx.fillRect(Math.round(s.x - 7), top - 4, Math.max(0, 14 * s.hp / s.maxHp), 2);
      }
      return;
    }
    const w = spr.width * sc, h = spr.height * sc;
    const sx = Math.round(s.x - w / 2), sy = Math.round(s.y - h + sc - s.z * sc);
    ctx.drawImage(spr, sx, sy, w, h);
    if (s.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(sx + 2 * sc, sy + 2 * sc, w - 4 * sc, h - 4 * sc); }
    if (s.kind === 'giant') {
      const c = iconSpr.crystal; ctx.drawImage(c, Math.round(s.x - c.width / 2), sy - 6);
      return;
    }
    if (s.hp < s.maxHp) {
      ctx.fillStyle = '#1b1b1b'; ctx.fillRect(Math.round(s.x - 7), sy - 4, 14, 2);
      ctx.fillStyle = '#ff6a5a'; ctx.fillRect(Math.round(s.x - 7), sy - 4, Math.max(0, 14 * s.hp / s.maxHp), 2);
    }
  }

  function drawNpc(a, time) {
    drawShadow(a.x, a.y, 6, 0.3);
    const art = ART[`npc_${a.npc.spr}_${Math.floor(time * 1.5 + a.x * 0.1) % 2}`];
    if (art) { drawArt(ctx, art, a.x, a.y + 1); return; }
    const bob = Math.sin(time * 2 + a.x) > 0.7 ? -0.5 : 0;
    ctx.drawImage(npcSpr[a.npc.spr] || npcSpr.chief, Math.round(a.x - 9), Math.round(a.y - 23 + bob));
  }

  function drawPortal(time) {
    const x = PORTAL.x, y = PORTAL.y;
    if (ART.portal) {
      const a = ART.portal, k = 1 + 0.05 * Math.sin(time * 4);
      ctx.save(); ctx.translate(x, y - 18); ctx.rotate(-time * 1.6); ctx.scale(k * 0.62, k * 0.62);
      ctx.drawImage(a.c, -a.w / 2, -a.h / 2, a.w, a.h);
      ctx.restore();
      return;
    }
    ctx.fillStyle = 'rgba(120,80,220,.35)'; ctx.beginPath(); ctx.ellipse(x, y - 12, 11, 17, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = i % 2 ? 'rgba(140,210,255,.85)' : 'rgba(200,140,255,.85)'; ctx.lineWidth = 1.5;
      const a = time * (i % 2 ? 2.2 : -1.8) + i;
      ctx.beginPath(); ctx.ellipse(x, y - 12, 10 - i * 2, 16 - i * 3, 0, a, a + Math.PI * 1.5); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(x - 1, y - 14, 2, 2);
  }
  function drawFoe(f, time) {
    const spr = npcSpr[f.type], sc = f.type === 'boss' ? 1.7 : 1;
    const w = spr.width * sc, h = spr.height * sc, sx = Math.round(f.x - w / 2), sy = Math.round(f.y - h + 2 * sc);
    if (f.type === 'boss' && f.mode === 'dashPrep') {
      ctx.strokeStyle = 'rgba(255,60,40,.45)'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(f.x, f.y - 6); ctx.lineTo(f.x + Math.cos(f.dashA) * 150, f.y - 6 + Math.sin(f.dashA) * 150); ctx.stroke();
    }
    if (f.type === 'boss' && f.mode === 'wavePrep') {
      ctx.fillStyle = `rgba(255,140,60,${0.25 + 0.2 * Math.sin(time * 30)})`; ctx.beginPath(); ctx.ellipse(f.x, f.y, 26 * (1 - f.mt / 0.7) + 6, 12, 0, 0, Math.PI * 2); ctx.fill();
    }
    drawShadow(f.x, f.y, 6 * sc, 0.32);
    ctx.globalAlpha = f.spawnT > 0 ? Math.max(0.1, 1 - f.spawnT / 0.6) : 1;
    let art = null, top = sy;
    if (ART.knight_walk_0) {
      const walk = Math.hypot(hero.x - f.x, hero.y - f.y) > 18 ? 1 + (Math.floor(time * 6) % 2) : 0;
      if (f.type === 'knight') art = ART[f.wind > 0 ? 'knight_atk_0' : f.slashT > 0 ? 'knight_atk_1' : `knight_walk_${walk}`];
      else art = ART[(f.mode === 'dashPrep' || f.mode === 'dash') ? 'boss_atk_1' : f.mode === 'wavePrep' ? 'boss_atk_2' : (f.wind > 0 || f.slashT > 0) ? 'boss_atk_0' : `boss_walk_${walk}`];
    }
    if (art) {
      drawArt(ctx, art, f.x, f.y + 1);
      if (f.flash > 0) { ctx.globalAlpha = 0.8; drawArtWhite(ctx, art, f.x, f.y + 1); }
      top = Math.round(f.y + 1 - art.ay / 2);
    } else {
      ctx.drawImage(spr, sx, sy, w, h);
      if (f.flash > 0) { ctx.globalAlpha = 0.8; ctx.drawImage(npcWhite[f.type], sx, sy, w, h); }
    }
    ctx.globalAlpha = 1;
    if (f.wind > 0) { ctx.fillStyle = '#ff4a3a'; ctx.fillRect(Math.round(f.x - 1), top - 9, 2, 5); ctx.fillRect(Math.round(f.x - 1), top - 3, 2, 2); }
    if (f.slashT > 0) {
      ctx.strokeStyle = `rgba(255,${f.type === 'boss' ? 90 : 220},${f.type === 'boss' ? 70 : 220},${f.slashT * 3})`; ctx.lineWidth = 3 * sc;
      ctx.beginPath(); ctx.arc(f.x, f.y - 8 * sc, 14 * sc, f.slashA - 1.1, f.slashA + 1.1); ctx.stroke();
    }
    if (f.type === 'knight' && f.hp < f.maxHp) {
      ctx.fillStyle = '#1b1b1b'; ctx.fillRect(Math.round(f.x - 7), top - 4, 14, 2);
      ctx.fillStyle = '#ff6a5a'; ctx.fillRect(Math.round(f.x - 7), top - 4, Math.max(0, 14 * f.hp / f.maxHp), 2);
    }
  }
  function drawAlly(time) {
    const spr = npcSpr.boss, sc = 1.15, w = spr.width * sc, h = spr.height * sc;
    const sx = Math.round(ally.x - w / 2), sy = Math.round(ally.y - h + 2 + Math.sin(time * 3) * 1.5);
    ctx.fillStyle = 'rgba(160,100,255,.25)'; ctx.beginPath(); ctx.ellipse(ally.x, ally.y, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.78;
    if (ART.boss_walk_0) drawArt(ctx, ART[`boss_walk_${Math.floor(time * 5) % 3}`], ally.x, ally.y + 1 + Math.sin(time * 3) * 1.5, 0.62);
    else ctx.drawImage(spr, sx, sy, w, h);
    ctx.globalAlpha = 1;
    if (ally.slashT > 0) { ctx.strokeStyle = `rgba(200,150,255,${ally.slashT * 3})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ally.x, ally.y - 10, 16, ally.slashA - 1.1, ally.slashA + 1.1); ctx.stroke(); }
  }

  function drawMinion(m, time) {
    const M = MINION[m.kind], a = ART[M.art];
    ctx.fillStyle = 'rgba(160,100,255,.25)'; ctx.beginPath(); ctx.ellipse(m.x, m.y, 7, 3, 0, 0, Math.PI * 2); ctx.fill();
    const bob = m.kind === 'knight' ? Math.sin(time * 3 + m.hop) : -Math.abs(Math.sin(time * 5 + m.hop)) * 3;
    ctx.globalAlpha = 0.8;
    if (a) drawArt(ctx, a, m.x, m.y + 1 + bob, M.sc);
    else { ctx.fillStyle = '#c08aff'; ctx.beginPath(); ctx.arc(m.x, m.y - 5 + bob, 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
    if (Math.sin(time * 6 + m.hop) > 0.4) { ctx.fillStyle = '#e6d0ff'; ctx.fillRect(Math.round(m.x + 4), Math.round(m.y - 14 + bob), 1, 1); }
    if (m.slashT > 0) { ctx.strokeStyle = `rgba(200,150,255,${m.slashT * 3})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(m.x, m.y - 6, 12, m.slashA - 1, m.slashA + 1); ctx.stroke(); }
  }
  function drawNode(n) {
    const NODE_ART = { herb: ['bush', 0.9], mushroom: ['icon_mushroom', 0.6], stone: ['icon_stone', 0.6], branch: ['icon_branch', 0.62] };
    const na = NODE_ART[n.type], a = na && ART[na[0]];
    if (a) drawArt(ctx, a, n.x, n.y + 3, na[1]);
    else { const s = nodeSpr[n.type]; ctx.drawImage(s, Math.round(n.x - s.width / 2), Math.round(n.y - s.height + 2)); }
  }

  function drawShot(sh) {
    if (sh.kind === 'arrow') {
      ctx.save(); ctx.translate(sh.x, sh.y); ctx.rotate(sh.ang);
      ctx.fillStyle = '#8a5a2a'; ctx.fillRect(-9, -0.5, 12, 1);
      ctx.fillStyle = '#e6edf5'; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(2, -2.5); ctx.lineTo(2, 2.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe9a0'; ctx.fillRect(-11, -2, 3, 1); ctx.fillRect(-11, 1, 3, 1);
      ctx.restore(); return;
    }
    if (sh.kind === 'fire') {
      const r = 4 + 3 * sh.size;
      ctx.fillStyle = 'rgba(255,120,40,.4)'; ctx.beginPath(); ctx.arc(sh.x, sh.y, r * 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff9a3a'; ctx.beginPath(); ctx.arc(sh.x, sh.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe07a'; ctx.beginPath(); ctx.arc(sh.x, sh.y, r * 0.5, 0, Math.PI * 2); ctx.fill();
      return;
    }
    if (sh.kind === 'bolt') {
      ctx.fillStyle = 'rgba(120,190,255,.35)'; ctx.beginPath(); ctx.arc(sh.x, sh.y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9fd0ff'; ctx.beginPath(); ctx.arc(sh.x, sh.y, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(sh.x - 1, sh.y - 1, 2, 2);
      return;
    }
    if (sh.kind === 'soul') {
      const r = 3 + 2.5 * sh.size;
      ctx.fillStyle = 'rgba(180,120,255,.35)'; ctx.beginPath(); ctx.arc(sh.x, sh.y, r * 1.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c08aff'; ctx.beginPath(); ctx.arc(sh.x, sh.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(sh.x - 1, sh.y - 1, 2, 2);
      return;
    }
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
    const big = spr.width >= 20, maxd = d.kind === 'gold' ? 8 : 11;
    const s = big ? maxd / Math.max(spr.width, spr.height) : (d.kind === 'gold' ? 1 : 0.85);
    ctx.drawImage(spr, snap(d.x - spr.width * s / 2), snap(d.y - spr.height * s - bob), spr.width * s, spr.height * s);
    if (d.kind === 'item' && ITEMS[d.id].cat === 'weapon' && Math.sin(time * 8) > 0.6) { ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(d.x + 3), Math.round(d.y - 11 - bob), 1, 1); }
  }

  function render(time) {
    const viewW = W / SCALE, viewH = H / SCALE;
    const mw = cur.w * TILE, mh = cur.h * TILE;
    camX = mw <= viewW ? (mw - viewW) / 2 : Math.max(0, Math.min(mw - viewW, hero.x - viewW / 2));
    camY = mh <= viewH ? (mh - viewH) / 2 : Math.max(0, Math.min(mh - viewH, hero.y - 10 - viewH / 2));
    camX = Math.round(camX * SCALE) / SCALE; camY = Math.round(camY * SCALE) / SCALE;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = cur === world ? '#163a1a' : (cur === kakariko || cur === cross) ? '#5e5246' : '#120c08'; ctx.fillRect(0, 0, W, H);
    ctx.setTransform(SCALE, 0, 0, SCALE, -camX * SCALE, -camY * SCALE);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cur.canvas, 0, 0, cur.w * TILE, cur.h * TILE);
    if (cur === world) drawWarp(time, WARP.x, WARP.y, hero.flags.warp);
    if (cur === kakariko) drawWarp(time, K_WARP.x, K_WARP.y, true);
    if (cur === forest && hero.flags.q === 4) drawPortal(time);
    for (const w of waves) {
      if (w.delay > 0) continue;
      ctx.strokeStyle = `rgba(255,140,60,${Math.max(0, 1 - w.r / w.max)})`; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(w.x, w.y, w.r, w.r * 0.75, 0, 0, Math.PI * 2); ctx.stroke();
    }
    for (const g of rings) { ctx.strokeStyle = `rgba(${g.col},${Math.min(1, g.t * 2)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.stroke(); }

    // 앞뒤 순서대로 그리기 (위를 보고 휘두르면 검이 몸 뒤로)
    const swordBehind = hero.fy < -0.35;
    const ents = [{ y: hero.y, d: () => { if (swordBehind) drawSword(); drawHero(time); if (!swordBehind) drawSword(); } }];
    if (cur === world) for (const s of slimes) ents.push({ y: s.y, d: () => drawSlime(s) });
    if (cur === world) for (const n of nodes) if (n.alive) ents.push({ y: n.y, d: () => drawNode(n) });
    for (const d of drops) if (d.scene === cur.id) ents.push({ y: d.y, d: () => drawDrop(d, time) });
    if (!cur.house) for (const m of minions) ents.push({ y: m.y, d: () => drawMinion(m, time) });
    // 나무: 앞뒤 순서대로 그려서 뒤에 있는 채집물·사람을 가림
    let occ = false;
    if (ART.tree) {
      const x0 = Math.max(0, Math.floor(camX / TILE) - 1), x1 = Math.min(cur.w - 1, Math.floor((camX + viewW) / TILE) + 1);
      const y0 = Math.max(0, Math.floor(camY / TILE)), y1 = Math.min(cur.h - 1, Math.floor((camY + viewH) / TILE) + 2);
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
        const t = gT(cur, tx, ty);
        if (t !== T.TREE && t !== T.CTREE) continue;
        const a = ART[t === T.TREE ? 'tree' : 'ctree'], key = ty * TILE + 14;
        ents.push({ y: key, d: () => drawArt(ctx, a, tx * TILE + 8, ty * TILE + 16) });
        if (key > hero.y && Math.abs(tx * TILE + 8 - hero.x) < 15 && ty * TILE - 7 < hero.y) occ = true;
      }
    }
    for (const a of activeNpcs()) ents.push({ y: a.y, d: () => drawNpc(a, time) });
    if (cur === dungeon) for (const f of foes) if (!f.dead) ents.push({ y: f.y, d: () => drawFoe(f, time) });
    if (ally && !cur.house) ents.push({ y: ally.y, d: () => drawAlly(time) });
    ents.sort((a, b) => a.y - b.y);
    for (const e of ents) e.d();
    if (occ) { ctx.globalAlpha = 0.4; drawHero(time); ctx.globalAlpha = 1; }   // 나무 뒤에서도 주인공이 살짝 보이게
    for (const sh of shots) drawShot(sh);
    for (const p of parts) { ctx.globalAlpha = Math.max(0, p.t / p.max); ctx.fillStyle = p.col; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); }
    ctx.globalAlpha = 1;

    // 낮과 밤 (집 안은 늘 밝음)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const ph = dayPhase(tod);
    const dark = OUTDOOR(cur) ? ph.dark : cur === dungeon ? 0.4 : 0;
    if (dark > 0.01) {
      lctx.globalCompositeOperation = 'source-over';
      lctx.clearRect(0, 0, W, H);
      lctx.fillStyle = `rgba(10,14,46,${dark})`; lctx.fillRect(0, 0, W, H);
      lctx.globalCompositeOperation = 'destination-out';
      const L = cur.lights.slice();
      if (cur === forest && hero.flags.q === 4) L.push({ x: PORTAL.x, y: PORTAL.y - 12, r: 50, a: 0.9 });
      if (ally && !cur.house) L.push({ x: ally.x, y: ally.y - 10, r: 26, a: 0.6 });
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
      for (const l of cur.lights) {
        if (!l.warm && !l.warp) continue;
        const sx = (l.x - camX) * SCALE, sy = (l.y - camY) * SCALE, rad = (l.warp ? 26 : 16) * SCALE;
        if (sx < -rad || sy < -rad || sx > W + rad || sy > H + rad) continue;
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad);
        g.addColorStop(0, l.warp ? `rgba(150,90,255,${0.35 * dark})` : `rgba(255,170,70,${0.45 * dark})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(sx - rad, sy - rad, rad * 2, rad * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    if (OUTDOOR(cur) && ph.tint) { ctx.fillStyle = ph.tint; ctx.fillRect(0, 0, W, H); }

    // 전직 축하 연출
    if (celeb) {
      const sx = (celeb.x - camX) * SCALE, sy = (celeb.y - 16 - camY) * SCALE, k = Math.min(1, celeb.t / 2);
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(time * 0.7);
      for (let i = 0; i < 16; i++) {
        ctx.rotate(Math.PI * 2 / 16);
        ctx.fillStyle = `rgba(255,214,107,${0.22 * k})`;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, -12 * SCALE); ctx.lineTo(W, 12 * SCALE); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      if (celeb.t > 4) { ctx.fillStyle = `rgba(255,255,255,${(celeb.t - 4) * 1.6})`; ctx.fillRect(0, 0, W, H); }
    }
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
    $('#hpFill').style.width = (Math.max(0, hero.hp) / hero.maxHp * 100) + '%';
    const st = $('#stFill'); st.style.width = (Math.max(0, hero.st) / hero.maxSt * 100) + '%'; st.classList.toggle('tired', hero.tired);
    $('#btnSkill').classList.toggle('off', hero.tired);
    let boss = null, bname = '';
    if (cur === dungeon && dun && dun.boss && !dun.boss.dead) { boss = dun.boss; bname = '붉은 기사단장'; }
    else if (cur === world) { const g = slimes.find((s) => s.kind === 'giant' && !s.dead && Math.hypot(s.x - hero.x, s.y - hero.y) < 260); if (g) { boss = g; bname = '거대 슬라임'; } }
    $('#bossWrap').classList.toggle('hidden', !boss);
    if (boss) { $('#bossName').textContent = bname; $('#bossFill').style.width = Math.max(0, boss.hp / boss.maxHp * 100) + '%'; }
    hudT -= 1;
    if (hudT > 0) return;
    hudT = 6;
    const left = Math.max(0, Math.ceil(ph.left));
    $('#clock').textContent = `${ph.icon} ${ph.name} · ${ph.nextName}까지 ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    $('#kills').textContent = `처치 ${hero.kills}`;
    $('#goldBox').textContent = `💰 ${hero.gold}`;
    $('#weaponTxt').textContent = `${isRanged() ? '🏹' : '⚔️'} ${wName(hero.equip)} (공격 ${curAtk()})`;
    $('#heroName').textContent = player.name + (hero.flags.job ? ` · ${JOBS[hero.flags.job].name}` : '');
    $('#questTxt').textContent = '📜 ' + questText();
    const sl = $('#btnSkill span'), skn = skillDef().name; if (sl.textContent !== skn) sl.textContent = skn;
    const di = $('#dunInfo'); di.classList.toggle('hidden', !(cur === dungeon && dun));
    if (cur === dungeon && dun) di.textContent = dunText();
    $('#areaName').textContent = cur.house ? cur.name : cur === world ? (hero.inVillage ? '시작 마을 (안전)' : '슬라임 들판') : cur === kakariko ? '카카리코 마을 (안전)' : cur.name;
    const S = cur.house ? scenes[cur.house.scene] : cur;
    const vw = Math.min(40, S.w), vh = Math.min(30, S.h);
    const px = cur.house ? cur.house.front.x : hero.x, py = cur.house ? cur.house.front.y : hero.y;
    const ox = Math.max(0, Math.min(S.w - vw, Math.round(px / TILE - vw / 2)));
    const oy = Math.max(0, Math.min(S.h - vh, Math.round(py / TILE - vh / 2)));
    mmCvs.width = vw * MM; mmCvs.height = vh * MM;
    mmCtx.imageSmoothingEnabled = false;
    mmCtx.fillStyle = '#163a1a'; mmCtx.fillRect(0, 0, mmCvs.width, mmCvs.height);
    mmCtx.drawImage(S.mm, ox * MM, oy * MM, vw * MM, vh * MM, 0, 0, vw * MM, vh * MM);
    if (S !== dungeon && ph.dark > 0.01) { mmCtx.fillStyle = `rgba(10,14,46,${ph.dark * 0.6})`; mmCtx.fillRect(0, 0, mmCvs.width, mmCvs.height); }
    const dot = (x, y, col, sz) => { const mx = (x / TILE - ox) * MM, my = (y / TILE - oy) * MM; if (mx >= 0 && my >= 0 && mx < mmCvs.width && my < mmCvs.height) { mmCtx.fillStyle = col; mmCtx.fillRect(mx - sz / 2, my - sz / 2, sz, sz); } };
    if (S === world) {
      for (const s of slimes) dot(s.x, s.y, s.kind === 'giant' ? '#ff2a2a' : '#ff5a4a', s.kind === 'giant' ? 6 : 2);
      if (!isNight()) { const c = NPCS[0].pos(); dot(c.x, c.y, '#c9a0ff', 3); }
    }
    if (S === forest) { dot(NPCS[4].pos().x, NPCS[4].pos().y, '#c9a0ff', 3); if (hero.flags.q === 4) dot(PORTAL.x, PORTAL.y, '#9fd8ff', 5); }
    if (S === dungeon) for (const f of foes) if (!f.dead) dot(f.x, f.y, '#ff5a4a', f.type === 'boss' ? 6 : 3);
    if (S === kakariko && !cur.house) for (const a of activeNpcs()) dot(a.x, a.y, '#c9a0ff', 3);
    dot(px, py, '#ffffff', 5); dot(px, py, '#ffd66b', 3);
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
    el.querySelector('.nm').textContent = (it.cat === 'weapon' ? wName(id) : it.name) + (count > 1 ? ` ×${count}` : '');
    el.querySelector('.ds').textContent = it.cat === 'weapon'
      ? `공격 ${wAtk(id)}${it.job && it.job === hero.flags.job ? ' ✨' : ''} · ${['bow', 'staff'].includes(it.type) ? '원거리 · ' : ''}${it.desc}` : it.desc;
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
    hide('#panelTabs');
    draw(); show('#panel');
  }
  function closePanel() { hide('#panel'); state = 'play'; hudT = 0; }
  $('#panelClose').addEventListener('click', closePanel);
  const price = (id) => ITEMS[id].val || 1;
  const sellPrice = (id) => Math.max(1, Math.floor((ITEMS[id].val || 2) / 2) + wLv(id) * 5);
  function shopTitle(sid) {
    return { smith: cur.id === 'k_smith' ? '카카리코 대장간' : '대장간', inn: cur.id === 'k_inn' ? '카카리코 여관' : '마을 식당',
      store: cur.id === 'k_store' ? '카카리코 잡화점' : '잡화점', mat: '재료 가게' }[sid];
  }
  function shopStock(sid) {
    const K = cur.id.startsWith('k_'), fixed = (ids) => ids.map((id) => ({ id, price: price(id) }));
    if (sid === 'smith') {
      const j = hero.flags.job;
      if (!j) return fixed(['nov_dagger', 'nov_sword', 'nov_axe', 'steel_sword']);
      return fixed(K ? JOB_WEAPONS[j] : JOB_WEAPONS[j].slice(0, 2));
    }
    if (sid === 'inn') return fixed(K ? ['bread', 'honey_bread', 'mush_soup', 'skewer', 'potion'] : ['bread', 'herb_tea', 'skewer']);
    if (sid === 'mat') return fixed(['herb', 'mushroom', 'stone', 'branch', 'jelly']);
    // 잡화점: 날마다 다른 5가지 (값도 날마다 조금씩 다름)
    const day = hero.flags.day || 0, r = rng(day * 9973 + (K ? 71 : 13));
    const pool = STORE_POOL.slice();
    for (let i = pool.length - 1; i > 0; i--) { const k = (r() * (i + 1)) | 0; [pool[i], pool[k]] = [pool[k], pool[i]]; }
    const out = pool.slice(0, 5).map((id) => ({ id, price: Math.max(1, Math.round(price(id) * (0.75 + r() * 0.5))) }));
    if (hero.flags.job && r() < 0.5) { const id = JOB_WEAPONS[hero.flags.job][K ? 2 : 1]; out.push({ id, price: Math.round(price(id) * 0.8), deal: true }); }
    return out;
  }
  function openShop(sid) {
    const shop = SHOPS[sid];
    let mode = 'buy';
    const NOTE = {
      buy: sid === 'store' ? `🗓️ ${(hero.flags.day || 0) + 1}일째 상품이에요. 다음 날 아침이 되면 상품이 바뀌어요.` : '산 물건은 가방에 들어가요. 무기는 가방의 무기 칸에서 장착하세요.',
      sell: '필요 없는 물건을 팔아 돈을 벌어요. (산 값의 절반)',
      fuse: '같은 무기가 2개 이상이면 1개를 녹여 강화해요. +1마다 공격 +4 (최대 +5)',
    };
    const draw = () => {
      $('#panelGold').textContent = `💰 ${hero.gold}`;
      $('#panelNote').textContent = NOTE[mode];
      const tabs = $('#panelTabs');
      if (shop.modes.length > 1) {
        tabs.innerHTML = '';
        for (const m of shop.modes) {
          const b = document.createElement('button'); b.textContent = { buy: '사기', sell: '팔기', fuse: '합성' }[m];
          if (m === mode) b.className = 'on';
          b.addEventListener('click', () => { mode = m; draw(); });
          tabs.appendChild(b);
        }
        show('#panelTabs');
      } else hide('#panelTabs');
      const grid = $('#panelGrid'); grid.innerHTML = '';
      if (mode === 'buy') {
        for (const it of shopStock(sid)) {
          const owned = hero.inv[it.id] || 0;
          const card = itemCard(it.id, 0, `${it.price}G 사기`, () => {
            if (hero.gold < it.price) return;
            hero.gold -= it.price; addItem(it.id, 1); SFX.coin();
            toast(`${ITEMS[it.id].name}을(를) 샀어요!`); draw(); hudT = 0;
          }, hero.gold < it.price, it.deal ? 'eq' : '');
          const nm = card.querySelector('.nm');
          if (it.deal) nm.textContent = '🌟 오늘의 특가 · ' + nm.textContent;
          if (owned) nm.textContent += ` (가진 것 ${owned})`;
          grid.appendChild(card);
        }
      } else if (mode === 'sell') {
        const ids = Object.keys(hero.inv).filter((id) => ITEMS[id] && shop.canSell(ITEMS[id]) && !NO_SELL.has(id));
        if (!ids.length) { grid.innerHTML = '<div class="empty">이 가게에 팔 수 있는 물건이 없어요.</div>'; return; }
        for (const id of ids) {
          const n = hero.inv[id], lock = hero.equip === id && n <= 1;
          grid.appendChild(itemCard(id, n, lock ? '장착 중' : `${sellPrice(id)}G 팔기`, () => {
            if (!hasItem(id) || (hero.equip === id && hero.inv[id] <= 1)) return;
            const pr = sellPrice(id), name = wName(id);
            takeItem(id); hero.gold += pr; SFX.coin();
            if (!hasItem(id) && hero.flags.plus) delete hero.flags.plus[id];
            toast(`${name}을(를) ${pr}G에 팔았어요`); draw(); hudT = 0;
          }, lock));
        }
      } else {
        const ids = Object.keys(hero.inv).filter((id) => ITEMS[id] && ITEMS[id].cat === 'weapon' && id !== 'woodaxe');
        if (!ids.length) { grid.innerHTML = '<div class="empty">합성할 무기가 없어요.</div>'; return; }
        for (const id of ids) {
          const lv = wLv(id), n = hero.inv[id], cost = 10 + lv * 15, stones = hero.inv.stone || 0;
          const can = lv < 5 && n >= 2 && stones >= 2 && hero.gold >= cost;
          const card = itemCard(id, n, lv >= 5 ? '최고 강화' : '합성하기', () => {
            if (!(wLv(id) < 5 && (hero.inv[id] || 0) >= 2 && hasItem('stone', 2) && hero.gold >= cost)) return;
            takeItem(id, 1); takeItem('stone', 2); hero.gold -= cost;
            hero.flags.plus = hero.flags.plus || {}; hero.flags.plus[id] = lv + 1;
            SFX.crystal(); toast(`✨ 합성 성공! ${wName(id)} (공격 ${wAtk(id)})`);
            draw(); hudT = 0; saveGame(true);
          }, !can);
          const ds = card.querySelector('.ds'); ds.style.whiteSpace = 'pre-line';
          ds.textContent = lv >= 5 ? '이미 최고로 강화했어요 (+5)'
            : `필요: 같은 무기 ${Math.min(n, 2)}/2 · 돌멩이 ${stones}/2 · ${cost}G\n→ +${lv + 1}이 되면 공격 ${wAtk(id)} → ${wAtk(id, lv + 1)}`;
          grid.appendChild(card);
        }
      }
    };
    openPanel(shopTitle(sid), '', draw);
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
    st = st || {};
    hero.flags = JSON.parse(JSON.stringify(st.flags || {}));
    hero.kills = st.kills || 0;
    if (hero.flags.metChief && !hero.flags.q) { hero.flags.q = 1; hero.flags.killBase = hero.kills; }   // v1.11 기록 이어받기
    restoreTiles();
    cur = ['forest', 'kakariko', 'cross'].includes(st.scene) ? scenes[st.scene] : world;
    hero.x = st.x || START.x; hero.y = st.y || START.y;
    if (boxHit(hero.x, hero.y, HERO_HW, HERO_H)) { cur = world; hero.x = START.x; hero.y = START.y; }
    hero.z = 0; hero.vz = 0; hero.kbx = 0; hero.kby = 0; invuln = 1;
    hero.charging = false; hero.atkT = 0; hero.fx = 0; hero.fy = 1;
    applyJob();
    hero.hp = st.hp > 0 ? Math.min(hero.maxHp, st.hp) : hero.maxHp;
    hero.st = hero.maxSt; hero.tired = false;
    tod = typeof st.tod === 'number' ? st.tod : 30;
    hero.playTime = st.playTime || 0;
    hero.introSeen = !!st.introSeen;
    hero.gold = st.gold || 0;
    hero.inv = Object.assign({ old_sword: 1 }, st.inv || {});
    hero.equip = st.equip && hero.inv[st.equip] ? st.equip : 'old_sword';
    hero.inVillage = inVillagePx(hero.x, hero.y);
    slimes = []; shots = []; parts = []; texts = []; drops = []; foes = []; waves = []; rings = []; dun = null; celeb = null;
    for (const n of nodes) { n.alive = true; n.t = 0; }
    for (let i = 0; i < 6; i++) spawnSlime();
    if (ally) { ally.x = hero.x - 12; ally.y = hero.y + 4; }
    near.sign = null; near.warp = cur === world && Math.hypot(hero.x - WARP.x, hero.y - WARP.y) < 16;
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
    const st = Object.assign({}, lastSave || {}, { hp: 999 });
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
  $('#endBack').addEventListener('click', () => { hide('#ending'); state = 'play'; hudT = 0; });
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
  $('#menuVer').textContent = `${VERSION} · 기획 안매버 팀 · 제작 도움 푸르이든 (눌러서 변경 기록)`;
  // 버전을 누르면 변경 기록
  $('#verList').innerHTML = VERSION_HISTORY.map((h) => `<div class="vrow"><div class="vnum${h.major ? ' major' : ''}">v${h.v}<span>${h.date.slice(5).replace('-', '.')}</span></div><div class="vtext"></div></div>`).join('');
  document.querySelectorAll('#verList .vtext').forEach((el, i) => { el.textContent = VERSION_HISTORY[i].text; });
  const openVer = (e) => { e.stopPropagation(); show('#verPanel'); };
  $('#verText').addEventListener('click', openVer);
  $('#menuVer').addEventListener('click', openVer);
  $('#verClose').addEventListener('click', () => hide('#verPanel'));
  $('#verPanel').addEventListener('click', (e) => { if (e.target.id === 'verPanel') hide('#verPanel'); });
  let ready = false;
  loadArt().then(() => {
    makeVariants();
    buildWorld(); buildForest(); buildDungeon(); buildKakariko(); buildCross();
    HOUSES.concat(K_HOUSES).filter((h) => !h.deco).forEach(buildRoom);
    Object.values(scenes).forEach(renderScene);
    [world, forest, dungeon, kakariko, cross].forEach(renderMinimap); buildSprites(); placeNodes(); resize();
    ready = true;
  });

  let lastT = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    if (ready && state === 'play') update(dt);
    if (ready) render(now / 1000);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // 확인용(개발자 도구에서만 사용)
  window.__legend = { hero, get tod() { return tod; }, set tod(v) { tod = v; }, get cur() { return cur.id; }, get slimes() { return slimes; },
    get drops() { return drops; }, hurtSlime, enter: (i) => enterHouse(HOUSES[i]), openInv, addItem,
    tp: (x, y) => { hero.x = x; hero.y = y; }, go: (id, x, y) => goScene(id, x, y, 1), get foes() { return foes; }, get dun() { return dun; },
    enterDungeon, hurtFoe, get state() { return state; }, get minions() { return minions; }, travelWarp, tryRaise, openShop };
})();
