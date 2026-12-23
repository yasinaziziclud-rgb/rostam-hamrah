const { Plugin, Notice, PluginSettingTab, Setting } = require("obsidian");
const S = 64;
const C = { line:"#24120c", horse:"#d9782d", shade:"#a94f1c", light:"#f2a54a", spot:"#fbd27a",
  mane:"#7a2a12", mane2:"#b8451b", hoof:"#3a2a24", saddle:"#1f5f8b", turq:"#2bb3a3", gold:"#f1c232",
  skin:"#e8b48a", beard:"#2b1a14", tiger:"#c9862f", stripe:"#4a2b12", bone:"#f4efe0", bone2:"#c9c0a8",
  boot:"#6b3b22", steel:"#8d99a6", red:"#b3262e", dust:"#cbb08a" };
function draw(ctx, state, t) {
  const g = new Array(S * S).fill(null);
  const run = state === "run", rear = state === "rear", sleep = state === "sleep";
  const a = rear ? 18 * Math.PI / 180 : 0;
  const bob = run ? (t % 2 ? -1 : 0) : (Math.floor(t / (sleep ? 8 : 4)) % 2 ? -1 : 0);
  const tr = (x, y) => { const dx = x - 20, dy = y - 60;
    return [20 + dx * Math.cos(a) + dy * Math.sin(a), 60 - dx * Math.sin(a) + dy * Math.cos(a)]; };
  const put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < S && y >= 0 && y < S) g[y * S + x] = c; };
  const poly = (pts, c, dy = 0, fixed = false) => {
    const p = pts.map(([x, y]) => fixed ? [x, y + dy] : tr(x, y + dy));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [xi, yi] = p[i], [xj, yj] = p[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) g[y * S + x] = c;
    }
  };
  const line = (x1, y1, x2, y2, c, w = 1, dy = 0) => {
    const [ax, ay] = tr(x1, y1 + dy), [bx, by] = tr(x2, y2 + dy);
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    for (let i = 0; i <= n; i++) for (let u = 0; u < w; u++) for (let v = 0; v < w; v++)
      put(ax + (bx - ax) * i / n + u, ay + (by - ay) * i / n + v, c);
  };
  const oval = (cx, cy, rx, ry, c, dy = 0) =>
    poly(Array.from({ length: 24 }, (_, i) => [cx + rx * Math.cos(i * Math.PI / 12), cy + ry * Math.sin(i * Math.PI / 12)]), c, dy);

  // دم
  const w = Math.round(Math.sin(t / (run ? 1 : 4)) * 2);
  poly([[17,37],[11,38],[7,44],[5+w,56],[10+w,52],[12,46],[18,42]], C.mane, bob);
  line(15, 39, 8 + w, 51, C.mane2, 1, bob);
  // پاها: [x، فاز، رنگ]
  [[19,0,C.shade],[38,2,C.shade],[23,2,C.horse],[42,0,C.horse]].forEach(([x, ph, c], i) => {
    let k = 0, lift = 0;
    if (run) { const f = (t + ph) % 4; k = [-4,0,4,0][f]; lift = f === 1 ? 3 : 0; }
    if (rear && x > 30) { k = 5; lift = 7; }
    if (state === "idle" && i === 3 && t % 24 < 4) lift = 3;
    line(x, 45, x + k / 2, 52 - lift / 2, c, 3);
    line(x + k / 2, 52 - lift / 2, x + k, 58 - lift, c, 2);
    line(x + k - 0.5, 58 - lift, x + k + 1, 58 - lift, C.hoof, 2);
  });
  // تنه
  oval(30, 43, 15, 8, C.horse, bob);
  oval(29, 47, 11, 3, C.shade, bob);
  oval(19, 40, 4, 3, C.light, bob);
  [[18,44],[21,39],[17,41],[41,42],[39,47],[23,47],[43,45]].forEach(([x, y]) => line(x, y, x, y, C.spot, 1, bob));
  // گردن و سر
  const h = bob + (sleep ? 9 : 0);
  poly([[37,39],[46,22+(h-bob)],[53,24+(h-bob)],[46,45]], C.horse, bob);
  poly([[46,21],[52,19],[62,31],[59,35],[54,33],[50,29],[46,28]], C.horse, h);
  poly([[57,29],[62,31],[59,35],[55,33]], C.light, h);
  poly([[46,22],[46,15],[50,21]], C.horse, h);
  poly([[51,20],[53,15],[54,22]], C.shade, h);
  poly([[47,19],[52,22],[49,23],[46,27+(h-bob)/2],[42,34],[37,40],[36,36],[41,29+(h-bob)/2],[44,22+(h-bob)]], C.mane, h > bob ? bob + 3 : bob);
  line(45, 24, 39, 35, C.mane2, 1, h > bob ? bob + 3 : bob);
  if (sleep || t % 30 === 0) line(52, 24, 54, 24, C.line, 1, h);
  else { line(52, 23, 53, 24, C.line, 1, h); line(52, 23, 52, 23, C.bone, 1, h); }
  line(60, 32, 60, 32, C.line, 1, h);
  line(51, 30, 58, 26, C.turq, 1, h); line(51, 30, 40, 33, C.red, 1, h); line(55, 28, 55, 28, C.gold, 2, h);
  // زین
  poly([[23,36],[37,36],[39,47],[34,49],[22,47]], C.saddle, bob);
  line(22, 46, 34, 48, C.gold, 1, bob); line(34, 48, 39, 46, C.gold, 1, bob);
  [[25,42],[28,44],[26,45],[36,42]].forEach(([x, y]) => line(x, y, x, y, C.turq, 2, bob));
  // گرز گاوسر
  const up = rear ? -5 : 0;
  line(24, 32 + up, 17, 17 + up, C.boot, 2, bob);
  oval(16, 15 + up, 4, 4, C.steel, bob);
  line(13, 13 + up, 11, 8 + up, C.bone, 1, bob); line(19, 12 + up, 21, 8 + up, C.bone, 1, bob);
  line(15, 14 + up, 15, 14 + up, C.gold, 1, bob); line(18, 14 + up, 18, 14 + up, C.gold, 1, bob);
  // رستم: ببر بیان، دست، پا
  poly([[26,23],[35,23],[37,36],[25,36]], C.tiger, bob);
  [26,29,32].forEach(y => { line(26, y, 29, y + 1, C.stripe, 1, bob); line(32, y + 1, 35, y, C.stripe, 1, bob); });
  line(25, 35, 36, 35, C.gold, 2, bob);
  line(27, 25, 23, 31 + up, C.red, 3, bob); line(23, 31 + up, 24, 31 + up, C.skin, 3, bob);
  line(31, 36, 36, 41, C.red, 4, bob); line(36, 41, 34, 49, C.boot, 3, bob); line(34, 50, 38, 50, C.boot, 2, bob);
  line(33, 26, 38, 31, C.tiger, 2, bob); line(38, 31, 40, 33, C.skin, 2, bob);
  // سر، ریش دوشاخه، کلاه‌خود دیو سپید
  const r = bob + (sleep ? 2 : 0);
  poly([[27,15],[36,15],[36,22],[27,22]], C.skin, r);
  poly([[28,21],[37,20],[37,27],[35,23],[33,28],[31,23],[28,23]], C.beard, r);
  if (sleep) line(33, 18, 35, 18, C.line, 1, r); else line(34, 17, 34, 18, C.line, 1, r);
  line(33, 16, 35, 16, C.beard, 1, r);
  poly([[25,17],[26,11],[30,8],[35,9],[38,15],[33,15],[29,15],[28,22],[25,21]], C.bone, r);
  line(27, 10, 23, 6, C.bone2, 2, r); line(23, 6, 23, 3, C.bone2, 1, r);
  line(35, 9, 39, 6, C.bone2, 2, r); line(40, 6, 40, 3, C.bone2, 1, r);
  line(31, 11, 31, 12, C.red, 2, r); line(34, 15, 34, 15, C.bone2, 1, r); line(37, 15, 37, 15, C.bone2, 1, r);

  // خط دور
  const out = g.slice();
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (!g[y * S + x] &&
    ((x > 0 && g[y*S+x-1]) || (x < S-1 && g[y*S+x+1]) || (y > 0 && g[(y-1)*S+x]) || (y < S-1 && g[(y+1)*S+x])))
    out[y * S + x] = C.line;
  if (run || rear) for (let i = 0; i < 7; i++) {
    const x = 16 - ((t * 3 + i * 5) % 16), y = 60 - ((t + i * 3) % 6);
    if (x >= 0) out[y * S + x] = C.dust;
  }
  ctx.clearRect(0, 0, S, S);
  out.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % S, Math.floor(i / S), 1, 1); } });
}

