import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Panel, Row, S } from "./ui";
import { SP_SIZES, SP_COLORS, f } from "../lib/calc";
import { wikiSpeicher } from "../lib/wiki";
export default function TabSpeicher({ mitPV, mitSp, mitWP, spKwh, setSpKwh, spPreis, setSpPreis, c }) {
  const spV = c.spVergleich;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* ── LEFT: Einstellungen + Vergleichstabelle ── */}
      <div className="space-y-4">
        <Panel title="Speicher-Konfiguration" accent="#10b981">
          {!mitPV && <p className="text-xs text-yellow-400 mb-2">Ohne PV-Anlage hat ein Batteriespeicher keinen Nutzen - er speichert Solarstrom.</p>}
          <S label="Kapazität" min={3} max={15} step={1} value={spKwh} set={setSpKwh} unit="kWh" color="#10b981" />
          <S label="EUR/kWh inkl. Einbau" min={400} max={1200} step={50} value={spPreis} set={setSpPreis} unit="EUR" color="#10b981" />
          <Row label={`Speicher ${spKwh} kWh`} val={`${f(c.kSp)} EUR`} color="#34d399" bold />
        </Panel>
        {/* Vergleichstabelle */}
        {mitPV && (
          <Panel title="Größenvergleich" accent="#10b981">
            <div className="overflow-x-auto">
              <table className="w-full text-xs"><thead><tr className="text-gray-500 border-b border-gray-700">
                <th className="text-left py-1">Speicher</th><th className="text-right">Eigen</th>
                <th className="text-right">+kWh</th><th className="text-right">Autar.</th>
                <th className="text-right">Invest</th><th className="text-right">Spart</th>
                <th className="text-right">Amort.</th>
              </tr></thead><tbody>
                {spV.summary.map((s, i) => (
                  <tr key={s.sz} className={`border-b border-gray-800 ${s.sz === spKwh && mitSp ? "bg-emerald-900/30" : ""}`}>
                    <td className="py-1.5 font-medium" style={{ color: SP_COLORS[i] }}>{s.sz === 0 ? "Ohne" : `${s.sz} kWh`}</td>
                    <td className="text-right">{s.eigenJ.toLocaleString("de-DE")}</td>
                    <td className="text-right text-green-400">{s.delta > 0 ? `+${s.delta.toLocaleString("de-DE")}` : ""}</td>
                    <td className="text-right">{s.autarkie.toFixed(0)}%</td>
                    <td className="text-right text-gray-400">{s.sz > 0 ? `${s.investSp.toLocaleString("de-DE")} EUR` : ""}</td>
                    <td className="text-right text-green-400">{s.sparen > 0 ? `${s.sparen} EUR/J` : ""}</td>
                    <td className="text-right" style={{ color: s.breakEven && s.breakEven <= 12 ? "#22c55e" : s.breakEven && s.breakEven <= 18 ? "#f59e0b" : "#ef4444" }}>
                      {s.breakEven ? `~${s.breakEven} J` : ""}
                    </td>
                  </tr>
                ))}
              </tbody></table>
              <p className="text-xs text-gray-600 mt-2">Invest: pausch. 700 EUR/kWh · Amortisation: statisch, ohne Strompreissteigerung</p>
            </div>
          </Panel>
        )}
      </div>
      {/* ── RIGHT: Charts ── */}
      <div className="space-y-4">
        {mitPV && <>
          <Panel title="Netzbezug pro Monat" accent="#ef4444" wiki={wikiSpeicher}>
            <div className="h-56 -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={spV.rows} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fill: "#9ca3af", fontSize: 10 }} />
                  <YAxis tick={{ fill: "#6b7280", fontSize: 10 }} />
                  <Tooltip content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    return (<div className="bg-gray-900 border border-gray-700 rounded-lg p-2 text-xs shadow-lg">
                      <p className="font-bold text-white mb-1">{label}</p>
                      {payload.map((p, i) => (<p key={i} style={{ color: p.color }}>{p.name}: {p.value} kWh</p>))}
                    </div>);
                  }} />
                  {SP_SIZES.map((sz, i) => (
                    <Line key={sz} type="linear" dataKey={`netz${sz}`} name={sz === 0 ? "Ohne Sp." : `${sz} kWh`}
                      stroke={SP_COLORS[i]} strokeWidth={sz === 0 ? 1 : 2} dot={{ r: 1.5 }} activeDot={{ r: 3 }}
                      strokeDasharray={sz === 0 ? "4 3" : undefined} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-gray-500 mt-1 italic">Im Winter geringe Unterschiede (PV liefert kaum). Im Sommer verlängert jedes kWh Speicher die Nachtbrücke.</p>
          </Panel>
          <Panel title="Eigenverbrauch pro Monat" accent="#22c55e">
            <div className="h-56 -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={spV.rows} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fill: "#9ca3af", fontSize: 10 }} />
                  <YAxis tick={{ fill: "#6b7280", fontSize: 10 }} />
                  <Tooltip content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    return (<div className="bg-gray-900 border border-gray-700 rounded-lg p-2 text-xs shadow-lg">
                      <p className="font-bold text-white mb-1">{label}</p>
                      {payload.map((p, i) => (<p key={i} style={{ color: p.color }}>{p.name}: {p.value} kWh</p>))}
                    </div>);
                  }} />
                  {SP_SIZES.map((sz, i) => (
                    <Line key={sz} type="linear" dataKey={`eigen${sz}`} name={sz === 0 ? "Ohne Sp." : `${sz} kWh`}
                      stroke={SP_COLORS[i]} strokeWidth={sz === 0 ? 1 : 2} dot={{ r: 1.5 }} activeDot={{ r: 3 }}
                      strokeDasharray={sz === 0 ? "4 3" : undefined} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-gray-600 mt-1">Eigenverbrauch ist im Frühjahr/Herbst oft höher als im Sommer - dort fallen PV und Verbrauch (Heizung+Haushalt) besser zusammen.</p>
          </Panel>
        </>}
        {!mitPV && (
          <Panel title="Hinweis" accent="#f59e0b">
            <p className="text-sm text-gray-400">Aktiviere die PV-Anlage, um den Speichervergleich zu sehen. Ohne Solarstrom hat ein Speicher keinen Nutzen.</p>
          </Panel>
        )}
      </div>
    </div>
  );
}