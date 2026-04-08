import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Panel, Row, ChartTip, KpiCard } from "./ui";
import { BILL, MONTHS, STROM_MONTH, HEIZ_MONTH, HEIZ_SUM, PV_MONTH, PV_SUM, f } from "../lib/calc";
import { wikiChart, wikiBeratung } from "../lib/wiki";
import { useState } from "react";
export default function TabUebersicht({ c, mitPV, mitSp, mitWP, spKwh, jaz, neuTarif, wpTarif, sepZaehler, einspCt, wpGrundpreis, mod1 }) {
  const [visMon, setVisMon] = useState(0);
  const [showHelp, setShowHelp] = useState(false);
  const breakEven = c.proj.find(p => p.kumuliertErsparnis >= c.investGes);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* ── LEFT: Energiefluss + Monatsübersicht ── */}
      <div className="space-y-4">
        {/* Beratung */}
        <button onClick={() => setShowHelp(!showHelp)}
          className="w-full text-left text-xs px-3 py-2 rounded-lg bg-blue-900/30 border border-blue-800 text-blue-300 hover:bg-blue-900/40">
          {showHelp ? "Weniger" : "Hilfe, Beratung & Gegenrechner"}
        </button>
        {showHelp && <div className="bg-blue-900/20 border border-blue-800/50 rounded-xl p-4 text-xs text-blue-100 leading-relaxed">{wikiBeratung}</div>}
        {/* Energiefluss-Visualisierung */}
        <EnergyFlow c={c} mitPV={mitPV} mitSp={mitSp} mitWP={mitWP} spKwh={spKwh} jaz={jaz}
          visMon={visMon} setVisMon={setVisMon} />
        {/* Monatsübersicht */}
        <Panel title="Monatsübersicht" accent="#f59e0b" wiki={wikiChart}>
          <div className="h-52 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={c.monthData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fill: "#9ca3af", fontSize: 10 }} />
                <YAxis tick={{ fill: "#6b7280", fontSize: 10 }} />
                <Tooltip content={<ChartTip />} />
                {mitPV && <Bar dataKey="pv" name="PV" fill="#f59e0b" radius={[2, 2, 0, 0]} />}
                <Bar dataKey="haushalt" name="Haushalt" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                {mitWP && <Bar dataKey="wp" name="WP" fill="#f97316" radius={[2, 2, 0, 0]} />}
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="h-44 -mx-2 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={c.monthData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fill: "#9ca3af", fontSize: 10 }} />
                <YAxis tick={{ fill: "#6b7280", fontSize: 10 }} />
                <Tooltip content={<ChartTip />} />
                <Bar dataKey={mitSp ? "eigenMit" : "eigenOhne"} name="Selbst gedeckt" stackId="a" fill="#22c55e" />
                <Bar dataKey={mitSp ? "netzMit" : "netzOhne"} name="Netzbezug" stackId="a" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-center mt-2 text-amber-400">Autarkie: {c.autarkie.toFixed(0)} % · {mitSp ? `${spKwh}-kWh-Speicher` : "ohne Speicher"}</p>
        </Panel>
      </div>
      {/* ── RIGHT: KPIs + Vorher/Nachher + Amortisation ── */}
      <div className="space-y-4">
        {/* KPI Cards */}
        <div className="grid grid-cols-3 gap-2">
          <KpiCard label="Investition" value={`${f(c.investGes)} EUR`} color="#60a5fa" />
          <KpiCard label="Ersparnis J1" value={`${f(c.ersparnisJ1)} EUR`} color="#22c55e" />
          <KpiCard label="10-J Summe" value={`${f(c.proj[9]?.kumuliertErsparnis || 0)} EUR`} color="#34d399" />
        </div>
        {/* Vorher / Nachher */}
        <Panel title="Vorher / Nachher (Jahr 1)" accent="#e5e7eb">
          <p className="text-xs text-red-400 font-medium mb-2">VORHER (Flex Light + Gas)</p>
          <Row label={`Strom (${f(BILL.stromKwh)} kWh x ${BILL.stromArbeitspreisCt.toFixed(1)} Ct + GP)`} val={`${f(c.vorherStrom)} EUR`} color="#ef4444" />
          <Row label={`Gas (${f(BILL.gasKwh)} kWh x ${BILL.gasArbeitspreisCt.toFixed(1)} Ct + GP)`} val={`${f(c.vorherGas)} EUR`} color="#ef4444" />
          <Row label="Vorher gesamt" val={`${f(c.vorherGes)} EUR`} color="#ef4444" bold />
          <p className="text-xs text-green-400 font-medium mb-2 mt-4">
            NACHHER ({[mitPV ? "PV" : null, mitSp ? "Speicher" : null, mitWP ? "WP" : null].filter(Boolean).join("+") || "nur Tarifwechsel"} + neuer Tarif)
          </p>
          <Row label={`Haushalt Netz (${f(c.netzHaus)} kWh x ${neuTarif} Ct)`} val={`${f(c.nachherHausStrom)} EUR`} color="#f59e0b" />
          {mitWP && sepZaehler && <Row label={`WP Netz (${f(c.netzWP)} kWh x ${wpTarif} Ct)`} val={`${f(c.nachherWPStrom)} EUR`} color="#c084fc" />}
          {mitWP && !sepZaehler && <Row label={`WP Netz (in Haushalt, ${neuTarif} Ct)`} val="s.o." color="#9ca3af" />}
          <Row label={`Grundpreise (${sepZaehler && mitWP ? "2 Zähler" : "1 Zähler"})`} val={`${f(c.nachherGrundpreise)} EUR`} color="#9ca3af" />
          {mitPV && <Row label={`Einspeisung (${f(c.einspGes)} kWh x ${einspCt} Ct)`} val={`-${f(c.nachherEinsp)} EUR`} color="#10b981" />}
          {c.nachherMod1 > 0 && <Row label="§14a Modul 1 Rabatt" val={`-${f(c.nachherMod1)} EUR`} color="#a78bfa" />}
          {!mitWP && <Row label="Gas bleibt bestehen" val={`${f(c.nachherGasJ1)} EUR`} color="#ef4444" />}
          <Row label="Nachher gesamt" val={`${f(c.nachherGes)} EUR`} color="#10b981" bold />
          <div className="bg-green-900/20 border border-green-800 rounded-lg p-3 mt-3 text-center">
            <span className="text-green-400 text-lg font-bold">{f(c.ersparnisJ1)} EUR Ersparnis/Jahr</span>
            <p className="text-xs text-gray-500 mt-1">= {(c.ersparnisJ1 / 12).toFixed(0)} EUR/Monat weniger</p>
          </div>
        </Panel>
        {/* Investition & Amortisation */}
        <Panel title="Investition & Amortisation" accent="#e5e7eb">
          {mitPV && <Row label="PV (0% MwSt.)" val={`${f(c.kPV)} EUR`} color="#60a5fa" />}
          {mitSp && <Row label={`Speicher ${spKwh} kWh`} val={`${f(c.kSp)} EUR`} color="#34d399" />}
          {mitWP && <Row label="WP brutto" val={`${f(c.wpBrutto)} EUR`} color="#fdba74" />}
          {mitWP && <Row label={`KfW (${c.foerderPct}%)`} val={`-${f(c.wpZuschuss)} EUR`} color="#22c55e" />}
          <Row label="EIGENANTEIL" val={`${f(c.investGes)} EUR`} color="#fff" bold />
          {(mitPV || mitWP || mitSp) && <AmortisationDetail c={c} mitPV={mitPV} mitWP={mitWP} mitSp={mitSp}
            neuTarif={neuTarif} wpTarif={wpTarif} sepZaehler={sepZaehler} einspCt={einspCt}
            wpGrundpreis={wpGrundpreis} mod1={mod1} spKwh={spKwh} />}
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-2.5 mt-3">
            <p className="text-xs text-gray-400 font-medium mb-1">Laufende Zusatzkosten (nicht eingerechnet)</p>
            <p className="text-xs text-gray-500">
              {mitWP ? "WP-Wartung: ~200-350 EUR/J · " : ""}
              {mitPV ? "WR-Rücklage: ~50-80 EUR/J · Versicherung: ~50-100 EUR/J · " : ""}
              {mitWP && sepZaehler ? "Zählergebühren: ~20-40 EUR/J" : ""}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Summe: ca. <strong className="text-gray-400">{mitWP && mitPV ? "350-550" : mitWP ? "250-400" : mitPV ? "100-180" : "0"} EUR/Jahr</strong>
            </p>
          </div>
        </Panel>
        {breakEven && (
          <div className="bg-green-900/20 border border-green-700 rounded-lg p-3 text-center">
            <span className="text-green-400 font-bold">Statische Amortisation vsl. {breakEven.yr}</span>
          </div>
        )}
      </div>
    </div>
  );
}
function AmortisationDetail({ c, mitPV, mitWP, mitSp, neuTarif, wpTarif, sepZaehler, einspCt, wpGrundpreis, mod1, spKwh }) {
  const avgTarif = (sepZaehler && mitWP) ? (neuTarif * 0.37 + wpTarif * 0.63) : neuTarif;
  const pvEigenKwh = mitPV ? c.eigenV : 0;
  const pvEinspKwh = mitPV ? c.einspGes : 0;
  const pvSparEur = mitPV ? Math.round(pvEigenKwh * (avgTarif - einspCt) / 100 + pvEinspKwh * einspCt / 100) : 0;
  const pvAmort = (mitPV && pvSparEur > 0) ? Math.round(c.kPV / pvSparEur) : null;
  const gasVermieden = mitWP ? c.vorherGas : 0;
  const wpStromKosten = mitWP ? (sepZaehler ? c.nachherWPStrom : Math.round(c.netzWP * neuTarif / 100)) : 0;
  const wpGPKosten = mitWP && sepZaehler ? wpGrundpreis * 12 : 0;
  const mod1Spar = (mitWP && mod1) ? 150 : 0;
  const wpSparEur = mitWP ? Math.round(gasVermieden - wpStromKosten - wpGPKosten + mod1Spar) : 0;
  const wpAmort = (mitWP && wpSparEur > 0) ? Math.round(c.wpNetto / wpSparEur) : null;
  const spRef = c.spVergleich?.summary?.find(s => s.sz === 0);
  const spCur = c.spVergleich?.summary?.find(s => s.sz === spKwh);
  const spDeltaKwh = (mitSp && spRef && spCur) ? spCur.delta : 0;
  const spSparEur = spDeltaKwh > 0 ? Math.round(spDeltaKwh * (avgTarif - einspCt) / 100) : 0;
  const spAmort = (mitSp && spSparEur > 0) ? Math.round(c.kSp / spSparEur) : null;
  const totalSpar = (pvSparEur || 0) + (wpSparEur || 0) + (spSparEur || 0);
  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-3 mt-3">
      <p className="text-xs text-gray-400 font-medium mb-2">Statische Amortisation je Baustein</p>
      {mitPV && <AmortRow icon="PV" color="#f59e0b" spar={pvSparEur} amort={pvAmort} />}
      {mitWP && <AmortRow icon="WP (nach KfW)" color="#f97316" spar={wpSparEur} amort={wpAmort} />}
      {mitSp && <AmortRow icon="Speicher" color="#10b981" spar={spSparEur} amort={spAmort} />}
      <div className="flex justify-between text-xs py-1 font-medium mt-1">
        <span className="text-white">Gesamt</span>
        <span>
          <span className="text-green-400">~{f(totalSpar)} EUR/J</span>
          {" · "}
          <span className="text-gray-400">{c.investGes > 0 && totalSpar > 0 ? `~${Math.round(c.investGes / totalSpar)} Jahre` : "-"}</span>
        </span>
      </div>
      <p className="text-xs text-gray-600 mt-2">Statisch, ohne Strompreissteigerung/CO2-Eskalation.</p>
    </div>
  );
}
function AmortRow({ icon, color, spar, amort }) {
  const amortColor = amort && amort <= 12 ? "#22c55e" : amort && amort <= 18 ? "#f59e0b" : "#ef4444";
  return (
    <div className="flex justify-between text-xs py-1 border-b border-gray-700">
      <span style={{ color }}>{icon}</span>
      <span>
        <span className="text-green-400">~{f(spar)} EUR/J</span>
        {" · "}
        <span style={{ color: amortColor }}>{amort ? `~${amort} Jahre` : "-"}</span>
      </span>
    </div>
  );
}
function EnergyFlow({ c, mitPV, mitSp, mitWP, spKwh, jaz, visMon, setVisMon }) {
  const md = c.monthData;
  const mon = visMon > 0 ? md[visMon - 1] : null;
  const pv = mon ? mon.pv : Math.round(c.ertrag);
  const eigenDir = mon ? mon.eigenOhne : Math.round(c.eigenV - (mitSp ? c.eigenV - md.reduce((s, m) => s + m.eigenOhne, 0) : 0));
  const spFlow = mitSp ? (mon ? mon.eigenMit - mon.eigenOhne : c.eigenV - md.reduce((s, m) => s + m.eigenOhne, 0)) : 0;
  const spFlowR = Math.max(0, Math.round(spFlow));
  const einsp = mon ? (mitSp ? mon.einspMit : mon.einspOhne) : c.einspGes;
  const nH = mon ? mon.netzHaus : c.netzHaus;
  const nW = mon ? mon.netzWP : c.netzWP;
  const wpTotal = mon ? mon.wp : c.wpStromYear;
  const gasM = !mitWP ? (visMon > 0 ? Math.round(BILL.gasKwh * HEIZ_MONTH[visMon - 1] / HEIZ_SUM) : BILL.gasKwh) : 0;
  const label = visMon > 0 ? MONTHS[visMon - 1] : "Jahr";
  const maxFlow = Math.max(pv, einsp, nH + nW, wpTotal, 1);
  const sw = (v) => Math.max(0.5, Math.min(5, (v / maxFlow) * 5));
  return (
    <Panel title={`Energieflüsse - ${label}`} accent="#818cf8">
      <svg viewBox="0 0 400 280" className="w-full" style={{ maxHeight: 260 }}>
        {mitPV && <>
          <rect x={155} y={5} width={90} height={44} rx={10} fill="#78350f" stroke="#f59e0b" strokeWidth={1.5} />
          <text x={200} y={22} textAnchor="middle" fill="#fbbf24" fontSize={11} fontWeight="bold">PV</text>
          <text x={200} y={38} textAnchor="middle" fill="#fcd34d" fontSize={9}>{f(pv)} kWh</text>
        </>}
        {mitSp && mitPV && <>
          <rect x={10} y={110} width={80} height={50} rx={10} fill="#064e3b" stroke="#10b981" strokeWidth={1.5} />
          <text x={50} y={130} textAnchor="middle" fill="#34d399" fontSize={11} fontWeight="bold">Sp.</text>
          <text x={50} y={146} textAnchor="middle" fill="#6ee7b7" fontSize={9}>{spKwh} kWh</text>
        </>}
        <rect x={145} y={110} width={110} height={50} rx={10} fill="#1e293b" stroke="#94a3b8" strokeWidth={1.5} />
        <text x={200} y={130} textAnchor="middle" fill="#e2e8f0" fontSize={11} fontWeight="bold">Haushalt</text>
        <text x={200} y={146} textAnchor="middle" fill="#94a3b8" fontSize={9}>{f(mon ? mon.haushalt : BILL.stromKwh)} kWh</text>
        {mitWP && <>
          <rect x={300} y={110} width={90} height={50} rx={10} fill="#431407" stroke="#f97316" strokeWidth={1.5} />
          <text x={345} y={128} textAnchor="middle" fill="#fb923c" fontSize={11} fontWeight="bold">WP</text>
          <text x={345} y={143} textAnchor="middle" fill="#fdba74" fontSize={9}>{f(wpTotal)} kWh</text>
          <text x={345} y={155} textAnchor="middle" fill="#92400e" fontSize={7}>&rarr; {f(Math.round(wpTotal * jaz))} Wärme</text>
        </>}
        <rect x={105} y={215} width={90} height={44} rx={10} fill="#1e1b4b" stroke="#6366f1" strokeWidth={1.5} />
        <text x={150} y={232} textAnchor="middle" fill="#818cf8" fontSize={11} fontWeight="bold">Netz</text>
        <text x={150} y={248} textAnchor="middle" fill="#a5b4fc" fontSize={9}>{f(nH + nW)} kWh {mitPV ? `/ ${f(einsp)} einsp.` : ""}</text>
        {!mitWP && <>
          <rect x={270} y={215} width={90} height={44} rx={10} fill="#450a0a" stroke="#ef4444" strokeWidth={1.5} />
          <text x={315} y={233} textAnchor="middle" fill="#fca5a5" fontSize={11} fontWeight="bold">Gas</text>
          <text x={315} y={248} textAnchor="middle" fill="#f87171" fontSize={9}>{f(gasM)} kWh</text>
        </>}
        {/* Flow lines */}
        {mitPV && eigenDir > 0 && <>
          <path d="M200,49 L200,110" className="fl flR" stroke="#fbbf24" strokeWidth={sw(eigenDir)} strokeDasharray="6 4" />
          <text x={210} y={82} fill="#fbbf24" fontSize={8} fontWeight="bold">{f(eigenDir)}</text>
        </>}
        {mitPV && mitSp && spFlowR > 0 && <>
          <path d="M165,49 Q80,70 60,110" className="fl flR" stroke="#34d399" strokeWidth={sw(spFlowR)} strokeDasharray="6 4" />
          <text x={85} y={72} fill="#34d399" fontSize={8}>{f(spFlowR)}</text>
        </>}
        {mitPV && mitSp && spFlowR > 0 && (() => {
          const wpQuote = mitWP && wpTotal > 0 ? wpTotal / ((mon ? mon.haushalt : BILL.stromKwh) + wpTotal) : 0;
          const spToHaus = Math.round(spFlowR * (1 - wpQuote));
          const spToWP = Math.round(spFlowR * wpQuote);
          return <>
            {spToHaus > 0 && <>
              <path d="M90,135 L145,135" className="fl flR" stroke="#6ee7b7" strokeWidth={sw(spToHaus)} strokeDasharray="6 4" />
              <text x={118} y={129} fill="#6ee7b7" fontSize={8}>{f(spToHaus)}</text>
            </>}
            {spToWP > 0 && mitWP && <>
              <path d="M70,160 Q200,210 320,160" className="fl flR" stroke="#6ee7b7" strokeWidth={sw(spToWP)} strokeDasharray="5 4" />
              <text x={195} y={205} fill="#6ee7b7" fontSize={8}>Sp.&rarr;WP {f(spToWP)}</text>
            </>}
          </>;
        })()}
        {mitPV && einsp > 0 && <>
          <path d="M175,49 Q120,130 140,215" className="fl flR" stroke="#818cf8" strokeWidth={sw(einsp)} strokeDasharray="6 4" />
          <text x={115} y={145} fill="#818cf8" fontSize={8}>{f(einsp)}</text>
        </>}
        {nH > 0 && <>
          <path d="M170,215 Q190,185 195,160" className="fl flR" stroke="#6366f1" strokeWidth={sw(nH)} strokeDasharray="6 4" />
          <text x={195} y={195} fill="#a5b4fc" fontSize={8}>{f(nH)}</text>
        </>}
        {mitWP && nW > 0 && <>
          <path d="M195,237 Q280,237 320,160" className="fl flR" stroke="#c084fc" strokeWidth={sw(nW)} strokeDasharray="6 4" />
          <text x={260} y={225} fill="#c084fc" fontSize={8}>{f(nW)}</text>
        </>}
        {mitPV && mitWP && wpTotal > 0 && eigenDir > 0 && (() => {
          const pvToWP = Math.round(Math.min(eigenDir * (wpTotal / ((mon ? mon.haushalt : BILL.stromKwh) + wpTotal)), eigenDir));
          return pvToWP > 0 ? <>
            <path d="M235,49 Q330,60 345,110" className="fl flR" stroke="#fdba74" strokeWidth={sw(pvToWP)} strokeDasharray="6 4" />
            <text x={300} y={72} fill="#fdba74" fontSize={8}>{f(pvToWP)}</text>
          </> : null;
        })()}
        {!mitWP && gasM > 0 && <>
          <path d="M285,215 L255,160" className="fl flR" stroke="#f87171" strokeWidth={sw(gasM)} strokeDasharray="6 4" />
          <text x={280} y={192} fill="#f87171" fontSize={8}>{f(gasM)}</text>
        </>}
      </svg>
      <div className="flex items-center gap-2 mt-1">
        <span className="text-xs text-gray-500 w-8">{visMon === 0 ? "Jahr" : MONTHS[visMon - 1]}</span>
        <input type="range" min={0} max={12} step={1} value={visMon}
          onChange={e => setVisMon(parseInt(e.target.value))}
          className="flex-1 h-1 rounded-lg appearance-none cursor-pointer"
          style={{ background: `linear-gradient(to right,#6366f1 ${visMon / 12 * 100}%,#374151 ${visMon / 12 * 100}%)` }} />
        <span className="text-xs text-gray-500 w-6 text-right">Dez</span>
      </div>
      <p className="text-xs text-gray-600 text-center mt-1">Monatsschieber: Energieflüsse im Jahresverlauf</p>
    </Panel>
  );
}