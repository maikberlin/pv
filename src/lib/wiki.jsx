export const wikiPV = (<>
  <p className="font-semibold mb-1">kWp = Spitzenleistung unter Laborbedingungen. 1 kWp ~ 950 kWh/Jahr in NB.</p>
  <p className="mb-2"><strong>Eigenverbrauch:</strong> Anteil des Solarstroms fur eigene Nutzung / <strong>Autarkie:</strong> Anteil des Bedarfs vom Dach gedeckt</p>
  <p><a href="https://re.jrc.ec.europa.eu/pvg_tools/en/tools.html" target="_blank" rel="noopener" className="underline">PVGIS</a> · <a href="https://solar.htw-berlin.de/rechner/solarisator/" target="_blank" rel="noopener" className="underline">HTW Solarisator</a> · <a href="https://www.test.de/Photovoltaik-Rechner-1391893-0/" target="_blank" rel="noopener" className="underline">Stiftung Warentest</a></p>
</>);
export const wikiWP = (<>
  <p className="font-semibold mb-1">JAZ hangt stark von der Vorlauftemperatur ab!</p>
  <p className="mb-2">Jedes Grad weniger Vorlauf = ~2,5 % bessere JAZ. Bei 80 % FBH + 20 % HK in Nebenraumen (Schlaf/Keller) reichen oft 38-40 C &rarr; JAZ 3,4-3,6 realistisch (Luft-WP mit R290).</p>
  <p className="font-semibold mb-1">HK-Tausch notig?</p>
  <p className="mb-2">Nur wenn HK in Wohnraumen mit hohem Sollwert (&gt;20 C) stehen und bei 40 C Vorlauf nicht ausreichend heizen. Schlaf-/Kellerraume (16-18 C) schaffen das meist mit vorhandenen HK. Hydraulischer Abgleich ist Pflicht fur Forderung (~650-1.250 EUR).</p>
  <p><a href="https://www.co2online.de/service/energiesparchecks/waermepumpencheck/" target="_blank" rel="noopener" className="underline">co2online WP-Check</a> · <a href="https://www.waermepumpe.de/jazrechner/" target="_blank" rel="noopener" className="underline">BWP JAZ-Rechner</a></p>
</>);
export const wikiFoerder = (<>
  <p className="font-semibold mb-1">Reihenfolge: BzA &rarr; Vertrag &rarr; KfW-Antrag &rarr; Zusage &rarr; Bauen!</p>
  <p className="font-semibold mb-1">Klimabonus - wer bekommt ihn?</p>
  <p className="mb-2"><strong>Ohne Altersgrenze:</strong> Austausch einer funktionstüchtigen Öl-, Kohle-, Gas-Etagenheizung oder Nachtspeicherheizung.<br/><strong>Mit Altersgrenze &ge; 20 Jahre:</strong> Austausch einer Gaszentralheizung oder Biomasseheizung.<br/>&rarr; Bei Klosterstr. 39 (Gaszentralheizung): Alter der Therme prüfen!</p>
  <p className="mb-2"><strong>Degression:</strong> 20 % bis Ende 2028, dann alle 2 Jahre -3 Pp. (17 % ab 2029, 14 % ab 2031 ...), ab 2037 entfällt er.</p>
  <p className="mb-2"><strong>Einkommensbonus:</strong> zvE &le; 40.000 EUR nach Steuerbescheiden der relevanten Jahre.</p>
  <p className="mb-2"><strong>Förderfähige Kosten:</strong> Max. 30.000 EUR (EFH, 1. WE).</p>
  <p><a href="https://www.waermepumpe.de/foerderrechner/" target="_blank" rel="noopener" className="underline">BWP Förderrechner</a> · <a href="https://www.co2online.de/service/energiesparchecks/foerdermittelcheck/" target="_blank" rel="noopener" className="underline">co2online FördermittelCheck</a></p>
</>);
export const wikiTarif = (<>
  <p className="font-semibold mb-1">Separater WP-Zähler</p>
  <p className="mb-2">Heizstromtarife haben reduzierte Netzentgelte + kaum Konzessionsabgabe (0,11 statt 2,39 Ct). Spart 4-8 Ct/kWh gegenüber Haushaltsstrom. Lohnt ab ~3.000 kWh WP-Verbrauch.</p>
  <p className="font-semibold mb-1">&sect;14a Modul 1</p>
  <p className="mb-2">Pauschale Netzentgelt-Reduzierung ~130-160 EUR/Jahr, kein separater Zähler nötig. WP darf bei Netzengpass auf min. 4,2 kW gedimmt werden (max. 2h/Tag).</p>
  <p><a href="https://www.finanztip.de/stromtarife/steuerbare-verbrauchseinrichtungen-14a-enwg/" target="_blank" rel="noopener" className="underline">Finanztip &sect;14a</a> · <a href="https://www.check24.de/strom/" target="_blank" rel="noopener" className="underline">Check24 PLZ 17033</a> · <a href="https://www.verivox.de/heizstrom/waermepumpe/" target="_blank" rel="noopener" className="underline">Verivox WP-Strom</a></p>
</>);
export const wikiChart = (<>
  <p className="font-semibold mb-1">Winterlücke</p>
  <p className="mb-2">Dez/Jan: PV liefert ~3 % des Jahresertrags, WP braucht ~17 % der Heizenergie. Kein Speicher gleicht das aus - Netzbezug bleibt nötig.</p>
  <p><a href="https://solar.htw-berlin.de/rechner/unabhaengigkeitsrechner/" target="_blank" rel="noopener" className="underline">HTW Unabhängigkeitsrechner</a></p>
</>);
export const wikiBeratung = (<>
  <p className="font-semibold mb-1.5">Kostenlose Beratung</p>
  <p className="mb-2"><strong>VZ Neubrandenburg</strong> · Kranichstr. 4a · 0395/5683410<br/><a href="https://www.verbraucherzentrale-mv.eu/beratungsstellen/neubrandenburg" target="_blank" rel="noopener" className="underline">Termin buchen</a></p>
  <p>Hotline: <strong>0800-809 802 400</strong> · KfW: <strong>0800 539 9013</strong> · <a href="https://meine.kfw.de" target="_blank" rel="noopener" className="underline">meine.kfw.de</a></p>
</>);
export const wikiFinanz = (<>
  <p className="font-semibold mb-1">KfW 358 vs. 359</p>
  <p className="mb-2"><strong>358 (Plus):</strong> zvE &lt; 90.000 EUR &rarr; ab 0,01 % Zins. <strong>359 (Standard):</strong> ohne Einkommensgrenze &rarr; ~3,5-4,2 %. Beide: max. 120.000 EUR, 4-35 J. Laufzeit, Sondertilgung ab 5.000 EUR jederzeit.</p>
  <p className="mb-2 text-yellow-200">Die hier gezeigten Zinssätze sind <strong>Szenariowerte</strong>. Aktuelle Konditionen erfragen Sie bei der durchleitenden Hausbank.</p>
  <p className="font-semibold mb-1">Nur für WP, nicht für PV!</p>
  <p className="mb-2">Der 358/359 gilt für BEG-Einzelmaßnahmen (Heizung, Dämmung, Fenster). PV ist seit 2023 kein BEG-EM mehr &rarr; PV separat über KfW 270 oder Eigenkapital.</p>
  <p><a href="https://www.kfw.de/inlandsfoerderung/Privatpersonen/Bestehende-Immobilie/F%C3%B6rderprodukte/Einzelma%C3%9Fnahmen-Erg%C3%A4nzungskredit-Wohngeb%C3%A4ude-(358-359)/" target="_blank" rel="noopener" className="underline">KfW 358/359</a> · <a href="https://www.finanztip.de/kfw-foerderung/kfw-358/" target="_blank" rel="noopener" className="underline">Finanztip</a></p>
</>);
export const wikiSpeicher = (<>
  <p className="font-semibold mb-1">Wie liest man das Diagramm?</p>
  <p className="mb-2">Jede Linie zeigt den monatlichen Netzbezug bei einer bestimmten Speichergröße. Je tiefer die Linie, desto weniger Strom wird aus dem Netz bezogen. Im Winter (Nov-Feb) sind die Unterschiede gering, weil die PV kaum liefert.</p>
  <p className="font-semibold mb-1">Sweet Spot</p>
  <p className="mb-2">Die Tabelle zeigt den <strong>Grenznutzen</strong>: Zusätzliche kWh Eigenverbrauch pro kWh Speicher und die statische Amortisation. Wenn die Amortisation über 15 Jahre steigt, ist der Speicher wirtschaftlich nicht sinnvoll.</p>
  <p><a href="https://solar.htw-berlin.de/rechner/unabhaengigkeitsrechner/" target="_blank" rel="noopener" className="underline">HTW Unabhängigkeitsrechner</a> · <a href="https://solar.htw-berlin.de/studien/stromspeicher-inspektion-2026/" target="_blank" rel="noopener" className="underline">Stromspeicher-Inspektion 2026</a></p>
</>);