const KHAN = ["شیر بیشه","دیو تشنگی","اژدها","زن جادو","اولاد","ارژنگ دیو","دیو سپید"];
const SAY = ["{n}، پهلوان، بنویس!","{n}، رخش آماده‌ی تاختن است.","{n}، هر خان با یک واژه آغاز می‌شود.","{n}، کمی آب بنوش و ادامه بده."];
const DEF = { name: "پهلوان", corner: "br", view: "front", scale: 2, goals: [200,300,400,500,600,700,800], khan: 0, words: 0, hidden: false };

function canvas(w) { const c = document.createElement("canvas"); c.width = w; c.height = S; return c; }
// برس پیکسلی: مستطیل و بیضی
function brush(ctx) {
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const E = (cx, cy, rx, ry, c) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y*y)/(ry*ry))); R(cx - w, cy + y, w*2 + 1, 1, c); } };
  return { R, E };
}
// سایه‌روشن و خط دور خودکار
function polish(ctx, outline) {
  const im = ctx.getImageData(0, 0, S, S), d = im.data, o = d.slice();
  const on = (x, y) => x >= 0 && y >= 0 && x < S && y < S && o[(y*S+x)*4+3] > 0;
  const line = (x, y) => on(x, y) && o[(y*S+x)*4] === 36 && o[(y*S+x)*4+1] === 18;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y*S+x)*4;
    if (on(x, y) && !line(x, y)) {
      const k = !on(x, y-1) || line(x, y-1) ? 35 : !on(x, y+1) || line(x, y+1) ? -35 : (x*7+y*13) % 11 === 0 ? -10 : 0;
      for (let j = 0; j < 3; j++) d[i+j] = o[i+j] + k;
    } else if (outline && !on(x, y) && (on(x-1,y) || on(x+1,y) || on(x,y-1) || on(x,y+1))) d.set([36,18,12,255], i);
  }
  ctx.putImageData(im, 0, 0);
}
function drawFront(ctx, state, t) {
  const { R, E } = brush(ctx); ctx.clearRect(0, 0, S, S);
  const b = Math.floor(t/4) % 2, s = state === "sleep", run = state === "run";
  const step = i => run && (t+i) % 2 ? 3 : 0;
  // دم و پاهای عقب
  E(48 + (Math.floor(t/5)%2), 48, 4, 10, C.mane);
  [[18,0],[41,1]].forEach(([x,i]) => { R(x,46,5,13-step(i+1),C.shade); R(x,59-step(i+1),5,3,C.hoof); });
  // سینه و پاهای جلو
  E(32,44+b,14,11,C.horse);
  [[23,0],[36,1]].forEach(([x,i]) => { R(x,49,5,11-step(i),C.horse); R(x,56-step(i),5,3,C.light); R(x-1,60-step(i),7,3,C.hoof); });
  [[21,45],[24,50],[42,44],[40,50]].forEach(([x,y]) => R(x,y+b,2,1,C.spot));
  // پاهای رستم
  [16,44].forEach(x => { R(x,34+b,5,11,C.red); R(x,45+b,5,7,C.boot); R(x,45+b,5,1,C.gold); R(x-1,51+b,7,2,C.gold); });
  // بالاتنه: ببر بیان
  const h = b + (s ? 2 : 0);
  R(23,22+b,19,16,C.tiger);
  for (let y = 24; y < 36; y += 3) { R(23,y+b,5,1,C.stripe); R(37,y+b,5,1,C.stripe); R(29,y+1+b,3,1,C.stripe); R(34,y+1+b,3,1,C.stripe); }
  R(23,34+b,19,2,C.gold); R(31,34+b,3,3,C.turq);
  // سپر
  R(17,23+b,6,6,C.red); E(14,31+b,7,7,C.gold); E(14,31+b,5,5,C.saddle); E(14,31+b,2,2,C.turq);
  // دست و گرز
  const u = state === "rear" ? -4 : 0;
  R(42,23+b,5,8,C.red); R(46,26+b+u,6,4,C.tiger); R(50,14+b+u,2,18,C.boot); E(51,28+b+u,2,2,C.skin);
  E(51,11+b+u,5,5,C.steel); R(46,4+b+u,2,4,C.bone); R(55,4+b+u,2,4,C.bone); R(48,10+b+u,2,2,C.line); R(53,10+b+u,2,2,C.line); R(50,13+b+u,3,1,C.gold);
  // صورت و ریش
  E(32,17+h,7,6,C.skin);
  R(27,15+h,4,1,C.beard); R(34,15+h,4,1,C.beard);
  if (s || t % 30 === 0) { R(28,17+h,3,1,C.line); R(34,17+h,3,1,C.line); }
  else [28,34].forEach(x => { R(x,16+h,3,2,C.bone); R(x+1,16+h,1,2,C.line); });
  R(32,17+h,1,3,"#c68d68");
  R(26,20+h,13,4,C.beard); R(27,24+h,4,4,C.beard); R(34,24+h,4,4,C.beard); R(29,21+h,7,1,"#5a3a2a"); R(31,22+h,3,1,C.red);
  // کلاه‌خود دیو سپید
  E(32,10+h,9,5,C.bone); R(23,11+h,3,9,C.bone); R(39,11+h,3,9,C.bone);
  [[22,7],[20,4],[19,1],[40,7],[42,4],[43,1]].forEach(([x,y]) => R(x,y+h,3,3,C.bone2));
  R(27,9+h,3,2,C.red); R(35,9+h,3,2,C.red); R(31,5+h,3,3,C.gold); [27,30,33,36].forEach(x => R(x,13+h,1,2,C.bone));
  // سر رخش
  const y = 30 + b + (s ? 4 : 0);
  R(25,y,3,7,C.horse); R(37,y,3,7,C.horse); R(26,y+2,1,4,C.mane); R(38,y+2,1,4,C.mane);
  E(32,y+11,7,8,C.horse); R(28,y+13,9,9,C.horse); E(32,y+23,6,4,C.light);
  E(32,y+5,4,3,C.mane); R(29,y+6,2,7,C.mane); R(31,y+8,3,13,C.bone);
  [26,36].forEach(x => { R(x,y+10,3,s?1:3,C.line); if (!s) R(x,y+10,1,1,C.bone); });
  R(29,y+23,2,2,C.line); R(34,y+23,2,2,C.line);
  R(27,y+18,11,1,C.turq); R(26,y+9,1,10,C.red); R(38,y+9,1,10,C.red); R(31,y+17,3,3,C.gold);
  polish(ctx, true);
}
function drawEnemy(ctx, k, t) {
  const { R, E } = brush(ctx); ctx.clearRect(0, 0, S, S);
  const b = Math.floor(t/2) % 2;
  if (k === 0) { // شیر
    E(12,32,2,9,"#b8761f"); E(12,23,4,4,"#6b3b12"); E(26,45,15,9,"#d99a2b");
    [14,22,32,38].forEach((x,i) => R(x,48,5,13-(i%2)*b*2,"#d99a2b"));
    E(42,35+b,13,13,"#8a4a14"); E(44,36+b,8,8,"#e8ae45"); R(46,32+b,2,2,C.red); E(50,40+b,4,3,C.bone); R(51,38+b,3,2,C.line); R(48,43+b,6,2,C.red); R(49,43+b,1,2,C.bone);
  } else if (k === 1) { // تشنگی
    for (let i = 0; i < 12; i++) { const a = i*Math.PI/6 + t/5; E(Math.round(32+20*Math.cos(a)),Math.round(30+20*Math.sin(a)),3,3,"#e8641e"); }
    E(32,30,15,15,"#f6b12e"); E(32,30,10,10,"#ffd966"); R(26,25,5,3,C.line); R(36,25,5,3,C.line); R(27,34,12,4,C.red); [29,33].forEach(x => R(x,34,2,2,C.bone));
  } else if (k === 2) { // اژدها
    E(14,30,10,14,"#1f6b4a"); E(22,48,16,9,"#2f9e63"); E(7,54,7,3,"#2f9e63");
    for (let i = 0; i < 6; i++) E(30+i*3, 44-i*4+(i>3?b:0), 7, 6, "#2f9e63");
    E(48,21+b,10,7,"#2f9e63"); R(52,22+b,12,5,"#2f9e63"); R(52,27+b,11,3,C.red); [54,58,61].forEach(x => R(x,27+b,1,2,C.bone));
    R(49,17+b,3,3,C.gold); R(40,10+b,3,8,C.bone); R(46,9+b,3,7,C.bone); [28,34,40].forEach(x => E(x,49,2,5,"#c9d96a"));
  } else if (k === 3) { // زن جادو
    for (let y = 30; y < 62; y++) { const w = 6 + (y-30)/2 | 0; R(32-w,y,w*2,1,"#4b2a6b"); }
    R(29,46,6,16,"#7a3fa0"); E(32,25,8,7,"#8fbf6a"); R(22,22,5,18,C.line); R(36,24,3,2,C.red); R(38,29,4,2,C.line);
    for (let y = 0; y < 18; y++) R(31-(y>>1),2+y,2+y,1,"#2a1740");
    R(19,19,27,3,"#2a1740"); R(48,20,2,42,C.boot); E(49,17+b,4,4,"#5cf2d6"); R(40,34,10,3,"#8fbf6a");
  } else { // اولاد و دیوها
    const [skin, cloth] = [["#e0a878","#3d6b35"],["#c23b32","#4a2b12"],["#e9e6dc","#5a5f73"]][k-4];
    R(20,47,8,15,skin); R(36,47,8,15,skin); E(32,37,15,13,skin); R(20,44,25,8,cloth); R(20,44,25,2,C.gold);
    E(14,38,5,10,skin); E(49,37+b,5,9,skin); E(34,19,11,10,skin);
    if (k > 4) { [[21,8],[19,3],[44,8],[46,3]].forEach(([x,y]) => R(x,y,4,6,k===6?"#6b6257":C.bone)); }
    else { E(34,11,11,5,C.steel); R(33,2,3,6,C.red); }
    R(35,17,4,3,C.line); R(42,17,3,3,C.line); R(36,18,1,1,C.gold); R(43,18,1,1,C.gold); R(34,24,12,3,C.beard); [36,42].forEach(x => R(x,23,2,3,C.bone));
    R(52,14+b,3,30,C.boot); E(53,13+b,6,7,k===4?C.steel:"#7a5130"); [47,57].forEach(x => R(x,11+b,3,3,C.bone));
  }
  polish(ctx, true);
}

