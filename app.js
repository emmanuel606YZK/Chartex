const { useState, useEffect, useMemo } = React;
const {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
  Cell
} = Recharts;
const C = {
  bg: "#0D1015",
  panel: "#151A21",
  panel2: "#1B212B",
  border: "#262E3A",
  text: "#E8ECF1",
  dim: "#8B95A5",
  faint: "#5A6475",
  green: "#0ECB81",
  greenDim: "rgba(14,203,129,0.12)",
  red: "#F6465D",
  redDim: "rgba(246,70,93,0.12)",
  accent: "#0ECB81"
};
const EMOTIONS = [
  { name: "Calm", color: "#0ECB81" },
  { name: "Confident", color: "#3DD6F5" },
  { name: "Hesitant", color: "#C9A227" },
  { name: "FOMO", color: "#F6A23C" },
  { name: "Anxious", color: "#B07CF7" },
  { name: "Revenge", color: "#F6465D" }
];
const mono = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const fmt = (n, cur) => {
  const sign = n < 0 ? "-" : "";
  return `${sign}${cur}${Math.abs(n).toLocaleString(void 0, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
const pnlOf = (t) => {
  const diff = t.direction === "Long" ? t.exit - t.entry : t.entry - t.exit;
  return diff * t.shares;
};
const riskPerShare = (t) => typeof t.stop === "number" ? Math.abs(t.entry - t.stop) : null;
const plannedRR = (t) => {
  if (typeof t.stop !== "number" || typeof t.target !== "number") return null;
  const risk = Math.abs(t.entry - t.stop);
  if (risk === 0) return null;
  return Math.abs(t.target - t.entry) / risk;
};
const rMultiple = (t) => {
  const r = riskPerShare(t);
  if (!r || r === 0) return null;
  return pnlOf(t) / (r * t.shares);
};
function TradeJournal() {
  const [trades, setTrades] = useState([]);
  const [tab, setTab] = useState("journal");
  const [currency, setCurrency] = useState("$");
  const [accountSize, setAccountSize] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState(null);
  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get("tradelog:data");
        if (res && res.value) {
          const d = JSON.parse(res.value);
          setTrades(d.trades || []);
          setCurrency(d.currency || "$");
          setAccountSize(typeof d.accountSize === "number" ? d.accountSize : null);
        }
      } catch (e) {
      }
      setLoaded(true);
    })();
  }, []);
  const persist = async (over = {}) => {
    try {
      await window.storage.set("tradelog:data", JSON.stringify({
        trades: over.trades ?? trades,
        currency: over.currency ?? currency,
        accountSize: "accountSize" in over ? over.accountSize : accountSize
      }));
    } catch (e) {
      console.error("save failed", e);
    }
  };
  const addTrade = (t) => {
    const next = [...trades, { ...t, id: Date.now() }].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
    setTrades(next);
    persist({ trades: next });
    setShowForm(false);
    flash(`${t.ticker} logged \xB7 ${fmt(pnlOf(t), currency)}`);
  };
  const deleteTrade = (id) => {
    const next = trades.filter((t) => t.id !== id);
    setTrades(next);
    persist({ trades: next });
  };
  const toggleCurrency = () => {
    const next = currency === "$" ? "\xA3" : "$";
    setCurrency(next);
    persist({ currency: next });
  };
  const saveAccountSize = (val) => {
    setAccountSize(val);
    persist({ accountSize: val });
    if (val !== null) flash(`Account size set \xB7 ${fmt(val, currency)}`);
  };
  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };
  const stats = useMemo(() => buildStats(trades), [trades]);
  const netPos = stats.net >= 0;
  return /* @__PURE__ */ React.createElement("div", { style: { background: C.bg, color: C.text, minHeight: "100vh", fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif" } }, /* @__PURE__ */ React.createElement("div", { style: { borderBottom: `1px solid ${C.border}`, background: "linear-gradient(180deg, #11161D 0%, #0D1015 100%)", position: "relative", overflow: "hidden" }, className: "px-4 pt-4 pb-0 sm:px-6" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between flex-wrap gap-2", style: { position: "relative", zIndex: 1 } }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement(Logo, { up: netPos }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "text-lg font-bold tracking-tight", style: { letterSpacing: "-0.02em" } }, "CHART", /* @__PURE__ */ React.createElement("span", { style: { color: netPos ? C.green : C.red } }, "EX")), /* @__PURE__ */ React.createElement("div", { className: "text-xs", style: { color: C.faint } }, "your trades, on record"))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement(AccountBadge, { accountSize, net: stats.net, currency, onSave: saveAccountSize }), /* @__PURE__ */ React.createElement("div", { className: "text-right" }, /* @__PURE__ */ React.createElement("div", { className: "text-xs uppercase", style: { color: C.faint, letterSpacing: "0.1em" } }, "Net P/L"), /* @__PURE__ */ React.createElement("div", { className: "text-xl font-bold", style: { ...mono, color: netPos ? C.green : C.red, textShadow: `0 0 18px ${netPos ? "rgba(14,203,129,0.35)" : "rgba(246,70,93,0.35)"}` } }, fmt(stats.net, currency)), accountSize > 0 && /* @__PURE__ */ React.createElement("div", { className: "text-xs font-semibold", style: { ...mono, color: netPos ? C.green : C.red } }, netPos ? "+" : "", (stats.net / accountSize * 100).toFixed(2), "%")), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: toggleCurrency,
      title: "Switch currency",
      className: "px-2 py-1 rounded text-sm",
      style: { ...mono, border: `1px solid ${C.border}`, color: C.dim, background: C.panel }
    },
    currency
  ))), /* @__PURE__ */ React.createElement("div", { className: "flex gap-1 mt-4" }, [["journal", "Journal"], ["dashboard", "Dashboard"], ["review", "Review"]].map(([k, label]) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: k,
      onClick: () => setTab(k),
      className: "px-4 py-2 text-sm font-semibold rounded-t",
      style: {
        color: tab === k ? C.text : C.dim,
        background: tab === k ? C.panel : "transparent",
        borderBottom: tab === k ? `2px solid ${netPos ? C.green : C.red}` : "2px solid transparent"
      }
    },
    label
  )))), /* @__PURE__ */ React.createElement("div", { className: "px-4 py-5 sm:px-6 max-w-5xl mx-auto" }, !loaded ? /* @__PURE__ */ React.createElement("div", { className: "text-center py-16", style: { color: C.dim } }, "Loading your book\u2026") : tab === "journal" ? /* @__PURE__ */ React.createElement(
    Journal,
    {
      trades,
      currency,
      onDelete: deleteTrade,
      showForm,
      setShowForm,
      onAdd: addTrade
    }
  ) : tab === "dashboard" ? /* @__PURE__ */ React.createElement(Dashboard, { stats, trades, currency }) : /* @__PURE__ */ React.createElement(Review, { stats, trades, currency })), tab === "journal" && !showForm && /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setShowForm(true),
      className: "fixed bottom-5 right-5 px-5 py-3 rounded-full font-bold text-sm shadow-lg",
      style: { background: C.green, color: "#06281A", boxShadow: "0 6px 24px rgba(14,203,129,0.45)" }
    },
    "+ Log trade"
  ), toast && /* @__PURE__ */ React.createElement(
    "div",
    {
      className: "fixed bottom-20 left-1/2 px-4 py-2 rounded-lg text-sm font-semibold",
      style: { transform: "translateX(-50%)", background: C.panel2, border: `1px solid ${C.green}`, color: C.text, ...mono }
    },
    toast
  ));
}
function Logo({ up }) {
  const col = up ? C.green : C.red;
  return /* @__PURE__ */ React.createElement("svg", { width: "34", height: "34", viewBox: "0 0 34 34" }, /* @__PURE__ */ React.createElement("rect", { x: "1", y: "1", width: "32", height: "32", rx: "7", fill: C.panel2, stroke: C.border }), /* @__PURE__ */ React.createElement("rect", { x: "8", y: "14", width: "4", height: "11", rx: "1", fill: C.red, opacity: "0.85" }), /* @__PURE__ */ React.createElement("rect", { x: "15", y: "9", width: "4", height: "16", rx: "1", fill: col }), /* @__PURE__ */ React.createElement("rect", { x: "22", y: "5", width: "4", height: "20", rx: "1", fill: col, opacity: "0.7" }));
}
function AccountBadge({ accountSize, net, currency, onSave }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState("");
  const startEdit = () => {
    setVal(accountSize ?? "");
    setEditing(true);
  };
  const save = () => {
    const n = parseFloat(val);
    onSave(!isNaN(n) && n > 0 ? n : null);
    setEditing(false);
  };
  if (editing) {
    return /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1.5 rounded-lg px-2 py-1.5", style: { background: C.panel, border: `1px solid ${C.green}` } }, /* @__PURE__ */ React.createElement("span", { className: "text-xs", style: { color: C.dim } }, currency), /* @__PURE__ */ React.createElement(
      "input",
      {
        autoFocus: true,
        type: "number",
        value: val,
        placeholder: "10000",
        onChange: (e) => setVal(e.target.value),
        onKeyDown: (e) => {
          if (e.key === "Enter") save();
          if (e.key === "Escape") setEditing(false);
        },
        style: { ...mono, background: "transparent", border: "none", outline: "none", color: C.text, width: 90, fontSize: 14 }
      }
    ), /* @__PURE__ */ React.createElement("button", { onClick: save, className: "text-xs font-bold px-2 py-1 rounded", style: { background: C.green, color: "#06281A" } }, "Set"));
  }
  const balance = accountSize > 0 ? accountSize + net : null;
  return /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: startEdit,
      className: "text-left rounded-lg px-3 py-1.5",
      title: "Click to edit account size",
      style: { background: C.panel, border: `1px solid ${C.border}` }
    },
    /* @__PURE__ */ React.createElement("div", { className: "text-xs uppercase", style: { color: C.faint, letterSpacing: "0.1em" } }, accountSize > 0 ? "Balance" : "Account size"),
    accountSize > 0 ? /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "text-sm font-bold", style: { ...mono, color: C.text } }, fmt(balance, currency)), /* @__PURE__ */ React.createElement("span", { className: "text-xs ml-1.5", style: { color: C.faint } }, "of ", fmt(accountSize, currency))) : /* @__PURE__ */ React.createElement("div", { className: "text-sm font-semibold", style: { color: C.green } }, "+ Set it")
  );
}
function Journal({ trades, currency, onDelete, showForm, setShowForm, onAdd }) {
  const recent = [...trades].reverse();
  return /* @__PURE__ */ React.createElement("div", null, showForm && /* @__PURE__ */ React.createElement(TradeForm, { onAdd, onCancel: () => setShowForm(false), existing: trades }), trades.length === 0 && !showForm ? /* @__PURE__ */ React.createElement("div", { className: "text-center py-20 rounded-xl", style: { border: `1px dashed ${C.border}` } }, /* @__PURE__ */ React.createElement("div", { className: "text-3xl mb-2" }, "\u{1F4D2}"), /* @__PURE__ */ React.createElement("div", { className: "font-semibold mb-1" }, "Your book is empty"), /* @__PURE__ */ React.createElement("div", { className: "text-sm mb-5", style: { color: C.dim } }, "Log your first trade \u2014 it takes about 20 seconds."), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setShowForm(true),
      className: "px-5 py-2.5 rounded-lg font-bold text-sm",
      style: { background: C.green, color: "#06281A" }
    },
    "+ Log trade"
  )) : /* @__PURE__ */ React.createElement("div", { className: "space-y-2 pb-24" }, recent.map((t) => /* @__PURE__ */ React.createElement(TradeRow, { key: t.id, t, currency, onDelete }))));
}
function TradeRow({ t, currency, onDelete }) {
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(null);
  const pnl = pnlOf(t);
  const win = pnl >= 0;
  const r = rMultiple(t);
  const rr = plannedRR(t);
  const emo = EMOTIONS.find((e) => e.name === t.emotion);
  const imgs = t.images || [];
  return /* @__PURE__ */ React.createElement("div", { className: "rounded-lg overflow-hidden", style: { background: C.panel, border: `1px solid ${C.border}`, borderLeft: `3px solid ${win ? C.green : C.red}` } }, /* @__PURE__ */ React.createElement("button", { onClick: () => setOpen(!open), className: "w-full text-left px-4 py-3 flex items-center justify-between gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3 min-w-0" }, /* @__PURE__ */ React.createElement("span", { className: "font-bold", style: mono }, t.ticker), /* @__PURE__ */ React.createElement(
    "span",
    {
      className: "text-xs px-1.5 py-0.5 rounded font-semibold",
      style: { background: t.direction === "Long" ? C.greenDim : C.redDim, color: t.direction === "Long" ? C.green : C.red }
    },
    t.direction.toUpperCase()
  ), t.strategy && /* @__PURE__ */ React.createElement("span", { className: "text-xs truncate", style: { color: C.dim } }, t.strategy), imgs.length > 0 && /* @__PURE__ */ React.createElement("span", { className: "text-xs", style: { color: C.faint }, title: `${imgs.length} screenshot${imgs.length > 1 ? "s" : ""}` }, "\u25A6 ", imgs.length)), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3 shrink-0" }, emo && /* @__PURE__ */ React.createElement("span", { className: "text-xs px-2 py-0.5 rounded-full", style: { border: `1px solid ${emo.color}55`, color: emo.color } }, emo.name), r !== null && /* @__PURE__ */ React.createElement(
    "span",
    {
      className: "text-xs font-bold px-1.5 py-0.5 rounded",
      title: "Result in R multiples (profit \xF7 amount risked)",
      style: { ...mono, background: r >= 0 ? C.greenDim : C.redDim, color: r >= 0 ? C.green : C.red }
    },
    r >= 0 ? "+" : "",
    r.toFixed(1),
    "R"
  ), /* @__PURE__ */ React.createElement("span", { className: "font-bold text-sm", style: { ...mono, color: win ? C.green : C.red } }, win ? "+" : "", fmt(pnl, currency)))), open && /* @__PURE__ */ React.createElement("div", { className: "px-4 pb-3 text-sm grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2", style: { color: C.dim, borderTop: `1px solid ${C.border}` } }, /* @__PURE__ */ React.createElement(Detail, { label: "Date", value: t.date }), /* @__PURE__ */ React.createElement(Detail, { label: "Entry", value: t.entry, monoVal: true }), /* @__PURE__ */ React.createElement(Detail, { label: "Exit", value: t.exit, monoVal: true }), /* @__PURE__ */ React.createElement(Detail, { label: "Shares", value: t.shares, monoVal: true }), typeof t.stop === "number" && /* @__PURE__ */ React.createElement(Detail, { label: "Stop loss", value: t.stop, monoVal: true }), typeof t.target === "number" && /* @__PURE__ */ React.createElement(Detail, { label: "Target", value: t.target, monoVal: true }), rr !== null && /* @__PURE__ */ React.createElement(Detail, { label: "Planned R:R", value: `1 : ${rr.toFixed(1)}`, monoVal: true }), typeof t.stop === "number" && /* @__PURE__ */ React.createElement(Detail, { label: "Risked", value: fmt(riskPerShare(t) * t.shares, currency), monoVal: true }), t.notes && /* @__PURE__ */ React.createElement("div", { className: "col-span-2 sm:col-span-4 pt-1" }, /* @__PURE__ */ React.createElement("span", { className: "text-xs uppercase", style: { color: C.faint } }, "Notes \xB7 "), t.notes), imgs.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "col-span-2 sm:col-span-4 pt-1" }, /* @__PURE__ */ React.createElement("div", { className: "text-xs uppercase mb-1", style: { color: C.faint } }, "Screenshots"), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-2" }, imgs.map((src, i) => /* @__PURE__ */ React.createElement(
    "img",
    {
      key: i,
      src,
      alt: `chart ${i + 1}`,
      onClick: () => setZoom(src),
      style: { width: 88, height: 88, objectFit: "cover", borderRadius: 8, border: `1px solid ${C.border}`, cursor: "zoom-in" }
    }
  )))), /* @__PURE__ */ React.createElement("div", { className: "col-span-2 sm:col-span-4" }, /* @__PURE__ */ React.createElement("button", { onClick: () => onDelete(t.id), className: "text-xs mt-1", style: { color: C.red } }, "Delete trade"))), zoom && /* @__PURE__ */ React.createElement(
    "div",
    {
      onClick: () => setZoom(null),
      className: "fixed inset-0 flex items-center justify-center p-4",
      style: { background: "rgba(0,0,0,0.85)", zIndex: 50, cursor: "zoom-out" }
    },
    /* @__PURE__ */ React.createElement("img", { src: zoom, alt: "chart full size", style: { maxWidth: "100%", maxHeight: "100%", borderRadius: 10, border: `1px solid ${C.border}` } })
  ));
}
function Detail({ label, value, monoVal }) {
  return /* @__PURE__ */ React.createElement("div", { className: "pt-2" }, /* @__PURE__ */ React.createElement("div", { className: "text-xs uppercase", style: { color: C.faint, letterSpacing: "0.08em" } }, label), /* @__PURE__ */ React.createElement("div", { style: monoVal ? { ...mono, color: C.text } : { color: C.text } }, value));
}
function TradeForm({ onAdd, onCancel, existing }) {
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const [f, setF] = useState({ date: today, ticker: "", direction: "Long", entry: "", exit: "", shares: "", stop: "", target: "", strategy: "", emotion: "Calm", notes: "", images: [] });
  const [err, setErr] = useState("");
  const [imgErr, setImgErr] = useState("");
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const MAX_IMG = 6;
  const addImages = (fileList) => {
    setImgErr("");
    const files = Array.from(fileList).filter((fl) => fl.type.startsWith("image/"));
    if (files.length === 0) return;
    const room = MAX_IMG - f.images.length;
    if (room <= 0) {
      setImgErr(`Up to ${MAX_IMG} images per trade.`);
      return;
    }
    files.slice(0, room).forEach((file) => {
      if (file.size > 4 * 1024 * 1024) {
        setImgErr("Each image must be under 4MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => setF((p) => ({ ...p, images: [...p.images, ev.target.result] }));
      reader.readAsDataURL(file);
    });
  };
  const removeImage = (idx) => setF((p) => ({ ...p, images: p.images.filter((_, i) => i !== idx) }));
  const pastStrategies = [...new Set(existing.map((t) => t.strategy).filter(Boolean))].slice(-6);
  const livePnl = (() => {
    const e = parseFloat(f.entry), x = parseFloat(f.exit), s = parseFloat(f.shares);
    if ([e, x, s].some(isNaN)) return null;
    return pnlOf({ direction: f.direction, entry: e, exit: x, shares: s });
  })();
  const liveRR = (() => {
    const e = parseFloat(f.entry), st = parseFloat(f.stop), tg = parseFloat(f.target);
    if ([e, st, tg].some(isNaN)) return null;
    return plannedRR({ entry: e, stop: st, target: tg });
  })();
  const stopWrongSide = (() => {
    const e = parseFloat(f.entry), st = parseFloat(f.stop);
    if ([e, st].some(isNaN)) return false;
    return f.direction === "Long" ? st >= e : st <= e;
  })();
  const submit = () => {
    const e = parseFloat(f.entry), x = parseFloat(f.exit), s = parseFloat(f.shares);
    const st = parseFloat(f.stop), tg = parseFloat(f.target);
    if (!f.ticker.trim()) return setErr("Add a ticker, e.g. AAPL.");
    if ([e, x, s].some(isNaN) || s <= 0) return setErr("Entry, exit and shares all need numbers.");
    onAdd({
      ...f,
      ticker: f.ticker.trim().toUpperCase(),
      entry: e,
      exit: x,
      shares: s,
      stop: isNaN(st) ? null : st,
      target: isNaN(tg) ? null : tg
    });
  };
  const inputStyle = {
    background: C.panel2,
    border: `1px solid ${C.border}`,
    color: C.text,
    borderRadius: 8,
    padding: "9px 12px",
    width: "100%",
    outline: "none",
    fontSize: 14
  };
  const labelStyle = { fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: C.dim, marginBottom: 4, display: "block" };
  return /* @__PURE__ */ React.createElement("div", { className: "rounded-xl p-4 sm:p-5 mb-5", style: { background: C.panel, border: `1px solid ${C.border}` } }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between mb-4 flex-wrap gap-2" }, /* @__PURE__ */ React.createElement("div", { className: "font-bold" }, "Log a trade"), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2" }, liveRR !== null && /* @__PURE__ */ React.createElement(
    "div",
    {
      className: "text-sm font-bold px-3 py-1 rounded-full",
      title: "Planned risk : reward",
      style: { ...mono, background: liveRR >= 2 ? C.greenDim : liveRR >= 1 ? "rgba(201,162,39,0.12)" : C.redDim, color: liveRR >= 2 ? C.green : liveRR >= 1 ? "#C9A227" : C.red }
    },
    "1 : ",
    liveRR.toFixed(1),
    " R:R"
  ), livePnl !== null && /* @__PURE__ */ React.createElement("div", { className: "text-sm font-bold px-3 py-1 rounded-full", style: { ...mono, background: livePnl >= 0 ? C.greenDim : C.redDim, color: livePnl >= 0 ? C.green : C.red } }, livePnl >= 0 ? "+" : "", livePnl.toFixed(2)))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-3" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { style: labelStyle }, "Ticker"), /* @__PURE__ */ React.createElement("input", { style: { ...inputStyle, ...mono, textTransform: "uppercase" }, placeholder: "TSLA", value: f.ticker, onChange: (e) => set("ticker", e.target.value) })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { style: labelStyle }, "Date"), /* @__PURE__ */ React.createElement("input", { type: "date", style: inputStyle, value: f.date, onChange: (e) => set("date", e.target.value) })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { style: labelStyle }, "Direction"), /* @__PURE__ */ React.createElement("div", { className: "flex rounded-lg overflow-hidden", style: { border: `1px solid ${C.border}` } }, ["Long", "Short"].map((d) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: d,
      onClick: () => set("direction", d),
      className: "flex-1 py-2 text-sm font-semibold",
      style: { background: f.direction === d ? d === "Long" ? C.greenDim : C.redDim : C.panel2, color: f.direction === d ? d === "Long" ? C.green : C.red : C.dim }
    },
    d
  )))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { style: labelStyle }, "Shares"), /* @__PURE__ */ React.createElement("input", { type: "number", style: { ...inputStyle, ...mono }, placeholder: "100", value: f.shares, onChange: (e) => set("shares", e.target.value) })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { style: labelStyle }, "Entry price"), /* @__PURE__ */ React.createElement("input", { type: "number", style: { ...inputStyle, ...mono }, placeholder: "184.20", value: f.entry, onChange: (e) => set("entry", e.target.value) })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { style: labelStyle }, "Exit price"), /* @__PURE__ */ React.createElement("input", { type: "number", style: { ...inputStyle, ...mono }, placeholder: "188.95", value: f.exit, onChange: (e) => set("exit", e.target.value) })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { style: labelStyle }, "Stop loss"), /* @__PURE__ */ React.createElement("input", { type: "number", style: { ...inputStyle, ...mono, borderColor: stopWrongSide ? C.red : C.border }, placeholder: "182.00", value: f.stop, onChange: (e) => set("stop", e.target.value) }), stopWrongSide && /* @__PURE__ */ React.createElement("div", { className: "text-xs mt-1", style: { color: C.red } }, "Stop is on the wrong side of entry for a ", f.direction.toLowerCase(), ".")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { style: labelStyle }, "Target"), /* @__PURE__ */ React.createElement("input", { type: "number", style: { ...inputStyle, ...mono }, placeholder: "190.00", value: f.target, onChange: (e) => set("target", e.target.value) })), /* @__PURE__ */ React.createElement("div", { className: "col-span-2" }, /* @__PURE__ */ React.createElement("label", { style: labelStyle }, "Strategy / setup"), /* @__PURE__ */ React.createElement("input", { style: inputStyle, placeholder: "e.g. Breakout, Earnings gap, VWAP bounce", value: f.strategy, onChange: (e) => set("strategy", e.target.value) }), pastStrategies.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1.5 mt-2" }, pastStrategies.map((s) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: s,
      onClick: () => set("strategy", s),
      className: "text-xs px-2 py-0.5 rounded-full",
      style: { border: `1px solid ${C.border}`, color: C.dim, background: C.panel2 }
    },
    s
  ))))), /* @__PURE__ */ React.createElement("div", { className: "mt-4" }, /* @__PURE__ */ React.createElement("label", { style: labelStyle }, "How did you feel going in?"), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-2" }, EMOTIONS.map((e) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: e.name,
      onClick: () => set("emotion", e.name),
      className: "text-sm px-3 py-1.5 rounded-full font-semibold",
      style: {
        border: `1px solid ${f.emotion === e.name ? e.color : C.border}`,
        color: f.emotion === e.name ? e.color : C.dim,
        background: f.emotion === e.name ? `${e.color}1A` : C.panel2
      }
    },
    e.name
  )))), /* @__PURE__ */ React.createElement("div", { className: "mt-4" }, /* @__PURE__ */ React.createElement("label", { style: labelStyle }, "Notes \u2014 what went right / wrong?"), /* @__PURE__ */ React.createElement("textarea", { rows: 2, style: { ...inputStyle, resize: "vertical" }, placeholder: "Entered late, chased the move\u2026", value: f.notes, onChange: (e) => set("notes", e.target.value) })), /* @__PURE__ */ React.createElement("div", { className: "mt-4" }, /* @__PURE__ */ React.createElement("label", { style: labelStyle }, "Chart screenshots ", /* @__PURE__ */ React.createElement("span", { style: { textTransform: "none", color: C.faint } }, "(optional \xB7 up to ", MAX_IMG, ")")), /* @__PURE__ */ React.createElement(
    "label",
    {
      onDragOver: (e) => {
        e.preventDefault();
      },
      onDrop: (e) => {
        e.preventDefault();
        addImages(e.dataTransfer.files);
      },
      className: "block rounded-lg cursor-pointer text-center",
      style: { border: `1px dashed ${C.border}`, background: C.panel2, padding: "16px 12px" }
    },
    /* @__PURE__ */ React.createElement(
      "input",
      {
        type: "file",
        accept: "image/*",
        multiple: true,
        style: { display: "none" },
        onChange: (e) => {
          addImages(e.target.files);
          e.target.value = "";
        }
      }
    ),
    /* @__PURE__ */ React.createElement("div", { className: "text-sm", style: { color: C.dim } }, /* @__PURE__ */ React.createElement("span", { style: { color: C.green, fontWeight: 600 } }, "Tap to add"), " or drag screenshots here"),
    /* @__PURE__ */ React.createElement("div", { className: "text-xs mt-0.5", style: { color: C.faint } }, "PNG or JPG of your entry/exit chart")
  ), imgErr && /* @__PURE__ */ React.createElement("div", { className: "text-xs mt-1", style: { color: C.red } }, imgErr), f.images.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-2 mt-2" }, f.images.map((src, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "relative", style: { width: 76, height: 76 } }, /* @__PURE__ */ React.createElement("img", { src, alt: `screenshot ${i + 1}`, style: { width: "100%", height: "100%", objectFit: "cover", borderRadius: 8, border: `1px solid ${C.border}` } }), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => removeImage(i),
      title: "Remove",
      className: "absolute flex items-center justify-center",
      style: { top: -6, right: -6, width: 20, height: 20, borderRadius: "50%", background: C.red, color: "#fff", fontSize: 12, lineHeight: 1, border: "none" }
    },
    "\xD7"
  ))))), err && /* @__PURE__ */ React.createElement("div", { className: "mt-3 text-sm", style: { color: C.red } }, err), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 mt-4" }, /* @__PURE__ */ React.createElement("button", { onClick: submit, className: "px-5 py-2.5 rounded-lg font-bold text-sm", style: { background: C.green, color: "#06281A" } }, "Save trade"), /* @__PURE__ */ React.createElement("button", { onClick: onCancel, className: "px-4 py-2.5 rounded-lg text-sm", style: { color: C.dim, border: `1px solid ${C.border}` } }, "Cancel")));
}
function buildStats(trades) {
  const withPnl = trades.map((t) => ({ ...t, pnl: pnlOf(t) }));
  const wins = withPnl.filter((t) => t.pnl > 0);
  const losses = withPnl.filter((t) => t.pnl < 0);
  const net = withPnl.reduce((a, t) => a + t.pnl, 0);
  const grossWin = wins.reduce((a, t) => a + t.pnl, 0);
  const grossLoss = Math.abs(losses.reduce((a, t) => a + t.pnl, 0));
  let cum = 0;
  const equity = withPnl.map((t, i) => {
    cum += t.pnl;
    return { i: i + 1, label: t.ticker, equity: +cum.toFixed(2) };
  });
  const groupBy = (key) => {
    const m = {};
    withPnl.forEach((t) => {
      const k = t[key] || "Untagged";
      if (!m[k]) m[k] = { name: k, pnl: 0, n: 0, wins: 0 };
      m[k].pnl += t.pnl;
      m[k].n += 1;
      if (t.pnl > 0) m[k].wins += 1;
    });
    return Object.values(m).map((g) => ({ ...g, pnl: +g.pnl.toFixed(2), winRate: g.n ? Math.round(g.wins / g.n * 100) : 0 }));
  };
  let streak = 0;
  for (let i = withPnl.length - 1; i >= 0; i--) {
    const w = withPnl[i].pnl > 0;
    if (streak === 0) streak = w ? 1 : -1;
    else if (streak > 0 === w) streak += w ? 1 : -1;
    else break;
  }
  const rTrades = withPnl.map((t) => rMultiple(t)).filter((r) => r !== null && isFinite(r));
  const avgR = rTrades.length ? rTrades.reduce((a, r) => a + r, 0) / rTrades.length : null;
  const rrTrades = withPnl.map((t) => plannedRR(t)).filter((r) => r !== null && isFinite(r));
  const avgPlannedRR = rrTrades.length ? rrTrades.reduce((a, r) => a + r, 0) / rrTrades.length : null;
  return {
    n: withPnl.length,
    net: +net.toFixed(2),
    winRate: withPnl.length ? Math.round(wins.length / withPnl.length * 100) : 0,
    profitFactor: grossLoss > 0 ? +(grossWin / grossLoss).toFixed(2) : grossWin > 0 ? Infinity : 0,
    avgWin: wins.length ? grossWin / wins.length : 0,
    avgLoss: losses.length ? grossLoss / losses.length : 0,
    biggestWin: wins.length ? Math.max(...wins.map((t) => t.pnl)) : 0,
    biggestLoss: losses.length ? Math.min(...losses.map((t) => t.pnl)) : 0,
    equity,
    byStrategy: groupBy("strategy").sort((a, b) => b.pnl - a.pnl),
    byEmotion: groupBy("emotion").sort((a, b) => b.pnl - a.pnl),
    streak,
    avgR,
    avgPlannedRR,
    rCount: rTrades.length
  };
}
function Dashboard({ stats, trades, currency }) {
  if (trades.length === 0) {
    return /* @__PURE__ */ React.createElement(Empty, { msg: "Log a few trades and your dashboard will light up here." });
  }
  const pf = stats.profitFactor === Infinity ? "\u221E" : stats.profitFactor;
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-5 pb-10" }, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-3" }, /* @__PURE__ */ React.createElement(Stat, { label: "Win rate", value: `${stats.winRate}%`, good: stats.winRate >= 50 }), /* @__PURE__ */ React.createElement(Stat, { label: "Profit factor", value: pf, good: stats.profitFactor >= 1, hint: "gross wins \xF7 gross losses" }), /* @__PURE__ */ React.createElement(Stat, { label: "Avg win", value: fmt(stats.avgWin, currency), good: true }), /* @__PURE__ */ React.createElement(Stat, { label: "Avg loss", value: fmt(-stats.avgLoss, currency), good: false }), stats.avgR !== null && /* @__PURE__ */ React.createElement(
    Stat,
    {
      label: "Avg R",
      value: `${stats.avgR >= 0 ? "+" : ""}${stats.avgR.toFixed(2)}R`,
      good: stats.avgR >= 0,
      hint: "average result per unit of risk (needs stop loss logged)"
    }
  ), stats.avgPlannedRR !== null && /* @__PURE__ */ React.createElement(
    Stat,
    {
      label: "Avg planned R:R",
      value: `1:${stats.avgPlannedRR.toFixed(1)}`,
      good: stats.avgPlannedRR >= 1.5,
      hint: "average reward you plan per unit risked (needs stop + target)"
    }
  )), /* @__PURE__ */ React.createElement(Panel, { title: "Equity curve", sub: "Cumulative profit, trade by trade" }, /* @__PURE__ */ React.createElement("div", { style: { height: 220 } }, /* @__PURE__ */ React.createElement(ResponsiveContainer, null, /* @__PURE__ */ React.createElement(AreaChart, { data: stats.equity, margin: { top: 8, right: 8, left: 0, bottom: 0 } }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement("linearGradient", { id: "eqGreen", x1: "0", y1: "0", x2: "0", y2: "1" }, /* @__PURE__ */ React.createElement("stop", { offset: "0%", stopColor: C.green, stopOpacity: 0.35 }), /* @__PURE__ */ React.createElement("stop", { offset: "100%", stopColor: C.green, stopOpacity: 0 }))), /* @__PURE__ */ React.createElement(CartesianGrid, { stroke: C.border, strokeDasharray: "3 6", vertical: false }), /* @__PURE__ */ React.createElement(XAxis, { dataKey: "i", stroke: C.faint, tick: { fontSize: 11 } }), /* @__PURE__ */ React.createElement(YAxis, { stroke: C.faint, tick: { fontSize: 11 }, width: 50 }), /* @__PURE__ */ React.createElement(
    Tooltip,
    {
      contentStyle: { background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8 },
      labelFormatter: (i) => `Trade #${i}`,
      formatter: (v) => [fmt(v, currency), "Equity"]
    }
  ), /* @__PURE__ */ React.createElement(ReferenceLine, { y: 0, stroke: C.faint }), /* @__PURE__ */ React.createElement(Area, { type: "monotone", dataKey: "equity", stroke: C.green, strokeWidth: 2, fill: "url(#eqGreen)" }))))), /* @__PURE__ */ React.createElement(Panel, { title: "P/L by strategy", sub: "Which setups actually pay you" }, /* @__PURE__ */ React.createElement(GroupBars, { data: stats.byStrategy, currency })), /* @__PURE__ */ React.createElement(Panel, { title: "P/L by emotion", sub: "What your headspace costs (or earns) you" }, /* @__PURE__ */ React.createElement(GroupBars, { data: stats.byEmotion, currency, emotion: true })));
}
function GroupBars({ data, currency, emotion }) {
  return /* @__PURE__ */ React.createElement("div", { style: { height: Math.max(120, data.length * 44) } }, /* @__PURE__ */ React.createElement(ResponsiveContainer, null, /* @__PURE__ */ React.createElement(BarChart, { data, layout: "vertical", margin: { top: 0, right: 16, left: 8, bottom: 0 } }, /* @__PURE__ */ React.createElement(XAxis, { type: "number", stroke: C.faint, tick: { fontSize: 11 } }), /* @__PURE__ */ React.createElement(YAxis, { type: "category", dataKey: "name", stroke: C.faint, tick: { fontSize: 12, fill: C.dim }, width: 90 }), /* @__PURE__ */ React.createElement(
    Tooltip,
    {
      contentStyle: { background: C.panel2, border: `1px solid ${C.border}`, borderRadius: 8 },
      formatter: (v, _n, p) => [`${fmt(v, currency)} \xB7 ${p.payload.winRate}% win \xB7 ${p.payload.n} trades`, p.payload.name]
    }
  ), /* @__PURE__ */ React.createElement(ReferenceLine, { x: 0, stroke: C.faint }), /* @__PURE__ */ React.createElement(Bar, { dataKey: "pnl", radius: [0, 4, 4, 0], barSize: 18 }, data.map((d, i) => {
    const emoCol = emotion ? (EMOTIONS.find((e) => e.name === d.name) || {}).color : null;
    return /* @__PURE__ */ React.createElement(Cell, { key: i, fill: d.pnl >= 0 ? emoCol || C.green : C.red, fillOpacity: 0.9 });
  })))));
}
function Stat({ label, value, good, hint }) {
  return /* @__PURE__ */ React.createElement("div", { className: "rounded-xl p-3", style: { background: C.panel, border: `1px solid ${C.border}` }, title: hint }, /* @__PURE__ */ React.createElement("div", { className: "text-xs uppercase mb-1", style: { color: C.faint, letterSpacing: "0.08em" } }, label), /* @__PURE__ */ React.createElement("div", { className: "text-lg font-bold", style: { ...mono, color: good ? C.green : C.red } }, value));
}
function Panel({ title, sub, children }) {
  return /* @__PURE__ */ React.createElement("div", { className: "rounded-xl p-4", style: { background: C.panel, border: `1px solid ${C.border}` } }, /* @__PURE__ */ React.createElement("div", { className: "mb-3" }, /* @__PURE__ */ React.createElement("div", { className: "font-bold" }, title), sub && /* @__PURE__ */ React.createElement("div", { className: "text-xs", style: { color: C.faint } }, sub)), children);
}
function Empty({ msg }) {
  return /* @__PURE__ */ React.createElement("div", { className: "text-center py-20 rounded-xl", style: { border: `1px dashed ${C.border}`, color: C.dim } }, msg);
}
const NOTE_PATTERNS = [
  {
    key: "patience",
    test: /(didn'?t|did not|never|no)\s+(wait|confirm)|confirmation|jump(ed)? in|too early|rushed|impatien|premature/i,
    title: "Patience keeps coming up",
    advice: "Your own notes say it: you're entering before the setup confirms. Make 'wait for confirmation' a written rule \u2014 no candle close, no click."
  },
  {
    key: "chasing",
    test: /chas(ed|ing)|fomo|late entry|entered late|missed the move|bought the top|already ran/i,
    title: "You're chasing moves",
    advice: "Chasing means paying the worst price for someone else's idea. If you missed the entry, the trade is gone \u2014 there's always another setup."
  },
  {
    key: "stops",
    test: /(moved|removed|widened|pulled|no|without|ignored|cancelled?)\s+(my\s+)?stop|stop\s*loss\s*(moved|removed|hit hard)/i,
    title: "Stop-loss discipline is slipping",
    advice: "Notes mention messing with stops. A stop moved once will be moved again. Set it at entry and treat it as untouchable."
  },
  {
    key: "earlyExit",
    test: /(sold|exited|took profit|closed)\s+(too\s+)?early|paper hand|cut (the )?winner|left (money|profit)/i,
    title: "Cutting winners early",
    advice: "You keep noting early exits on good trades. Decide your target before entry and let the trade reach it \u2014 or trail a stop instead of guessing."
  },
  {
    key: "rules",
    test: /broke (my )?rules?|didn'?t follow|off plan|no plan|against (my )?plan|ignored (my )?(plan|rules)/i,
    title: "Trading off-plan",
    advice: "Several notes admit to breaking your own rules. The plan only protects you if it's followed on the trades where it's hardest to."
  },
  {
    key: "oversize",
    test: /too (big|much size|heavy)|over\s*siz(ed|ing)|position too|risked too much|all in/i,
    title: "Sizing too big",
    advice: "Your notes flag oversized positions. Big size turns small mistakes into account damage \u2014 fix the size and the emotions calm down with it."
  },
  {
    key: "revenge",
    test: /revenge|get it back|make it back|win it back|angry|tilted|tilt\b/i,
    title: "Revenge trading showing up in notes",
    advice: "Trading to win back a loss is how one red trade becomes five. After a loss that stings, your only job is to walk away for a set time."
  },
  {
    key: "overtrading",
    test: /over\s*trad(ed|ing)|too many trades|bored|boredom|forcing|forced (a |the )?trade/i,
    title: "Forcing trades",
    advice: "Boredom and forcing appear in your notes. No setup means no trade \u2014 sitting on your hands is a position too."
  }
];
function analyseNotes(trades) {
  const found = [];
  for (const p of NOTE_PATTERNS) {
    const hits = trades.filter((t) => t.notes && p.test.test(t.notes));
    if (hits.length > 0) {
      const tickers = [...new Set(hits.map((h) => h.ticker))].slice(0, 4).join(", ");
      const lost = hits.reduce((a, t) => a + Math.min(pnlOf(t), 0), 0);
      found.push({ ...p, count: hits.length, tickers, lost });
    }
  }
  return found.sort((a, b) => b.count - a.count);
}
const PATTERN_RULES = {
  patience: "no entries until the setup confirms \u2014 write down what confirmation looks like before you click",
  chasing: "if the entry is gone, the trade is gone \u2014 never buy something that's already made the move",
  stops: "set the stop at entry and treat it as untouchable",
  earlyExit: "pick the target before entry, then let the trade reach it or stop out \u2014 no in-between exits",
  rules: "read your written rules before every single entry and tick them off",
  oversize: "cap risk at 1% of your account per trade, no exceptions",
  revenge: "after any losing trade, 30 minutes away from the screen before the next one",
  overtrading: "maximum 3 trades a day \u2014 no setup means no trade"
};
function buildOverview(stats, noteFindings, currency) {
  const s = [];
  const pf = stats.profitFactor === Infinity ? "no losses yet" : `profit factor ${stats.profitFactor}`;
  s.push(`Across ${stats.n} trades you're ${stats.net >= 0 ? "up" : "down"} ${fmt(Math.abs(stats.net), currency)} with a ${stats.winRate}% win rate and ${pf}.`);
  const topPattern = noteFindings[0];
  const worstEmo = [...stats.byEmotion].sort((a, b) => a.pnl - b.pnl)[0];
  let fixKey = null;
  if (topPattern && topPattern.count >= 2) {
    s.push(`The biggest thing to fix is in your own notes: ${topPattern.title.toLowerCase()} \u2014 it shows up in ${topPattern.count} trades${topPattern.lost < 0 ? ` and cost you ${fmt(Math.abs(topPattern.lost), currency)}` : ""}.`);
    fixKey = topPattern.key;
  } else if (worstEmo && worstEmo.pnl < 0 && worstEmo.n >= 2) {
    s.push(`The biggest leak is trading while ${worstEmo.name.toLowerCase()}: those ${worstEmo.n} trades are down ${fmt(Math.abs(worstEmo.pnl), currency)} at a ${worstEmo.winRate}% win rate.`);
    fixKey = worstEmo.name === "Revenge" ? "revenge" : worstEmo.name === "FOMO" ? "chasing" : null;
  } else if (stats.avgLoss > stats.avgWin && stats.n >= 5) {
    s.push(`The biggest thing to fix is exit discipline: your average loss (${fmt(stats.avgLoss, currency)}) is bigger than your average win (${fmt(stats.avgWin, currency)}).`);
    fixKey = "stops";
  }
  const bestStrat = stats.byStrategy[0];
  const bestEmo = stats.byEmotion[0];
  if (bestStrat && bestStrat.pnl > 0 && bestStrat.name !== "Untagged") {
    s.push(`Your strength is the ${bestStrat.name} setup \u2014 ${fmt(bestStrat.pnl, currency)} over ${bestStrat.n} trades. Keep leaning on it.`);
  } else if (bestEmo && bestEmo.pnl > 0) {
    s.push(`Your strength is trading ${bestEmo.name.toLowerCase()} \u2014 those trades are up ${fmt(bestEmo.pnl, currency)}. Protect that headspace.`);
  } else if (stats.avgPlannedRR !== null && stats.avgPlannedRR >= 1.5) {
    s.push(`Your strength is planning \u2014 averaging 1:${stats.avgPlannedRR.toFixed(1)} risk to reward keeps the maths on your side.`);
  }
  const rule = fixKey && PATTERN_RULES[fixKey] ? PATTERN_RULES[fixKey] : "log every trade with honest notes, especially the losers \u2014 that's where next month's edge is hiding";
  s.push(`Rule for next week: ${rule}.`);
  return s.join(" ");
}
function Review({ stats, trades, currency }) {
  if (stats.n === 0) return /* @__PURE__ */ React.createElement(Empty, { msg: "Once you've logged trades, this tab tells you exactly what to work on." });
  const insights = [];
  if (stats.n < 10) {
    insights.push({ tone: "info", title: "Small sample so far", body: `You've logged ${stats.n} trade${stats.n === 1 ? "" : "s"}. Stats get meaningful around 20\u201330 \u2014 keep logging every trade, especially the ugly ones.` });
  }
  if (stats.profitFactor >= 1.5) {
    insights.push({ tone: "good", title: "Your edge is real", body: `Profit factor of ${stats.profitFactor} means you make ${currency}${stats.profitFactor} for every ${currency}1 you lose. Protect this \u2014 don't change what's working.` });
  } else if (stats.profitFactor < 1 && stats.n >= 5) {
    insights.push({ tone: "bad", title: "Currently paying the market", body: `Profit factor is ${stats.profitFactor} \u2014 losses outweigh wins overall. The breakdowns below show where it's leaking.` });
  }
  if (stats.avgLoss > stats.avgWin && stats.n >= 5) {
    insights.push({ tone: "bad", title: "Losers run bigger than winners", body: `Your average loss (${fmt(stats.avgLoss, currency)}) is larger than your average win (${fmt(stats.avgWin, currency)}). Classic sign of cutting winners early and letting losers breathe. Tighten the exit plan before entry.` });
  } else if (stats.avgWin > stats.avgLoss * 1.5 && stats.n >= 5) {
    insights.push({ tone: "good", title: "Strong risk/reward discipline", body: `Average win is ${(stats.avgWin / Math.max(stats.avgLoss, 0.01)).toFixed(1)}\xD7 your average loss. Even a sub-50% win rate stays profitable with this shape.` });
  }
  const worstEmo = [...stats.byEmotion].sort((a, b) => a.pnl - b.pnl)[0];
  const bestEmo = stats.byEmotion[0];
  if (worstEmo && worstEmo.pnl < 0 && worstEmo.n >= 2) {
    insights.push({ tone: "bad", title: `"${worstEmo.name}" trades are costing you`, body: `Trades tagged ${worstEmo.name} are down ${fmt(worstEmo.pnl, currency)} across ${worstEmo.n} trades (${worstEmo.winRate}% win rate). When you notice that feeling, that's your signal to step away, not size up.` });
  }
  if (bestEmo && bestEmo.pnl > 0 && worstEmo && bestEmo.name !== worstEmo.name) {
    insights.push({ tone: "good", title: `You trade best when ${bestEmo.name.toLowerCase()}`, body: `${bestEmo.name} trades: ${fmt(bestEmo.pnl, currency)} over ${bestEmo.n} trades at ${bestEmo.winRate}% win rate. Build your routine around getting into that state before you click buy.` });
  }
  const bestStrat = stats.byStrategy[0];
  const worstStrat = [...stats.byStrategy].sort((a, b) => a.pnl - b.pnl)[0];
  if (bestStrat && bestStrat.pnl > 0 && bestStrat.name !== "Untagged") {
    insights.push({ tone: "good", title: `${bestStrat.name} is your money-maker`, body: `${fmt(bestStrat.pnl, currency)} from ${bestStrat.n} trades. Consider focusing more size and attention here.` });
  }
  if (worstStrat && worstStrat.pnl < 0 && worstStrat.n >= 2 && worstStrat.name !== "Untagged") {
    insights.push({ tone: "bad", title: `${worstStrat.name} isn't working`, body: `Down ${fmt(worstStrat.pnl, currency)} over ${worstStrat.n} trades. Either refine the rules for this setup or bench it for now.` });
  }
  if (stats.avgPlannedRR !== null && stats.avgPlannedRR < 1.2 && stats.rCount >= 3) {
    insights.push({ tone: "bad", title: "Your planned R:R is too thin", body: `On average you're planning 1:${stats.avgPlannedRR.toFixed(1)} risk to reward. Below roughly 1:1.5 you need a very high win rate just to break even \u2014 look for trades where the target is at least 1.5\u20132\xD7 the distance to your stop, or skip them.` });
  } else if (stats.avgPlannedRR !== null && stats.avgPlannedRR >= 2 && stats.rCount >= 3) {
    insights.push({ tone: "good", title: "Strong R:R planning", body: `You're planning 1:${stats.avgPlannedRR.toFixed(1)} on average \u2014 that asymmetry means you can be wrong more than half the time and still grow the account. Keep being selective.` });
  }
  if (stats.avgR !== null && stats.rCount >= 5) {
    if (stats.avgR > 0) {
      insights.push({ tone: "good", title: `You earn ${stats.avgR >= 0 ? "+" : ""}${stats.avgR.toFixed(2)}R per trade`, body: `For every unit you risk, you make ${stats.avgR.toFixed(2)} back on average across ${stats.rCount} stop-logged trades. That's your edge in its purest form \u2014 sizing consistently off your stop lets it compound.` });
    } else {
      insights.push({ tone: "bad", title: `Losing ${stats.avgR.toFixed(2)}R per trade`, body: `Across ${stats.rCount} stop-logged trades you lose money per unit risked. Check whether you're actually exiting at your stop, or letting trades run past it \u2014 the journal rows show planned vs actual.` });
    }
  }
  if (stats.streak <= -3) {
    insights.push({ tone: "bad", title: `${Math.abs(stats.streak)} losses in a row`, body: "Losing streaks are where accounts blow up \u2014 through revenge sizing, not the losses themselves. Drop your size or take a session off." });
  } else if (stats.streak >= 3) {
    insights.push({ tone: "good", title: `${stats.streak}-trade win streak`, body: "Nice run. Watch for overconfidence creeping into your sizing \u2014 keep following the same rules that built the streak." });
  }
  const noteFindings = analyseNotes(trades);
  const toneStyle = {
    good: { border: C.green, badge: "STRENGTH", badgeBg: C.greenDim, badgeCol: C.green },
    bad: { border: C.red, badge: "FIX THIS", badgeBg: C.redDim, badgeCol: C.red },
    info: { border: C.border, badge: "NOTE", badgeBg: C.panel2, badgeCol: C.dim }
  };
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-3 pb-10" }, /* @__PURE__ */ React.createElement("div", { className: "mb-1" }, /* @__PURE__ */ React.createElement("div", { className: "font-bold text-lg" }, "Your review"), /* @__PURE__ */ React.createElement("div", { className: "text-sm", style: { color: C.dim } }, "Straight talk from your own numbers \u2014 ", stats.n, " trades analysed.")), /* @__PURE__ */ React.createElement("div", { className: "rounded-xl p-4", style: { background: "linear-gradient(135deg, #151A21 0%, #17202A 100%)", border: `1px solid ${C.border}`, borderLeft: `3px solid ${stats.net >= 0 ? C.green : C.red}` } }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 mb-1.5" }, /* @__PURE__ */ React.createElement("span", { className: "text-xs font-bold px-2 py-0.5 rounded", style: { background: C.panel2, color: stats.net >= 0 ? C.green : C.red, letterSpacing: "0.06em" } }, "OVERVIEW"), /* @__PURE__ */ React.createElement("span", { className: "font-bold text-sm" }, "The short version")), /* @__PURE__ */ React.createElement("div", { className: "text-sm", style: { color: C.text, lineHeight: 1.65 } }, buildOverview(stats, noteFindings, currency))), insights.map((ins, i) => {
    const s = toneStyle[ins.tone];
    return /* @__PURE__ */ React.createElement("div", { key: i, className: "rounded-xl p-4", style: { background: C.panel, border: `1px solid ${C.border}`, borderLeft: `3px solid ${s.border}` } }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 mb-1.5" }, /* @__PURE__ */ React.createElement("span", { className: "text-xs font-bold px-2 py-0.5 rounded", style: { background: s.badgeBg, color: s.badgeCol, letterSpacing: "0.06em" } }, s.badge), /* @__PURE__ */ React.createElement("span", { className: "font-bold text-sm" }, ins.title)), /* @__PURE__ */ React.createElement("div", { className: "text-sm", style: { color: C.dim, lineHeight: 1.5 } }, ins.body));
  }), /* @__PURE__ */ React.createElement("div", { className: "pt-3" }, /* @__PURE__ */ React.createElement("div", { className: "font-bold text-lg" }, "From your own notes"), /* @__PURE__ */ React.createElement("div", { className: "text-sm", style: { color: C.dim } }, noteFindings.length > 0 ? "Patterns you've written about yourself \u2014 your journal is talking back." : "Write honest notes on each trade (what went right/wrong) and reminders will appear here.")), noteFindings.map((f) => /* @__PURE__ */ React.createElement("div", { key: f.key, className: "rounded-xl p-4", style: { background: C.panel, border: `1px solid ${C.border}`, borderLeft: `3px solid #C9A227` } }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 mb-1.5 flex-wrap" }, /* @__PURE__ */ React.createElement("span", { className: "text-xs font-bold px-2 py-0.5 rounded", style: { background: "rgba(201,162,39,0.12)", color: "#C9A227", letterSpacing: "0.06em" } }, "REMINDER"), /* @__PURE__ */ React.createElement("span", { className: "font-bold text-sm" }, f.title), /* @__PURE__ */ React.createElement("span", { className: "text-xs", style: { ...mono, color: C.faint } }, "\xD7", f.count, " ", f.count === 1 ? "trade" : "trades", " (", f.tickers, ")", f.lost < 0 ? ` \xB7 ${fmt(f.lost, currency)} on those` : "")), /* @__PURE__ */ React.createElement("div", { className: "text-sm", style: { color: C.dim, lineHeight: 1.5 } }, f.advice))));
}
ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(TradeJournal));
