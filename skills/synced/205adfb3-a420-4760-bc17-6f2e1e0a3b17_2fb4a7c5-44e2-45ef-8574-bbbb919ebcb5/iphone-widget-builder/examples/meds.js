// EXAMPLE, level 1. Build: a few things to tick off each day, by the clock. The request: "make me a widget: medication reminder: levothyroxine 7am, vitamin D with lunch, magnesium 10pm, check each off daily"
// The motif: each dose is a capsule in 2 tones, solid teal when taken, on pale mint. Learn: what is due next is the hero, under its label; small = the hero + ONE button; medium and large = the capsule is the control and holds the words; state by day, timeline at each hour that matters; done looks done.
// widget.json: "updates": [{"kind": "clock", "origin": "inferred", "every": 300}]
// look: {"idea":"What I take next, and what is taken","hero":"The name of what is due next, over 3 capsules in 2 tones, solid when taken","verdict":"Due now / at 10 PM / All taken","archetype":"headline","palette":"pale mint, teal and white capsules","type":"system"}
// Ticks are kept by id, so they stay when the list changes. Each dose has its own id: a pill at 8:00 and at 20:00 has 2 ids. A dose keeps its id when its hour or place changes. Another medicine or a new dose gets a new id, never an old one.
const MEDS = [{ id: "levo", name: "Levothyroxine", hour: 7 }, { id: "vitd", name: "Vitamin D", hour: 12, says: "with lunch" }, { id: "mag", name: "Magnesium", hour: 22 }];
// from parts.js, as it is
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const TEAL = { light: "#006B72", dark: "#4FD8CB" }, { t, second, main, quiet, well, root } = system({ ground: { light: "#CFF3EA", dark: "#0C2928" }, well: { light: "#FFFFFF", dark: "#1C4C49" }, ink: { light: "#05393B", dark: "#E3FAF5" }, gray: { light: "#05393BBF", dark: "#E3FAF5B3" }, accent: TEAL });
const INK = root.color, FAINT = { color: INK, opacity: 0.12 }, LEFT = { textAlign: "leading", maxWidth: "infinity", frameAlign: "leading" };
// The capsule: 2 halves, words inside. Taken = both halves teal.
const cap = (on, o, a, b, p = 0, lead) => HStack({ spacing: 0, background: on ? TEAL : well, clip: "capsule", ...o }, [a, b].map((x, k) => ZStack({ ...(lead && !k ? { width: lead, maxHeight: "infinity" } : FULL), padding: lead ? { leading: 2 * !k } : { horizontal: p }, background: on || !k ? TEAL : well }, x ?? Spacer())));
const key = (ms, tz) => new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date(ms));
const doneOf = ctx => (ctx.state.day === key(ctx.now, ctx.timeZone) ? ctx.state.done.filter(id => MEDS.some(m => m.id === id)) : []);
widget = {
  layout: 2,
  initialState: { day: "", done: [], log: {} }, refreshMinutes: 60,   // the mark for now moves on with each reload. With no refreshMinutes the widget would stand still after the last entry of timeline
  actions: {
    flip(ctx, a) {
      const s = ctx.state, k = key(ctx.now, ctx.timeZone);
      s.done = doneOf(ctx); s.day = k;   // a new day starts empty
      s.done = s.done.includes(a.id) ? s.done.filter(id => id !== a.id) : [...s.done, a.id];
      s.log = Object.fromEntries([...Object.entries(s.log).filter(([d]) => d !== k).slice(-27), [k, doneOf(ctx).length / MEDS.length]]);   // the share, so that a past day stays as it was when the list changes
    },
  },
  timeline(ctx) { const d = new Date(ctx.now), at = h => new Date(d.getFullYear(), d.getMonth(), d.getDate() + (d.getHours() >= h ? 1 : 0), h).getTime() + 1000; return [0, ...MEDS.map(m => m.hour)].map(h => ({ at: at(h), state: {} })).sort((a, b) => a.at - b.at); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family, xl = f === "extraLarge", done = doneOf(ctx), n = done.length, now = new Date(ctx.now), hour = now.getHours() + now.getMinutes() / 60;
    const clock = h => (ctx.units.hours === 12 ? (h % 12 || 12) + (h < 12 ? " AM" : " PM") : h + ":00"), when = m => m.says ?? clock(m.hour);
    const i = MEDS.findIndex(m => !done.includes(m.id)), next = MEDS[i], all = i < 0, due = !all && hour >= next.hour;
    const title = all ? "All taken" : next.name, sub = all ? "Back at " + clock(MEDS[0].hour) : due ? "Due now · " + when(next) : (next.says ? "Next · " : "Next · at ") + when(next);
    const name = size => t(title, size, "semibold", { minScale: 0.8, ...LEFT, accentable: true, privacy: !all });
    const line = s => second(s, 15, { ...LEFT, minScale: 0.87, ...(all || due ? { color: TEAL } : {}) }), head = z => VStack({ align: "leading", spacing: 2 }, line(sub), name(z));
    const short = m => (m.says ? "Lunch" : clock(m.hour)), check = (on, k, color) => Icon(on ? "check-circle" : "circle", { style: on ? "fill" : "bold", label: (on ? "Taken, " : "Not taken, ") + (k + 1) + " of " + MEDS.length, font: 20, weight: "semibold", color });
    const base = { ...root, align: "leading", spacing: 0 };
    // small: the 3 of today as 3 capsules. Undo is the quiet button, in the place and size of the main one.
    if (f === "small") { const id = all ? done[n - 1] : next.id;
      return VStack({ ...base, padding: { horizontal: 4, top: 4 } }, VStack({ spacing: 4 }, line(all ? sub : (due ? "Due now · " : "Next · ") + short(next)), name(17)), Spacer({ minLength: 0 }),
        HStack({ spacing: 6, maxWidth: "infinity", padding: { bottom: 10 } }, MEDS.map(m => cap(done.includes(m.id), { height: 22, maxWidth: "infinity", privacy: true }))),
        (all ? quiet : main)(all ? "Undo" : "Taken", "flip", { id }, { height: 40, maxWidth: "infinity", margin: { horizontal: -4 } })); }
    // medium: the next one on top, the 3 of today as 3 capsules over their names.
    const cell = (m, k) => { const on = done.includes(m.id); return Button({ action: "flip", args: { id: m.id } }, VStack({ spacing: 4, width: (W - 48) / 3 },
      cap(on, { height: 36 }, t(short(m), 13, "semibold", { color: well }), check(on, k, on ? well : INK), 0, 58), t(m.name, 13, "semibold", { privacy: true }))); };
    if (f === "medium") return VStack(base, head(28), Spacer({ minLength: 0 }), HStack({ spacing: 8, margin: { horizontal: -4 } }, MEDS.map(cell)));
    // The day as a bar from 6 AM to midnight: filled up to now, a mark at each time.
    const w = W - 40, at = h => Math.max(0, Math.min(1, (h - 6) / 18)) * (w - 32) + 16;
    const day = ZStack({ align: "topLeading", width: w, height: 20, frameAlign: "topLeading" }, Capsule({ fill: FAINT, width: w, height: 8, offset: { x: 0, y: 6 } }), Capsule({ fill: { color: TEAL, opacity: 0.35 }, width: Math.max(8, at(hour)), height: 8, offset: { x: 0, y: 6 } }),
      MEDS.map(m => cap(done.includes(m.id), { width: 32, height: 18, offset: { x: at(m.hour) - 16, y: 1 }, privacy: true })));
    // The last days: how many of the 3 were taken.
    const span = xl ? 28 : 14, past = Array.from({ length: span }, (_, d) => { const t = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (span - 1) + d, 12); return d === span - 1 ? n / MEDS.length : ctx.state.log[key(t.getTime(), ctx.timeZone)] ?? 0; });
    // A fixed skeleton: the rows have their height, the top region has the rest. (A List takes its room first, so what stands over it needs a set height.)
    const h = xl ? 56 : H < 340 ? 44 : 52, top = H - 32 - MEDS.length * h, grid = xl ? Math.min(w, Math.floor((top - 190) / 4 * 7)) : w;
    const history = VStack({ spacing: xl ? 12 : 8, maxWidth: "infinity" }, HStack({ maxWidth: "infinity" }, second(xl ? "Last 4 weeks" : "Last 14 days"), Spacer(), second(n + " of " + MEDS.length + " today")), Dots({ data: past, columns: xl ? 7 : 14, gap: 0.3, shape: "circle", color: TEAL, empty: well, today: span - 1, width: grid, privacy: true }));
    const row = (m, k) => { const on = done.includes(m.id), c = on ? well : INK; return Button({ action: "flip", args: { id: m.id } }, VStack({ height: h }, cap(on, { height: h - 8 },
      t(m.name, 15, "semibold", { ...LEFT, color: well, privacy: true }), HStack(t(when(m), 15, "regular", { ...LEFT, color: c }), check(on, k, c)), 16))); };
    return VStack({ ...base, padding: { top: 4 }, margin: { bottom: -4 } }, VStack({ align: "leading", spacing: 0, height: top, padding: { horizontal: 4 } }, head(H < 340 ? 20 : 28),
      Spacer({ minLength: 8 }), day, Spacer({ minLength: 8 }), history, Spacer({ minLength: 8 })), List({ id: "meds", spacing: 0 }, MEDS.map(row)));
  },
};