module.exports = class RostamRakhsh extends Plugin {
  async onload() {
    const saved = await this.loadData();
    this.data = Object.assign({}, DEF, saved, { goals: [...((saved && saved.goals) || DEF.goals)] });
    this.t = 0; this.lastType = 0; this.lastActive = Date.now(); this.rearUntil = 0; this.fight = null; this.marks = new Map();
    this.el = document.body.createDiv({ cls: "rr-pet" });
    this.bubble = this.el.createDiv({ cls: "rr-bubble" });
    this.cv = this.el.createEl("canvas"); this.label = this.el.createDiv({ cls: "rr-label" });
    this.bar = this.el.createEl("progress");
    this.hero = canvas(S); this.foe = canvas(S);
    this.register(() => this.el.remove());
    this.registerDomEvent(this.el, "click", () => { this.lastActive = Date.now(); this.rearUntil = Date.now()+1800; this.say(SAY[Math.random()*SAY.length|0]); });
    this.registerDomEvent(this.el, "contextmenu", e => { e.preventDefault(); this.turn(); });
    const count = s => (s.match(/\S+/g) || []).length;
    const mark = (file, editor) => { if (file && editor && !this.marks.has(file.path)) this.marks.set(file.path, count(editor.getValue())); };
    const seed = () => { const e = this.app.workspace.activeEditor; if (e) mark(e.file, e.editor); };
    this.registerEvent(this.app.workspace.on("file-open", seed));
    this.app.workspace.onLayoutReady(seed);
    this.registerEvent(this.app.workspace.on("editor-change", (editor, info) => {
      this.lastType = this.lastActive = Date.now();
      if (!info.file) return;
      const n = count(editor.getValue()), path = info.file.path;
      const old = this.marks.has(path) ? this.marks.get(path) : n;
      this.marks.set(path, Math.max(old, n));
      if (n > old && this.data.khan < 7) { this.data.words += n - old; this.dirty = true; this.check(); this.refresh(); }
    }));
    this.addCommand({ id: "toggle", name: "نمایش یا پنهان‌کردن", callback: () => { this.data.hidden = !this.data.hidden; this.persist(); } });
    this.addCommand({ id: "turn", name: "تغییر زاویه", callback: () => this.turn() });
    this.addSettingTab(new Tab(this.app, this));
    this.registerInterval(window.setInterval(() => this.frame(), 130));
    this.registerInterval(window.setInterval(() => { if (this.dirty) this.persist(); }, 10000));
    this.refresh(); this.say("درود {n}!");
  }
  onunload() { if (this.dirty) this.saveData(this.data); }
  persist() { this.dirty = false; this.saveData(this.data); this.refresh(); }
  turn() { const v = ["front","right","left"]; this.data.view = v[(v.indexOf(this.data.view)+1)%3]; this.persist(); }
  say(text) {
    this.bubble.setText(text.replace("{n}", this.data.name));
    window.clearTimeout(this.timer); this.timer = window.setTimeout(() => this.bubble.setText(""), 4000);
  }
  refresh() {
    const d = this.data, k = d.khan, goal = d.goals[Math.min(k,6)];
    this.el.toggle(!d.hidden);
    this.el.dataset.corner = d.corner;
    this.label.setText(k >= 7 ? "هفت‌خان به پایان رسید" : `خان ${k+1}: ${KHAN[k]} (${d.words}/${goal})`);
    this.bar.max = goal; this.bar.value = k >= 7 ? goal : d.words;
    this.size();
  }
  size() {
    const w = this.fight ? 160 : S;
    if (this.cv.width !== w) this.cv.width = w;
    this.cv.height = S;
    this.cv.style.width = w*this.data.scale + "px"; this.cv.style.height = S*this.data.scale + "px";
  }
  check() {
    const d = this.data;
    if (this.fight || d.khan >= 7 || d.words < d.goals[d.khan]) return;
    this.startFight(d.khan, true);
  }
  startFight(k, real) {
    this.fight = { k, real, f: 0 }; this.size();
    this.say("{n}، " + KHAN[k] + " حمله کرد!");
  }
  endFight() {
    const { k, real } = this.fight, d = this.data;
    this.fight = null;
    if (real) { d.words = Math.max(0, d.words - d.goals[k]); d.khan++; this.persist(); new Notice(`آفرین ${d.name}! خان ${k+1} را پشت سر گذاشتی.`); }
    this.size();
    this.say(k === 4 ? "{n}، اولاد تسلیم شد و راهنمای ما شد!" : "{n}، " + KHAN[k] + " شکست خورد!");
    if (real) this.check();
  }
  frame() {
    const t = this.t++, now = Date.now(), ctx = this.cv.getContext("2d"), F = this.fight;
    const left = this.data.corner.endsWith("l");
    ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, this.cv.width, S);
    const put = (img, x, flip) => { ctx.save(); ctx.translate(x + (flip ? S : 0), 0); ctx.scale(flip ? -1 : 1, 1); ctx.drawImage(img, 0, 0); ctx.restore(); };
    const side = state => { const c = this.hero.getContext("2d"); draw(c, state, t); polish(c, false); };
    if (!F) {
      const state = now < this.rearUntil ? "rear" : now - this.lastType < 1500 ? "run" : now - this.lastActive > 60000 ? "sleep" : "idle";
      if (this.data.view === "front") drawFront(this.hero.getContext("2d"), state, t); else side(state);
      put(this.hero, 0, this.data.view === "left");
      return;
    }
    // صحنه‌ی نبرد: ۱) آمدن دشمن ۲) حمله‌ی او ۳) تاخت و ضربه ۴) نابودی
    const f = F.f++;
    let ex = -64 + Math.min(f,16)*5, hx = 96, state = "idle";
    if (f >= 18 && f < 26) { ex += (f < 22 ? f-18 : 26-f)*8; state = "rear"; }
    if (f >= 26) { hx -= Math.min(f-26,7)*8; state = f < 33 ? "run" : "rear"; }
    if (f === 33) this.say("{n}، بزن!");
    side(state);
    drawEnemy(this.foe.getContext("2d"), F.k, t);
    ctx.save(); if (left) { ctx.translate(160, 0); ctx.scale(-1, 1); }
    if (f < 35 || (f < 42 && f % 2)) put(this.foe, ex, false);
    put(this.hero, hx, true);
    const { R } = brush(ctx);
    if (f >= 33 && f < 37) for (let i = 0; i < 22; i++) { R(52+i, 10+i+(f-33)*2, 3, 2, C.bone); R(74-i, 10+i+(f-33)*2, 2, 2, C.gold); }
    if (f >= 36) for (let i = 0; i < 30; i++) R(ex+32+Math.round(Math.cos(i*2.4)*(f-35)*(2+i%3)), 36+Math.round(Math.sin(i*2.4)*(f-35)*2), 2, 2, i%2 ? C.gold : C.red);
    ctx.restore();
    if (f >= 50) this.endFight();
  }
};

