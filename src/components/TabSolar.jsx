import { useState, useMemo } from "react";
import { Panel, Row, S, Toggle } from "./ui";
import { MOD_W, MOD_H, MOD_WP, ROOF_DEFAULTS, calcRoof, f } from "../lib/calc";
import { wikiPV, wikiTarif } from "../lib/wiki";
export default function TabSolar({
  ridgeM, setRidgeM, spanM, setSpanM, pitchDeg, setPitchDeg,
  obstacles, setObstacles, kaminSafeM, setKaminSafeM,
  modCountOverride, setModCountOverride,
  modPreis, setModPreis, wrPreis, setWrPreis, montPreis, setMontPreis, sonstPV, setSonstPV,
  neuTarif, setNeuTarif, sepZaehler, setSepZaehler, wpTarif, setWpTarif, wpGrundpreis, setWpGrundpreis, mod1, setMod1,
  mitPV, mitWP,
  roofModel, effectiveModCount, sortedModules, c,
}) {
  const [showObsEdit, setShowObsEdit] = useState(false);
  const maxMod = roofModel.nMod;
  const updObs = (id, field, val) => setObstacles(prev => prev.map(o => o.id === id ? { ...o, [field]: val } : o));
  const addVelux = () => {
    const n = obstacles.filter(o => o.type === "velux").length + 1;
    setObstacles(prev => [...prev, { id: `v${Date.now()}`, x: 2, y: 1, w: 0.78, h: 1.18, type: "velux", label: `Velux ${n}`, active: true }]);
  };
  const rmObs = id => setObstacles(prev => prev.filter(o => o.id !== id));
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* ── LEFT: Einstellungen ── */}
      <div className="space-y-4">
        {/* Tarif */}
        <Panel title="Stromtarif & Zähler" accent="#a78bfa" wiki={wikiTarif}>
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-3 mb-3">
            <Row label="Aktuell: neu.sw Flex Light" val={`${c.vorherStrom ? f(c.vorherStrom) : "-"} EUR/J`} color="#ef4444" />
          </div>
          <S label="Neuer Haushaltstarif" min={22} max={35} step={0.5} value={neuTarif} set={setNeuTarif} unit="Ct/kWh" color="#a78bfa"
            help="eprimo PrimaKlima ~30 Ct · Vattenfall Öko12 ~28,5 Ct · 1·2·3energie ~27,4 Ct" />
          {c.nurTarifwechsel > 0 && <p className="text-xs text-purple-400 mb-3">Allein der Tarifwechsel spart ~{f(c.nurTarifwechsel)} EUR/Jahr</p>}
          {mitWP && <>
            <Toggle label="Separater WP-Zähler" checked={sepZaehler} set={setSepZaehler} color="#a78bfa"
              sub="Eigener Heizstromzähler = günstigerer WP-Tarif" />
            {sepZaehler && <>
              <S label="WP-Heizstromtarif" min={18} max={30} step={0.5} value={wpTarif} set={setWpTarif} unit="Ct/kWh" color="#c084fc"
                help="neu.sw Heizstrom: 27,49 Ct (Stadt) / 23,37 Ct (Land). Überregional ab ~20 Ct." />
              <S label="WP-Grundpreis" min={8} max={18} step={0.5} value={wpGrundpreis} set={setWpGrundpreis} unit="EUR/Mon" color="#c084fc" />
            </>}
            <Toggle label="§14a Modul 1 (~150 EUR/Jahr Rabatt)" checked={mod1} set={setMod1} color="#a78bfa"
              sub="Pauschale Netzentgeltreduzierung" />
          </>}
        </Panel>
        {/* PV Kosten */}
        <Panel title="PV-Kosten" accent="#f59e0b" wiki={wikiPV}>
          <div className="flex gap-2 mb-3">
            <button onClick={() => { setModPreis(110); setWrPreis(1000); setMontPreis(4500); setSonstPV(1500); }}
              className="flex-1 py-1.5 rounded-lg text-xs bg-amber-900/30 border border-amber-800 text-amber-300 hover:bg-amber-900/50">
              Günstig<br /><span className="text-amber-500">~850 EUR/kWp</span>
            </button>
            <button onClick={() => { setModPreis(130); setWrPreis(1200); setMontPreis(5500); setSonstPV(2500); }}
              className="flex-1 py-1.5 rounded-lg text-xs bg-blue-900/30 border border-blue-800 text-blue-300 hover:bg-blue-900/50">
              Markt<br /><span className="text-blue-500">~1.080 EUR/kWp</span>
            </button>
            <button onClick={() => { setModPreis(150); setWrPreis(1500); setMontPreis(6500); setSonstPV(3000); }}
              className="flex-1 py-1.5 rounded-lg text-xs bg-gray-700 border border-gray-600 text-gray-300 hover:bg-gray-600">
              Konservativ<br /><span className="text-gray-500">~1.300 EUR/kWp</span>
            </button>
          </div>
          <S label={`${effectiveModCount}x Module`} min={80} max={200} step={5} value={modPreis} set={setModPreis} unit="EUR" color="#3b82f6" />
          <S label="Wechselrichter" min={500} max={2500} step={100} value={wrPreis} set={setWrPreis} unit="EUR" color="#3b82f6" />
          <S label="Montage+Elektro+Gerüst" min={2000} max={8000} step={250} value={montPreis} set={setMontPreis} unit="EUR" color="#3b82f6" />
          <S label="Sonstiges" min={500} max={3000} step={100} value={sonstPV} set={setSonstPV} unit="EUR" color="#3b82f6" />
          <Row label="PV-Anlage (0% MwSt.)" val={`${f(c.kPV)} EUR (${(c.kPV / Math.max(c.kwp, 0.1)).toFixed(0)} EUR/kWp)`} color="#60a5fa" bold />
        </Panel>
      </div>
      {/* ── RIGHT: Dachansicht & Geometrie ── */}
      <div className="space-y-4">
        {/* Dachgeometrie */}
        <Panel title="Dachgeometrie Klosterstr. 39" accent="#f59e0b">
          <S label="Firstlänge" min={6} max={16} step={0.1} value={ridgeM} set={setRidgeM} unit="m" color="#f59e0b" />
          <S label="Spannweite" min={8} max={16} step={0.1} value={spanM} set={setSpanM} unit="m" color="#f59e0b" />
          <S label="Dachneigung" min={20} max={50} step={1} value={pitchDeg} set={setPitchDeg} unit="°" color="#f59e0b" />
          {/* Modulanzahl-Regler */}
          <div className="bg-amber-900/20 border border-amber-800 rounded-lg p-3 mb-3">
            <div className="flex justify-between items-baseline mb-1">
              <span className="text-xs text-gray-400">Modulanzahl</span>
              <span className="text-sm font-bold text-amber-400">
                {effectiveModCount} / {maxMod} Module
                {effectiveModCount < maxMod && <span className="text-xs text-gray-500 font-normal ml-1">({maxMod - effectiveModCount} entfernt)</span>}
              </span>
            </div>
            <input type="range" min={1} max={Math.max(maxMod, 1)} step={1}
              value={effectiveModCount}
              onChange={e => {
                const v = parseInt(e.target.value);
                setModCountOverride(v >= maxMod ? null : v);
              }}
              className="w-full h-1.5 rounded-lg appearance-none cursor-pointer"
              style={{ background: `linear-gradient(to right,#f59e0b ${effectiveModCount / Math.max(maxMod, 1) * 100}%,#374151 ${effectiveModCount / Math.max(maxMod, 1) * 100}%)` }} />
            <div className="flex justify-between text-xs text-gray-600 mt-0.5">
              <span>1</span>
              <span>Abbau von oben (First) nach unten (Traufe)</span>
              <span>{maxMod}</span>
            </div>
            {modCountOverride !== null && (
              <button onClick={() => setModCountOverride(null)}
                className="text-xs text-amber-400 mt-1 hover:text-amber-300">Alle {maxMod} Module nutzen</button>
            )}
          </div>
          {/* Hindernisse Editor */}
          <button onClick={() => setShowObsEdit(!showObsEdit)}
            className="w-full text-left text-xs px-3 py-2 rounded-lg bg-purple-900/20 border border-purple-800 text-purple-300 mb-2 hover:bg-purple-900/30">
            {showObsEdit ? "Weniger" : "Hindernisse"} · {obstacles.filter(o => o.active).length} aktiv · {obstacles.filter(o => o.type === "velux" && o.active).length}x Velux
          </button>
          {showObsEdit && <ObstacleEditor obstacles={obstacles} updObs={updObs} addVelux={addVelux} rmObs={rmObs}
            ridgeM={ridgeM} kaminSafeM={kaminSafeM} setKaminSafeM={setKaminSafeM} />}
        </Panel>
        {/* Modulbelegung SVG */}
        <Panel title="Modulbelegung Südseite" accent="#0ea5e9">
          <RoofSvg roofModel={roofModel} ridgeM={ridgeM} obstacles={obstacles} kaminSafeM={kaminSafeM}
            effectiveModCount={effectiveModCount} maxMod={maxMod} sortedModules={sortedModules} />
          <p className="text-xs text-amber-400 font-medium mt-3">
            {effectiveModCount} Module x {MOD_WP} Wp = {c.kwp.toFixed(1)} kWp &rarr; ~{f(c.ertrag)} kWh/Jahr · Dach {roofModel.grossM2.toFixed(0)} m²
          </p>
        </Panel>
        {/* Hausschnitt */}
        <HouseSection spanM={spanM} pitchDeg={pitchDeg} roofModel={roofModel} obstacles={obstacles} />
      </div>
    </div>
  );
}
function ObstacleEditor({ obstacles, updObs, addVelux, rmObs, ridgeM, kaminSafeM, setKaminSafeM }) {
  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-2.5 mb-3 space-y-3">
      {obstacles.map(o => (
        <div key={o.id} className={`rounded-lg p-2 border ${o.active ? "border-gray-600" : "border-gray-800 opacity-50"} ${o.type === "velux" ? "bg-purple-900/15" : "bg-red-900/15"}`}>
          <div className="flex justify-between items-center mb-1">
            <button onClick={() => updObs(o.id, "active", !o.active)}
              className={`text-xs px-2 py-0.5 rounded ${o.active ? "bg-purple-700" : "bg-gray-700"}`}>
              {o.active ? "+" : ""} {o.label}
            </button>
            {o.type === "velux" && <button onClick={() => rmObs(o.id)} className="text-xs text-red-400 hover:text-red-300">x entf.</button>}
          </div>
          {o.active && <>
            <div className="grid grid-cols-2 gap-1">
              <S label="X (m)" min={0} max={ridgeM - o.w} step={0.05} value={o.x} set={v => updObs(o.id, "x", v)} unit="" color={o.type === "velux" ? "#a78bfa" : "#f87171"} />
              <S label="Y (m)" min={0} max={10} step={0.05} value={o.y} set={v => updObs(o.id, "y", v)} unit="" color={o.type === "velux" ? "#a78bfa" : "#f87171"} />
              <S label="B (m)" min={0.3} max={2.0} step={0.05} value={o.w} set={v => updObs(o.id, "w", v)} unit="" color={o.type === "velux" ? "#a78bfa" : "#f87171"} />
              <S label="H (m)" min={0.3} max={2.0} step={0.05} value={o.h} set={v => updObs(o.id, "h", v)} unit="" color={o.type === "velux" ? "#a78bfa" : "#f87171"} />
            </div>
            {o.type === "chimney" && (
              <S label="Sicherheitsradius" min={0} max={2.0} step={0.1} value={kaminSafeM} set={setKaminSafeM} unit="m" color="#ef4444"
                help="DIN 4426: min. 0,5 m. Empfehlung: 1,0 m umlaufend (Gas), 1,0-1,5 m (Festbrennstoff)." />
            )}
          </>}
        </div>
      ))}
      <button onClick={addVelux} className="w-full py-1.5 rounded-lg text-xs bg-purple-900/30 border border-purple-700 text-purple-300 hover:bg-purple-900/50">
        + Dachfenster hinzufügen
      </button>
    </div>
  );
}
function RoofSvg({ roofModel, ridgeM, obstacles, kaminSafeM, effectiveModCount, maxMod, sortedModules }) {
  const rm = roofModel;
  const pW = ridgeM, pH = rm.slopeM;
  const sc = Math.min(48, 340 / pW, 200 / pH);
  const pad = 24;
  const svgW = pW * sc + pad * 2, svgH = pH * sc + pad * 2 + 16;
  const tp = v => v * sc;
  const activeObs = obstacles.filter(o => o.active);
  const activeModSet = new Set(sortedModules.map(m => `${m.x},${m.y}`));
  return (
    <>
      <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full rounded-lg border border-gray-800 bg-gray-950" style={{ maxHeight: 240 }}>
        <rect x={pad} y={pad} width={tp(pW)} height={tp(pH)} fill="#1e293b" stroke="#f59e0b" strokeWidth={1.5} rx={4} />
        <rect x={pad + tp(0.30)} y={pad + tp(0.35)} width={tp(pW - 0.60)} height={tp(pH - 0.70)}
          fill="none" stroke="#4b5563" strokeDasharray="4 3" strokeWidth={0.7} />
        {activeObs.filter(o => o.type === "chimney").map(o => (
          <rect key={o.id + "safe"} x={pad + tp(o.x - kaminSafeM)} y={pad + tp(o.y - kaminSafeM)}
            width={tp(o.w + 2 * kaminSafeM)} height={tp(o.h + 2 * kaminSafeM)}
            fill="#ef4444" fillOpacity={0.08} stroke="#ef4444" strokeWidth={0.8}
            strokeDasharray="4 2" rx={3} />
        ))}
        {activeObs.map(o => (
          <g key={o.id}>
            <rect x={pad + tp(o.x)} y={pad + tp(o.y)} width={tp(o.w)} height={tp(o.h)}
              fill={o.type === "velux" ? "#5b21b6" : "#991b1b"} stroke="#fff" strokeWidth={0.6} rx={2} opacity={0.85} />
            <text x={pad + tp(o.x + o.w / 2)} y={pad + tp(o.y + o.h / 2)} textAnchor="middle" dominantBaseline="middle"
              fill="#fff" fontSize={Math.min(8, tp(o.w) * 0.6)}>{o.label}</text>
          </g>
        ))}
        {rm.modules.map((m, i) => {
          const isActive = activeModSet.has(`${m.x},${m.y}`);
          return <rect key={i} x={pad + tp(m.x)} y={pad + tp(m.y)} width={tp(m.w)} height={tp(m.h)}
            fill={isActive ? "#0284c7" : "#374151"} stroke={isActive ? "#bae6fd" : "#4b5563"} strokeWidth={0.4} rx={1.5}
            opacity={isActive ? 0.88 : 0.35} />;
        })}
        <text x={pad + tp(pW / 2)} y={14} textAnchor="middle" fill="#fbbf24" fontSize={9}>First {pW.toFixed(1)} m</text>
        <text x={8} y={pad + tp(pH / 2)} fill="#fbbf24" fontSize={8}
          transform={`rotate(-90 8 ${pad + tp(pH / 2)})`} textAnchor="middle">Schräge {pH.toFixed(1)} m</text>
        <text x={pad + tp(pW / 2)} y={svgH - 4} textAnchor="middle" fill="#6b7280" fontSize={8}>
          Südseite · {effectiveModCount}{effectiveModCount < maxMod ? ` / ${maxMod}` : ""} Module · {rm.orient === "portrait" ? "Hochkant" : "Quer"}
        </text>
      </svg>
      <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-gray-500">
        <span className="flex items-center gap-1"><span className="w-3 h-2 rounded-sm bg-sky-600 inline-block" /> Aktiv</span>
        {effectiveModCount < maxMod && <span className="flex items-center gap-1"><span className="w-3 h-2 rounded-sm bg-gray-600 inline-block" /> Entfernt</span>}
        <span className="flex items-center gap-1"><span className="w-3 h-2 rounded-sm bg-purple-800 inline-block" /> Velux</span>
        <span className="flex items-center gap-1"><span className="w-3 h-2 rounded-sm bg-red-800 inline-block" /> Kamin</span>
      </div>
    </>
  );
}
function HouseSection({ spanM, pitchDeg, roofModel, obstacles }) {
  const half = spanM / 2;
  const rise = Math.tan(pitchDeg * Math.PI / 180) * half;
  const sc = 28;
  const padH = 20;
  const wallH = 3.2;
  const w = spanM * sc + padH * 2, h = (rise + wallH + 1) * sc + padH * 2;
  const baseY = padH + (rise + wallH) * sc;
  const lx = padH, rx = padH + spanM * sc, mx = padH + (spanM * sc) / 2;
  const ry = baseY - rise * sc - wallH * sc;
  return (
    <Panel title="Hausquerschnitt" accent="#64748b">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-lg border border-gray-800 bg-gray-950" style={{ maxHeight: 130 }}>
        <rect x={lx + 10} y={baseY - wallH * sc} width={spanM * sc - 20} height={wallH * sc} fill="#1e293b" stroke="#64748b" strokeWidth={1} />
        <line x1={lx} y1={baseY - wallH * sc} x2={mx} y2={ry} stroke="#64748b" strokeWidth={2.5} />
        <line x1={mx} y1={ry} x2={rx} y2={baseY - wallH * sc} stroke="#f59e0b" strokeWidth={3} />
        {[0.2, 0.35, 0.5, 0.65, 0.8].map((t, i) => {
          const px = mx + (rx - mx) * t, py = ry + (baseY - wallH * sc - ry) * t;
          return <rect key={i} x={px - 8} y={py - 3} width={16} height={5} rx={1}
            fill="#0284c7" stroke="#bae6fd" strokeWidth={0.4}
            transform={`rotate(${pitchDeg} ${px} ${py})`} />;
        })}
        {obstacles.filter(o => o.type === "velux" && o.active).map((o, i, arr) => {
          const t = 0.2 + 0.6 * (i / (Math.max(arr.length - 1, 1)));
          const px = mx + (rx - mx) * t, py = ry + (baseY - wallH * sc - ry) * t;
          return <rect key={o.id} x={px - 5} y={py - 3} width={10} height={6} rx={1}
            fill="#7c3aed" stroke="#fff" strokeWidth={0.5}
            transform={`rotate(${pitchDeg} ${px} ${py})`} />;
        })}
        <line x1={lx - 5} y1={baseY} x2={rx + 5} y2={baseY} stroke="#374151" strokeWidth={1.5} />
        <text x={mx} y={ry - 6} textAnchor="middle" fill="#f3f4f6" fontSize={8}>{pitchDeg}°</text>
        <text x={mx} y={baseY + 12} textAnchor="middle" fill="#94a3b8" fontSize={7}>Spannweite {spanM.toFixed(1)} m</text>
        <text x={(mx + rx) / 2 + 15} y={(ry + baseY - wallH * sc) / 2 - 4} fill="#fbbf24" fontSize={7}>Süd (PV)</text>
        <text x={(lx + mx) / 2 - 10} y={(ry + baseY - wallH * sc) / 2 - 4} fill="#64748b" fontSize={7}>Nord</text>
      </svg>
    </Panel>
  );
}