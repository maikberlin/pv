// ── Constants ──
export const BILL = {
  stromKwh: 2605, stromArbeitspreisCt: 30.7, stromGrundpreisEur: 180,
  gasKwh: 15367, gasArbeitspreisCt: 10.2, gasGrundpreisEur: 342,
};
export const CO2 = { 2025:55,2026:60,2027:63,2028:80,2029:100,2030:120,2031:135,2032:145,2033:155,2034:160,2035:165 };
export const CO2_FACTOR = 0.20088;
export const MONTHS = ["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"];
export const PV_MONTH = [3.0,4.5,8.0,10.5,12.5,13.0,12.5,11.0,9.0,6.5,4.0,2.5];
export const PV_SUM = PV_MONTH.reduce((a,b)=>a+b,0);
export const STROM_MONTH = [270,269,192,231,191,172,181,187,186,215,241,270];
export const HEIZ_MONTH = [17,14,11,7,3,1,0.5,0.5,2,7,12,16];
export const HEIZ_SUM = HEIZ_MONTH.reduce((a,b)=>a+b,0);
export const MOD_W = 1.134, MOD_H = 1.722, MOD_WP = 435;
export const SP_SIZES = [0, 3, 5, 7, 10, 15];
export const SP_COLORS = ["#6b7280","#f59e0b","#22c55e","#06b6d4","#3b82f6","#a855f7"];
export const ROOF_DEFAULTS = {
  ridgeM: 10.61, spanM: 12.23, spanOverhangM: 12.59, pitchDeg: 38,
  clearL: 0.30, clearR: 0.30, clearTop: 0.35, clearBot: 0.35,
  obstacles: [
    { id:"v1", x:2.05, y:1.15, w:0.78, h:1.18, type:"velux", label:"Velux 1" },
    { id:"v2", x:4.55, y:1.00, w:0.78, h:1.18, type:"velux", label:"Velux 2" },
    { id:"v3", x:7.00, y:1.15, w:0.78, h:1.18, type:"velux", label:"Velux 3" },
    { id:"ch", x:5.10, y:4.80, w:0.80, h:0.80, type:"chimney", label:"Kamin" },
  ],
};
// ── Helpers ──
export const sum = arr => arr.reduce((a, b) => a + b, 0);
export const eurFromCt = (kwh, ct) => (kwh * ct) / 100;
export const round = (n, digits = 0) => Number(n.toFixed(digits));
export const clampMin0 = n => Math.max(0, n);
export const co2CtPerGasKwh = eurPerTonne => eurPerTonne * CO2_FACTOR / 10 * 1.19;
export const f = v => v.toLocaleString("de-DE", { maximumFractionDigits: 0 });
// ── Roof / module packing ──
function rectsOverlap(a,b){return!(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y)}
function packModules(plW,plH,mW,mH,gap,obs,cl){
  const tryPack=(w,h)=>{const mods=[];
    for(let y=cl.top;y+h<=plH-cl.bot+1e-9;y+=h+gap)
      for(let x=cl.left;x+w<=plW-cl.right+1e-9;x+=w+gap){
        const r={x,y,w,h};
        if(!obs.some(o=>rectsOverlap(r,o))&&!mods.some(m=>rectsOverlap(r,m))) mods.push(r);
      }
    return mods;
  };
  const p=tryPack(mW,mH), l=tryPack(mH,mW);
  return p.length>=l.length?{modules:p,orient:"portrait"}:{modules:l,orient:"landscape"};
}
export function calcRoof({ridgeM,spanM,pitchDeg,clearL,clearR,clearTop,clearBot,obstacles}){
  const slopeM=spanM/2/Math.cos(pitchDeg*Math.PI/180);
  const grossM2=ridgeM*slopeM;
  const pack=packModules(ridgeM,slopeM,MOD_W,MOD_H,0.02,obstacles,
    {left:clearL,right:clearR,top:clearTop,bot:clearBot});
  const nMod=pack.modules.length;
  return{slopeM,grossM2,nMod,kwp:nMod*MOD_WP/1000,...pack};
}
// ── Investment ──
export function calcInvestment({ nMod, modPreis, wrPreis, montPreis, sonstPV, mitPV,
  mitSp, spKwh, spPreis, mitWP, wpGeraet, wpInstall, wpHydraulik, wpSpeicher, wpSonstig,
  jaz, fGrund, fKlima, fEffi, fEink }) {
  const kwp = nMod * MOD_WP / 1000;
  const ertrag = mitPV ? kwp * 935 : 0;
  const kPV = mitPV ? nMod * modPreis + wrPreis + montPreis + sonstPV : 0;
  const kSp = mitSp ? spKwh * spPreis : 0;
  const wpBrutto = wpGeraet + wpInstall + wpHydraulik + wpSpeicher + wpSonstig;
  const foerderPct = Math.min(70, (fGrund?30:0) + (fKlima?20:0) + (fEffi?5:0) + (fEink?30:0));
  const wpZuschuss = Math.round(Math.min(wpBrutto, 30000) * foerderPct / 100);
  const wpNetto = wpBrutto - wpZuschuss;
  const investGes = kPV + kSp + (mitWP ? wpNetto : 0);
  const wpWaermebedarfKwh = BILL.gasKwh * 0.9;
  const wpStromYear = mitWP ? Math.round(wpWaermebedarfKwh / jaz) : 0;
  const gesStrom = BILL.stromKwh + wpStromYear;
  return { nMod, kwp, ertrag, kPV, kSp, wpBrutto, foerderPct, wpZuschuss, wpNetto, investGes, wpStromYear, gesStrom };
}
// ── Monthly flows ──
export function calcMonthlyFlows({ ertrag, wpStromYear, mitWP, mitSp, spKwh, gesStrom }) {
  const spKapMon = mitSp ? spKwh * 28 * 0.9 : 0;
  let eigenV = 0, netzGes = 0, einspGes = 0, netzHaus = 0, netzWP = 0;
  const monthData = MONTHS.map((name, i) => {
    const pvM = ertrag * (PV_MONTH[i] / PV_SUM);
    const hausM = STROM_MONTH[i];
    const wpM = mitWP ? wpStromYear * (HEIZ_MONTH[i] / HEIZ_SUM) : 0;
    const verbrauchM = hausM + wpM;
    const directMatch = Math.min(pvM, verbrauchM) * 0.75;
    const surplusAfterDirect = clampMin0(pvM - directMatch);
    const restAfterDirect = clampMin0(verbrauchM - directMatch);
    const addSp = mitSp ? Math.min(surplusAfterDirect, restAfterDirect, spKapMon) : 0;
    const eigenM = directMatch + addSp;
    const netzM = clampMin0(verbrauchM - eigenM);
    const einspM = clampMin0(pvM - eigenM);
    const hausQuote = verbrauchM > 0 ? hausM / verbrauchM : 0;
    const netzHausM = netzM * hausQuote;
    const netzWPM = netzM * (verbrauchM > 0 ? wpM / verbrauchM : 0);
    eigenV += eigenM; netzGes += netzM; einspGes += einspM;
    netzHaus += netzHausM; netzWP += netzWPM;
    return { name, pv: Math.round(pvM), haushalt: Math.round(hausM), wp: Math.round(wpM),
      eigenOhne: Math.round(directMatch), netzOhne: Math.round(clampMin0(verbrauchM - directMatch)),
      einspOhne: Math.round(clampMin0(pvM - directMatch)),
      eigenMit: Math.round(eigenM), netzMit: Math.round(netzM), einspMit: Math.round(einspM),
      netzHaus: Math.round(netzHausM), netzWP: Math.round(netzWPM) };
  });
  eigenV = Math.round(eigenV); netzGes = Math.round(netzGes); einspGes = Math.round(einspGes);
  netzHaus = Math.round(netzHaus); netzWP = Math.round(netzWP);
  const autarkie = gesStrom > 0 ? eigenV / gesStrom * 100 : 0;
  return { monthData, eigenV, netzGes, einspGes, netzHaus, netzWP, autarkie };
}
// ── Year 1 costs ──
export function calcYear1Costs({ netzGes, netzHaus, netzWP, einspGes, mitWP, sepZaehler,
  neuTarif, wpTarif, wpGrundpreis, einspCt, mod1 }) {
  const vorherStrom = eurFromCt(BILL.stromKwh, BILL.stromArbeitspreisCt) + BILL.stromGrundpreisEur;
  const vorherGas = eurFromCt(BILL.gasKwh, BILL.gasArbeitspreisCt) + BILL.gasGrundpreisEur;
  const vorherGes = vorherStrom + vorherGas;
  const grundpreisHaus = 15 * 12;
  let nachherHausStrom, nachherWPStrom, nachherGrundpreise;
  if (mitWP && sepZaehler) {
    nachherHausStrom = eurFromCt(netzHaus, neuTarif);
    nachherWPStrom = eurFromCt(netzWP, wpTarif);
    nachherGrundpreise = grundpreisHaus + wpGrundpreis * 12;
  } else {
    nachherHausStrom = eurFromCt(netzGes, neuTarif);
    nachherWPStrom = 0;
    nachherGrundpreise = grundpreisHaus;
  }
  const nachherEinsp = eurFromCt(einspGes, einspCt);
  const nachherMod1 = (mod1 && mitWP) ? 150 : 0;
  const nachherCoreOhneGas = nachherHausStrom + nachherWPStrom + nachherGrundpreise - nachherEinsp - nachherMod1;
  const nachherGasJ1 = mitWP ? 0 : vorherGas;
  const nachherGes = nachherCoreOhneGas + nachherGasJ1;
  const ersparnisJ1 = vorherGes - nachherGes;
  const nurTarifwechsel = vorherStrom - (eurFromCt(BILL.stromKwh, neuTarif) + grundpreisHaus);
  return { vorherStrom, vorherGas, vorherGes, nachherHausStrom, nachherWPStrom, nachherGrundpreise,
    nachherEinsp, nachherMod1, nachherCoreOhneGas, nachherGasJ1, nachherGes, ersparnisJ1, nurTarifwechsel };
}
// ── Gas projection ──
export function calcGasProjection({ vorherStrom, nachherCoreOhneGas, mitWP, mitCO2, gasSteigerung }) {
  const gasCo2Ct2025 = co2CtPerGasKwh(CO2[2025]);
  const gasWorkCtNoCo2 = Math.max(0, BILL.gasArbeitspreisCt - gasCo2Ct2025);
  const proj = []; let kumAlt = 0, kumNeu = 0;
  for (let i = 0; i < 10; i++) {
    const yr = 2026 + i;
    const co2Price = CO2[yr] || CO2[2035];
    const co2Ct = mitCO2 ? co2CtPerGasKwh(co2Price) : gasCo2Ct2025;
    const gasWorkCt = gasWorkCtNoCo2 * Math.pow(1 + gasSteigerung / 100, i) + co2Ct;
    const gasKosten = eurFromCt(BILL.gasKwh, gasWorkCt) + BILL.gasGrundpreisEur;
    const altK = vorherStrom + gasKosten;
    const neuK = nachherCoreOhneGas + (mitWP ? 0 : gasKosten);
    kumAlt += altK; kumNeu += neuK;
    proj.push({ yr, co2Price, gasProjCt: round(gasWorkCt, 1), gasKosten: Math.round(gasKosten),
      ersparnis: Math.round(altK - neuK), kumuliertErsparnis: Math.round(kumAlt - kumNeu) });
  }
  return proj;
}
// ── Speicher comparison ──
export function calcSpeicherVergleich({ ertrag, wpStromYear, mitWP, gesStrom, neuTarif, wpTarif, sepZaehler, einspCt }) {
  const rows = MONTHS.map((name, i) => {
    const pvM = ertrag * (PV_MONTH[i] / PV_SUM);
    const hausM = STROM_MONTH[i];
    const wpM = mitWP ? wpStromYear * (HEIZ_MONTH[i] / HEIZ_SUM) : 0;
    const verbrauchM = hausM + wpM;
    const directMatch = Math.min(pvM, verbrauchM) * 0.75;
    const surplusAfterDirect = clampMin0(pvM - directMatch);
    const restAfterDirect = clampMin0(verbrauchM - directMatch);
    const row = { name };
    SP_SIZES.forEach(sz => {
      const spKapMon = sz > 0 ? sz * 28 * 0.9 : 0;
      const addSp = sz > 0 ? Math.min(surplusAfterDirect, restAfterDirect, spKapMon) : 0;
      const eigenM = directMatch + addSp;
      const netzM = clampMin0(verbrauchM - eigenM);
      row[`eigen${sz}`] = Math.round(eigenM);
      row[`netz${sz}`] = Math.round(netzM);
    });
    row.verbrauch = Math.round(verbrauchM);
    row.pv = Math.round(pvM);
    return row;
  });
  const summary = SP_SIZES.map(sz => {
    const eigenJ = sum(rows.map(r => r[`eigen${sz}`]));
    const netzJ = sum(rows.map(r => r[`netz${sz}`]));
    const einspJ = Math.round(ertrag) - eigenJ;
    const autarkie = gesStrom > 0 ? eigenJ / gesStrom * 100 : 0;
    const delta = sz > 0 ? eigenJ - sum(rows.map(r => r[`eigen0`])) : 0;
    const investSp = sz * 700;
    const sparCtAvg = sepZaehler && mitWP ? (neuTarif * 0.37 + wpTarif * 0.63) : neuTarif;
    const sparen = delta > 0 ? Math.round((sparCtAvg - einspCt) / 100 * delta) : 0;
    const breakEven = sparen > 0 ? Math.round(investSp / sparen) : null;
    return { sz, eigenJ, netzJ, einspJ, autarkie, delta, investSp, sparen, breakEven };
  });
  return { rows, summary };
}