class Tab extends PluginSettingTab {
  constructor(app, p) { super(app, p); this.p = p; }
  display() {
    const el = this.containerEl, p = this.p, d = p.data; el.empty();
    const row = n => new Setting(el).setName(n);
    const pick = (n, key, opts) => row(n).addDropdown(x => x.addOptions(opts).setValue(String(d[key])).onChange(v => { d[key] = key === "scale" ? +v : v; p.persist(); }));
    row("نام تو").setDesc("رستم با این نام صدایت می‌زند").addText(x => x.setValue(d.name).onChange(v => { d.name = v || DEF.name; p.persist(); }));
    pick("جای پت", "corner", { br: "پایین راست", bl: "پایین چپ", tr: "بالا راست", tl: "بالا چپ" });
    pick("زاویه", "view", { front: "روبرو", right: "نیم‌رخ به راست", left: "نیم‌رخ به چپ" });
    pick("اندازه", "scale", { 1: "کوچک", 2: "متوسط", 3: "بزرگ" });
    row("هدف هر خان (تعداد واژه‌ی تازه)").setHeading();
    KHAN.forEach((n, i) => row(`خان ${i+1}: ${n}`).addText(x => x.setValue(String(d.goals[i])).onChange(v => {
      const num = parseInt(v, 10); if (num > 0) { d.goals[i] = num; p.persist(); }
    })));
    row("آزمایش نبرد").setDesc("بدون تغییر پیشرفت").addButton(x => x.setButtonText("نبرد").onClick(() => { if (!p.fight) p.startFight(Math.min(d.khan,6), false); }));
    row("شروع دوباره از خان اول").addButton(x => x.setButtonText("بازنشانی").setWarning().onClick(() => { p.fight = null; d.khan = 0; d.words = 0; p.persist(); }));
  }
}
