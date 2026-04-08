
import { useState, useMemo } from "react";
import {
  BILL, ROOF_DEFAULTS, MOD_WP, f,
  calcRoof, calcInvestment, calcMonthlyFlows, calcYear1Costs, calcGasProjection, calcSpeicherVergleich,
} from "../lib/calc";
import TabUebersicht from "./TabUebersicht";
import TabSolar from "./TabSolar";
import TabWP from "./TabWP";
import TabSpeicher from "./TabSpeicher";
const TABS = [
  { id: "uebersicht", label: "Übersicht", accent: "#60a5fa" },
  { id: "solar", label: "Solar", accent: "#f59e0b" },
  { id: "wp", label: "Wärmepumpe", accent: "#f97316" },
  { id: "speicher", label: "Speicher", accent: "#10b981" },
];
export default function Rechner() {
  const [tab, setTab] = useState("uebersicht");
  // ── Toggles ──
  const [mitPV, setMitPV] = useState(true);
  const [mitSp, setMitSp] = useState(false);
  const [mitWP, setMitWP] = useState(true);
  // ── Dach ──
  const [ridgeM, setRidgeM] = useState(ROOF_DEFAULTS.ridgeM);
  const [spanM, setSpanM] = useState(ROOF_DEFAULTS.spanM);
  const [pitchDeg, setPitchDeg] = useState(ROOF_DEFAULTS.pitchDeg);
  const [obstacles, setObstacles] = useState([
    { id: "v1", x: 2.05, y: 1.15, w: 0.78, h: 1.18, type: "velux", label: "Velux 1", active: true },
    { id: "v2", x: 4.55, y: 1.00, w: 0.78, h: 1.18, type: "velux", label: "Velux 2", active: true },
    { id: "v3", x: 7.00, y: 1.15, w: 0.78, h: 1.18, type: "velux", label: "Velux 3", active: true },
    { id: "ch", x: 5.10, y: 4.80, w: 0.80, h: 0.80, type: "chimney", label: "Kamin", active: true },
  ]);
  const [kaminSafeM, setKaminSafeM] = useState(1.0);
  const [modCountOverride, setModCountOverride] = useState(null);
  // ── PV Kosten ──
  const [modPreis, setModPreis] = useState(130);
  const [wrPreis, setWrPreis] = useState(1200);
  const [montPreis, setMontPreis] = useState(5500);
  const [sonstPV, setSonstPV] = useState(2500);
  // ── Speicher ──
  const [spKwh, setSpKwh] = useState(10);
  const [spPreis, setSpPreis] = useState(700);
  // ── WP ──
  const [wpGeraet, setWpGeraet] = useState(12000);
  const [wpInstall, setWpInstall] = useState(7000);
  const [wpHydraulik, setWpHydraulik] = useState(1000);
  const [wpSpeicher, setWpSpeicher] = useState(3000);
  const [wpSonstig, setWpSonstig] = useState(4000);
  const [fbhPct, setFbhPct] = useState(80);
  const [jaz, setJaz] = useState(3.5);
  const [fGrund, setFGrund] = useState(true);
  const [fKlima, setFKlima] = useState(false);
  const [fEffi, setFEffi] = useState(true);
  const [fEink, setFEink] = useState(true);
  // ── Tarif ──
  const [neuTarif, setNeuTarif] = useState(28.5);
  const [sepZaehler, setSepZaehler] = useState(true);
  const [wpTarif, setWpTarif] = useState(23.4);
  const [wpGrundpreis, setWpGrundpreis] = useState(14.2);
  const [mod1, setMod1] = useState(true);
  const einspCt = 7.8;
  // ── Gas ──
  const [gasSteigerung, setGasSteigerung] = useState(3);
  const [mitCO2, setMitCO2] = useState(true);
  // ── Finanzierung ──
  const [kfw358, setKfw358] = useState(true);
  const [kfwZins, setKfwZins] = useState(0.5);
  const [kfwLaufzeit, setKfwLaufzeit] = useState(5);
  const [mitTochter, setMitTochter] = useState(true);
  const [mitGrundschuld, setMitGrundschuld] = useState(true);
  // ── Berechnungen ──
  const roofModel = useMemo(() => {
    const obs = obstacles.filter(o => o.active).map(o => {
      if (o.type === "chimney" && kaminSafeM > 0) {
        return { x: o.x - kaminSafeM, y: o.y - kaminSafeM, w: o.w + 2 * kaminSafeM, h: o.h + 2 * kaminSafeM, id: o.id, type: o.type, label: o.label };
      }
      return o;
    });
    return calcRoof({
      ridgeM, spanM, pitchDeg,
      clearL: ROOF_DEFAULTS.clearL, clearR: ROOF_DEFAULTS.clearR,
      clearTop: ROOF_DEFAULTS.clearTop, clearBot: ROOF_DEFAULTS.clearBot, obstacles: obs,
    });
  }, [ridgeM, spanM, pitchDeg, obstacles, kaminSafeM]);
  const maxMod = roofModel.nMod;
  const effectiveModCount = modCountOverride === null ? maxMod : Math.min(modCountOverride, maxMod);
  const sortedModules = useMemo(() => {
    const sorted = [...roofModel.modules].sort((a, b) => a.y - b.y);
    return sorted.slice(sorted.length - effectiveModCount);
  }, [roofModel.modules, effectiveModCount]);
  const c = useMemo(() => {
    const inv = calcInvestment({
      nMod: effectiveModCount, modPreis, wrPreis, montPreis, sonstPV, mitPV,
      mitSp, spKwh, spPreis, mitWP, wpGeraet, wpInstall, wpHydraulik, wpSpeicher, wpSonstig,
      jaz, fGrund, fKlima, fEffi, fEink,
    });
    const flows = calcMonthlyFlows({ ertrag: inv.ertrag, wpStromYear: inv.wpStromYear, mitWP, mitSp, spKwh, gesStrom: inv.gesStrom });
    const costs = calcYear1Costs({ netzGes: flows.netzGes, netzHaus: flows.netzHaus, netzWP: flows.netzWP, einspGes: flows.einspGes, mitWP, sepZaehler, neuTarif, wpTarif, wpGrundpreis, einspCt, mod1 });
    const proj = calcGasProjection({ vorherStrom: costs.vorherStrom, nachherCoreOhneGas: costs.nachherCoreOhneGas, mitWP, mitCO2, gasSteigerung });
    const spVergleich = calcSpeicherVergleich({ ertrag: inv.ertrag, wpStromYear: inv.wpStromYear, mitWP, gesStrom: inv.gesStrom, neuTarif, wpTarif, sepZaehler, einspCt });
    return { ...inv, ...flows, ...costs, proj, spVergleich };
  }, [effectiveModCount, modPreis, wrPreis, montPreis, sonstPV, mitPV, mitSp, spKwh, spPreis, mitWP, wpGeraet, wpInstall, wpHydraulik, wpSpeicher, wpSonstig, jaz, fGrund, fKlima, fEffi, fEink, neuTarif, sepZaehler, wpTarif, wpGrundpreis, mod1, gasSteigerung, mitCO2]);
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* ── Header ── */}
      <header className="bg-gray-800/80 border-b border-gray-700 sticky top-0 z-30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-lg font-bold">Energierechner Klosterstr. 39</h1>
              <p className="text-xs text-gray-500">
                Neubrandenburg · {f(BILL.stromKwh)}{mitWP ? `+${f(c.wpStromYear)}` : ""} kWh Strom · {f(BILL.gasKwh)} kWh Gas
              </p>
            </div>
            {/* Component toggles */}
            <div className="flex gap-2">
              <button onClick={() => setMitPV(!mitPV)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${mitPV ? "bg-amber-700 text-white" : "bg-gray-700 text-gray-400"}`}>
                {mitPV ? "+" : " "} PV
              </button>
              <button onClick={() => setMitSp(!mitSp)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${mitSp ? "bg-green-700 text-white" : "bg-gray-700 text-gray-400"}`}>
                {mitSp ? "+" : " "} Speicher
              </button>
              <button onClick={() => setMitWP(!mitWP)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${mitWP ? "bg-orange-700 text-white" : "bg-gray-700 text-gray-400"}`}>
                {mitWP ? "+" : " "} WP
              </button>
            </div>
          </div>
          {/* ── Tab Bar ── */}
          <nav className="flex gap-1 mt-3 -mb-px overflow-x-auto">
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors whitespace-nowrap ${
                  tab === t.id
                    ? "border-current text-white bg-gray-900/60"
                    : "border-transparent text-gray-500 hover:text-gray-300 hover:bg-gray-800/40"
                }`}
                style={tab === t.id ? { color: t.accent } : undefined}>
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>
      {/* ── Content ── */}
      <main className="max-w-7xl mx-auto px-4 py-4">
        {tab === "uebersicht" && (
          <TabUebersicht c={c} mitPV={mitPV} mitSp={mitSp} mitWP={mitWP} spKwh={spKwh} jaz={jaz}
            neuTarif={neuTarif} wpTarif={wpTarif} sepZaehler={sepZaehler} einspCt={einspCt}
            wpGrundpreis={wpGrundpreis} mod1={mod1} />
        )}
        {tab === "solar" && (
          <TabSolar
            ridgeM={ridgeM} setRidgeM={setRidgeM} spanM={spanM} setSpanM={setSpanM}
            pitchDeg={pitchDeg} setPitchDeg={setPitchDeg}
            obstacles={obstacles} setObstacles={setObstacles}
            kaminSafeM={kaminSafeM} setKaminSafeM={setKaminSafeM}
            modCountOverride={modCountOverride} setModCountOverride={setModCountOverride}
            modPreis={modPreis} setModPreis={setModPreis} wrPreis={wrPreis} setWrPreis={setWrPreis}
            montPreis={montPreis} setMontPreis={setMontPreis} sonstPV={sonstPV} setSonstPV={setSonstPV}
            neuTarif={neuTarif} setNeuTarif={setNeuTarif}
            sepZaehler={sepZaehler} setSepZaehler={setSepZaehler}
            wpTarif={wpTarif} setWpTarif={setWpTarif}
            wpGrundpreis={wpGrundpreis} setWpGrundpreis={setWpGrundpreis}
            mod1={mod1} setMod1={setMod1}
            mitPV={mitPV} mitWP={mitWP}
            roofModel={roofModel} effectiveModCount={effectiveModCount} sortedModules={sortedModules}
            c={c}
          />
        )}
        {tab === "wp" && (
          <TabWP
            fbhPct={fbhPct} setFbhPct={setFbhPct} jaz={jaz} setJaz={setJaz}
            wpGeraet={wpGeraet} setWpGeraet={setWpGeraet} wpInstall={wpInstall} setWpInstall={setWpInstall}
            wpHydraulik={wpHydraulik} setWpHydraulik={setWpHydraulik}
            wpSpeicher={wpSpeicher} setWpSpeicher={setWpSpeicher} wpSonstig={wpSonstig} setWpSonstig={setWpSonstig}
            fGrund={fGrund} setFGrund={setFGrund} fKlima={fKlima} setFKlima={setFKlima}
            fEffi={fEffi} setFEffi={setFEffi} fEink={fEink} setFEink={setFEink}
            kfw358={kfw358} setKfw358={setKfw358} kfwZins={kfwZins} setKfwZins={setKfwZins}
            kfwLaufzeit={kfwLaufzeit} setKfwLaufzeit={setKfwLaufzeit}
            mitTochter={mitTochter} setMitTochter={setMitTochter}
            mitGrundschuld={mitGrundschuld} setMitGrundschuld={setMitGrundschuld}
            gasSteigerung={gasSteigerung} setGasSteigerung={setGasSteigerung}
            mitCO2={mitCO2} setMitCO2={setMitCO2}
            mitWP={mitWP} c={c}
          />
        )}
        {tab === "speicher" && (
          <TabSpeicher mitPV={mitPV} mitSp={mitSp} mitWP={mitWP}
            spKwh={spKwh} setSpKwh={setSpKwh} spPreis={spPreis} setSpPreis={setSpPreis} c={c} />
        )}
        {/* Footer */}
        <div className="bg-gray-800/30 border border-gray-700 rounded-lg p-2.5 mt-6">
          <p className="text-xs text-gray-500">
            <strong className="text-gray-400">Modellgrenzen:</strong> JAZ ist Heuristik auf Basis des FBH-Anteils - keine technische Berechnung. Nicht detailliert modelliert: Zählerschrankumbau, Wartungsverträge, PV-Versicherung, WR-Tausch nach ~15 J. Bankchancen und KfW-Konditionen sind Szenarien, keine Zusagen.
          </p>
        </div>
        <p className="text-xs text-gray-700 text-center mt-2 mb-8">
          Szenariorechner · Alle Werte sind Schätzungen · CO2: BEHG &rarr; ETS2 · Stand 04/2026
        </p>
      </main>
    </div>
  );
}