import { Panel, Row, S, Toggle } from "./ui";
import { BILL, CO2, f } from "../lib/calc";
import { wikiWP, wikiFoerder, wikiFinanz } from "../lib/wiki";
export default function TabWP({
  fbhPct, setFbhPct, jaz, setJaz,
  wpGeraet, setWpGeraet, wpInstall, setWpInstall, wpHydraulik, setWpHydraulik,
  wpSpeicher, setWpSpeicher, wpSonstig, setWpSonstig,
  fGrund, setFGrund, fKlima, setFKlima, fEffi, setFEffi, fEink, setFEink,
  kfw358, setKfw358, kfwZins, setKfwZins, kfwLaufzeit, setKfwLaufzeit,
  mitTochter, setMitTochter, mitGrundschuld, setMitGrundschuld,
  gasSteigerung, setGasSteigerung, mitCO2, setMitCO2,
  mitWP, c,
}) {
  const breakEven = c.proj.find(p => p.kumuliertErsparnis >= c.investGes);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* ── LEFT: WP-Konfiguration ── */}
      <div className="space-y-4">
        <Panel title="Wärmepumpe" accent="#f97316" wiki={wikiWP}>
          <S label="Fußbodenheizung" min={0} max={100} step={10} value={fbhPct} set={setFbhPct} unit="%" color="#f97316" />
          {(() => {
            const vorlauf = fbhPct >= 80 ? 35 + (100 - fbhPct) * 0.25 : fbhPct >= 50 ? 40 + (80 - fbhPct) * 0.33 : 50 + (50 - fbhPct) * 0.2;
            const vorlaufR = Math.round(vorlauf);
            const hkInfo = fbhPct >= 80
              ? { color: "#22c55e", text: `Vorlauf ~${vorlaufR} °C · Ideal für WP · HK-Tausch wahrscheinlich unnötig` }
              : fbhPct >= 50
                ? { color: "#f59e0b", text: `Vorlauf ~${vorlaufR} °C · Gut machbar · Ggf. einzelne HK tauschen (~500-800 EUR/Stk.)` }
                : { color: "#ef4444", text: `Vorlauf ~${vorlaufR} °C · HK-Tausch empfohlen (Budget: 3.000-6.000 EUR)` };
            return <p className="text-xs mb-3 -mt-2 px-1" style={{ color: hkInfo.color }}>{hkInfo.text}</p>;
          })()}
          <S label="Gerät (7-9 kW)" min={8000} max={20000} step={500} value={wpGeraet} set={setWpGeraet} unit="EUR" color="#f97316" />
          <S label="Installation" min={3000} max={10000} step={500} value={wpInstall} set={setWpInstall} unit="EUR" color="#f97316" />
          <S label={fbhPct >= 80 ? "Hydraul. Abgleich + kl. Optimierungen" : "Hydraulik + HK-Tausch"} min={650} max={6000} step={250} value={wpHydraulik} set={setWpHydraulik} unit="EUR" color="#f97316" />
          <S label="Speicher (Puffer+WW)" min={1500} max={5000} step={250} value={wpSpeicher} set={setWpSpeicher} unit="EUR" color="#f97316" />
          <S label="Fundament, Elektro, Demontage" min={1500} max={6000} step={250} value={wpSonstig} set={setWpSonstig} unit="EUR" color="#f97316" />
          <S label="JAZ" min={2.5} max={4.5} step={0.1} value={jaz} set={setJaz} unit="" color="#f97316"
            help={`JAZ ${jaz} = 1 kWh Strom => ${jaz} kWh Wärme. Bei ${fbhPct}% FBH = geschätzte Vorlauftemp. ~${Math.round(fbhPct >= 80 ? 35 + (100 - fbhPct) * 0.25 : fbhPct >= 50 ? 40 + (80 - fbhPct) * 0.33 : 50 + (50 - fbhPct) * 0.2)}°C => JAZ ${jaz >= 3.3 && fbhPct >= 70 ? "plausibel" : "eher optimistisch"}.`} />
          <Row label="WP brutto" val={`${f(c.wpBrutto)} EUR`} color="#fb923c" bold />
        </Panel>
        {/* Förderung */}
        <Panel title="KfW 458 Förderung" accent="#22c55e" wiki={wikiFoerder}>
          <Toggle label="Grundförderung +30 %" checked={fGrund} set={setFGrund} color="#22c55e" sub={"Bestandsgeb\u00e4ude \u2265 5 Jahre"} />
          <Toggle label="Klimabonus +20 %" checked={fKlima} set={setFKlima} color="#22c55e" sub={"Öl/Kohle/Gas-Etagen/Nachtspeicher: jedes Alter · Gaszentralheizung: \u2265 20 J."} />
          <Toggle label="Effizienzbonus +5 %" checked={fEffi} set={setFEffi} color="#22c55e" sub="Kältemittel R290 oder Erdwärme-WP" />
          <Toggle label="Einkommensbonus +30 %" checked={fEink} set={setFEink} color="#22c55e" sub={"zvE \u2264 40.000 EUR - Nachweis \u00fcber Steuerbescheide!"} />
          {fKlima && <p className="text-xs text-yellow-400 px-3 -mt-1 mb-2">{"Klimabonus: Bei Gaszentralheizung nur wenn \u2265 20 Jahre alt!"}</p>}
          {fEink && <p className="text-xs text-yellow-400 px-3 -mt-1 mb-2">Einkommensbonus plausibel, aber erst gesichert mit Steuerbescheiden.</p>}
          <div className="bg-green-900/30 border border-green-800 rounded-lg p-3 mt-3">
            <Row label="Förderfähige Kosten (max.)" val="30.000 EUR (EFH)" color="#9ca3af" />
            <Row label={`Fördersatz: ${c.foerderPct} %`} val={`-${f(c.wpZuschuss)} EUR`} color="#22c55e" bold />
            <Row label="Eigenanteil WP" val={`${f(c.wpNetto)} EUR`} color="#f97316" bold />
            {c.wpBrutto > 30000 && <p className="text-xs text-yellow-400 mt-1">WP-Kosten ({f(c.wpBrutto)} EUR) übersteigen 30.000 EUR - Differenz nicht bezuschusst.</p>}
          </div>
        </Panel>
      </div>
      {/* ── RIGHT: Finanzierung + Gasprognose ── */}
      <div className="space-y-4">
        {/* Finanzierung */}
        <Panel title="Finanzierung (KfW 358/359)" accent="#06b6d4" wiki={wikiFinanz}>
          {(() => {
            const kreditBedarf = c.wpBrutto;
            const eigenNachZuschuss = c.wpNetto;
            const zuschussAnteil = c.wpZuschuss;
            const zins = kfw358 ? kfwZins : Math.max(kfwZins, 3.5);
            const monatszins = zins / 100 / 12;
            const monate = kfwLaufzeit * 12;
            const rateVor = monatszins > 0 ? kreditBedarf * monatszins / (1 - Math.pow(1 + monatszins, -monate)) : kreditBedarf / monate;
            const restMonate = monate - 4;
            const rateNach = monatszins > 0 ? eigenNachZuschuss * monatszins / (1 - Math.pow(1 + monatszins, -restMonate)) : eigenNachZuschuss / restMonate;
            const gesamtZinsen = rateVor * 4 + rateNach * restMonate - kreditBedarf;
            return (<>
              <div className="flex gap-2 mb-3">
                <button onClick={() => { setKfw358(true); if (kfwZins > 2) setKfwZins(0.5); }}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium ${kfw358 ? "bg-cyan-800 border border-cyan-600" : "bg-gray-700 border border-gray-600"}`}>
                  358 Plus<br /><span className="text-cyan-400">ab 0,01 %</span><br /><span className="text-gray-500">zvE &lt; 90k</span>
                </button>
                <button onClick={() => { setKfw358(false); if (kfwZins < 3) setKfwZins(3.8); }}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium ${!kfw358 ? "bg-cyan-800 border border-cyan-600" : "bg-gray-700 border border-gray-600"}`}>
                  359 Standard<br /><span className="text-cyan-400">~3,5-4,2 %</span><br /><span className="text-gray-500">ohne Grenze</span>
                </button>
              </div>
              <S label="Effektiver Jahreszins" min={kfw358 ? 0 : 2.5} max={kfw358 ? 2.5 : 5.5} step={0.1} value={zins} set={setKfwZins} unit="%" color="#06b6d4" />
              <S label="Laufzeit" min={4} max={15} step={1} value={kfwLaufzeit} set={setKfwLaufzeit} unit="Jahre" color="#06b6d4" />
              <div className="bg-cyan-900/20 border border-cyan-800 rounded-lg p-3 mt-2 mb-3">
                <Row label="Kreditbedarf (volle WP-Summe)" val={`${f(kreditBedarf)} EUR`} color="#06b6d4" />
                <Row label="Rate (Mon. 1-4, vor Zuschuss)" val={`${Math.round(rateVor)} EUR/Mon`} color="#f59e0b" />
                <Row label="KfW-Zuschuss als Sondertilgung" val={`-${f(zuschussAnteil)} EUR`} color="#22c55e" />
                <Row label="Restschuld = Eigenanteil WP" val={`${f(eigenNachZuschuss)} EUR`} color="#06b6d4" />
                <Row label={`Rate danach (${restMonate} Mon.)`} val={`${Math.round(rateNach)} EUR/Mon`} color="#06b6d4" bold />
                <Row label="Gesamtzinsen" val={`~${f(Math.max(0, Math.round(gesamtZinsen)))} EUR`} color="#9ca3af" />
                <p className="text-xs text-gray-600 mt-1">Szenariorechnung - Konditionen bei Hausbank erfragen</p>
              </div>
              <p className="text-xs text-cyan-400 font-medium mb-2">Bonität (bankabhängig)</p>
              <Toggle label="Tochter als Mitdarlehensnehmerin" checked={mitTochter} set={setMitTochter} color="#06b6d4"
                sub="Kann Bonität stärken · Freibetrag 400k (Eltern->Kind)" />
              <Toggle label="Grundschuld auf lastenfreiem EFH" checked={mitGrundschuld} set={setMitGrundschuld} color="#06b6d4"
                sub="Erstrangige Sicherheit · Enge Zweckerklärung!" />
              {(mitTochter || mitGrundschuld) && (
                <div className="bg-cyan-900/10 border border-cyan-900 rounded-lg p-2.5 mt-2">
                  <p className="text-xs text-cyan-200 font-medium mb-1">Einschätzung (unverbindlich)</p>
                  {mitTochter && mitGrundschuld && <p className="text-xs text-yellow-400">Verbesserte Chancen - Mithaftung + Sicherheit stärken den Antrag.</p>}
                  {mitTochter && !mitGrundschuld && <p className="text-xs text-yellow-400">Mithaftung stärkt Bonität, aber ohne dingliche Sicherheit unsicher.</p>}
                  {!mitTochter && mitGrundschuld && <p className="text-xs text-yellow-400">Sicherheit vorhanden, aber WIKR-Problem (Alter 75) ohne Mitdarlehensnehmer schwer.</p>}
                </div>
              )}
              {!mitTochter && !mitGrundschuld && (
                <div className="bg-red-900/20 border border-red-800 rounded-lg p-2.5 mt-2">
                  <p className="text-xs text-red-400">Hohes Ablehnungsrisiko - Alter 75 ohne Mithaftung/Sicherheit.</p>
                </div>
              )}
              <p className="text-xs text-gray-600 mt-3">PV-Kosten ({f(c.kPV)} EUR) sind nicht über KfW 358/359 finanzierbar.</p>
            </>);
          })()}
        </Panel>
        {/* Gasprognose */}
        <Panel title="Gaspreis 10 Jahre" accent="#ef4444">
          <S label="Steigerung/Jahr (ohne CO2)" min={0} max={8} step={0.5} value={gasSteigerung} set={setGasSteigerung} unit="%" color="#ef4444" />
          <Toggle label="CO2-Eskalation BEHG -> ETS2" checked={mitCO2} set={setMitCO2} color="#ef4444" sub="55 -> 120 -> 165 EUR/t" />
          <div className="overflow-x-auto mt-3">
            <table className="w-full text-xs"><thead><tr className="text-gray-500 border-b border-gray-700">
              <th className="text-left py-1">Jahr</th><th className="text-right">CO2</th><th className="text-right">Gas EUR</th>
              {mitWP && <th className="text-right text-green-400">+/-</th>}
              {mitWP && <th className="text-right text-green-300">Summe</th>}
            </tr></thead><tbody>{c.proj.map((p, i) => (
              <tr key={p.yr} className={`border-b border-gray-800 ${i === 0 ? "text-white" : "text-gray-400"}`}>
                <td className="py-1">{p.yr}</td><td className="text-right">{p.co2Price}</td>
                <td className="text-right text-red-400">{f(p.gasKosten)}</td>
                {mitWP && <td className="text-right text-green-400">+{f(p.ersparnis)}</td>}
                {mitWP && <td className={`text-right font-medium ${p.kumuliertErsparnis >= c.investGes ? "text-green-300" : "text-yellow-400"}`}>{f(p.kumuliertErsparnis)}</td>}
              </tr>))}</tbody></table>
          </div>
          {mitWP && breakEven && <p className="text-xs text-green-400 mt-2 text-center font-medium">Statische Amortisation vsl. {breakEven.yr}</p>}
        </Panel>
      </div>
    </div>
  );
}