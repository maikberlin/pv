import { useState } from "react";
export function S({ label, min, max, step, value, set, unit, color = "#3b82f6", note, help }) {
  const [sh, setSh] = useState(false);
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="mb-3">
      <div className="flex justify-between items-baseline mb-1">
        <span className="text-xs text-gray-400 flex items-center gap-1">
          {label}
          {help && (
            <button onClick={e => { e.stopPropagation(); setSh(!sh); }} className="text-blue-400 hover:text-blue-300">i</button>
          )}
        </span>
        <span className="text-sm font-bold" style={{ color }}>
          {step < 1 ? value.toFixed(step < 0.1 ? 2 : 1) : value.toLocaleString("de-DE")} {unit}
        </span>
      </div>
      {sh && <div className="bg-blue-900/30 border border-blue-800 rounded-lg p-2.5 mb-2 text-xs text-blue-200">{help}</div>}
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => set(parseFloat(e.target.value))}
        className="w-full h-1.5 rounded-lg appearance-none cursor-pointer"
        style={{ background: `linear-gradient(to right,${color} ${pct}%,#374151 ${pct}%)` }} />
      {note && <p className="text-xs text-gray-600 mt-0.5">{note}</p>}
    </div>
  );
}
export function Row({ label, val, color, bold }) {
  return (
    <div className={`flex justify-between text-sm py-1 ${bold ? "font-bold border-t border-gray-600 mt-1 pt-2" : ""}`}>
      <span className="text-gray-400">{label}</span>
      <span style={{ color }}>{val}</span>
    </div>
  );
}
export function Panel({ title, children, accent, wiki, className = "" }) {
  const [sw, setSw] = useState(false);
  return (
    <div className={`bg-gray-800/80 rounded-xl p-4 border border-gray-700 ${className}`}>
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-sm font-semibold" style={{ color: accent || "#e5e7eb" }}>{title}</h3>
        {wiki && (
          <button onClick={() => setSw(!sw)}
            className="text-xs px-2 py-0.5 rounded-full bg-blue-900/40 text-blue-300 border border-blue-800 hover:bg-blue-900/60">
            {sw ? "Weniger" : "Info"}
          </button>
        )}
      </div>
      {sw && wiki && (
        <div className="bg-blue-900/20 border border-blue-800/50 rounded-lg p-3 mb-3 text-xs text-blue-100 leading-relaxed">{wiki}</div>
      )}
      {children}
    </div>
  );
}
export function Toggle({ label, checked, set, color, sub }) {
  return (
    <button onClick={() => set(!checked)}
      className="flex items-start gap-2 w-full text-left py-2 px-3 rounded-lg mb-1.5 text-sm transition-colors"
      style={checked
        ? { backgroundColor: color + "22", borderLeft: `3px solid ${color}` }
        : { borderLeft: "3px solid transparent", backgroundColor: "rgba(55,65,81,0.5)" }}>
      <span className="mt-0.5">{checked ? "+" : " "}</span>
      <span>
        <span className={checked ? "text-white font-medium" : "text-gray-400"}>{label}</span>
        {sub && <span className="block text-xs text-gray-500 mt-0.5">{sub}</span>}
      </span>
    </button>
  );
}
export function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-2 text-xs shadow-lg">
      <p className="font-bold text-white mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {Math.round(p.value)} kWh</p>
      ))}
    </div>
  );
}
export function KpiCard({ label, value, color }) {
  return (
    <div className="bg-gray-800 rounded-lg p-3 text-center border border-gray-700">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-lg font-bold" style={{ color }}>{value}</div>
    </div>
  );
}