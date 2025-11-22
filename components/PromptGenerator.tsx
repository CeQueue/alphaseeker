import React, { useState, useEffect } from 'react';
import { Stock, StockStatus } from '../types';
import { Copy, Check, Terminal, Edit3, Sparkles, RefreshCw, DollarSign } from 'lucide-react';
import { fetchCurrentPrice } from '../services/stockService';

interface PromptGeneratorProps {
  stocks: Stock[];
}

export const PromptGenerator: React.FC<PromptGeneratorProps> = ({ stocks }) => {
  const [activePromptType, setActivePromptType] = useState<'ANALYSIS' | 'CRITIC'>('ANALYSIS');
  const [targetMonth, setTargetMonth] = useState('September bis November 2025');
  const [copied, setCopied] = useState(false);
  
  // State for Critic Mode
  const [selectedStockId, setSelectedStockId] = useState<string>('');
  const [criticPrice, setCriticPrice] = useState<number | null>(null);
  const [isFetchingPrice, setIsFetchingPrice] = useState(false);

  // Filter stocks for lists
  const activeStocks = stocks.filter(s => s.status !== StockStatus.ARCHIVED);
  
  const excludedStocksString = activeStocks
    .map(s => s.name)
    .join(", ");

  // Handle Stock Selection for Critic Mode
  const handleStockSelect = (id: string) => {
    setSelectedStockId(id);
    const stock = stocks.find(s => s.id === id);
    if (stock) {
      setCriticPrice(stock.currentPrice);
    } else {
      setCriticPrice(null);
    }
  };

  // Live Update Price for Critic Mode
  const refreshCriticPrice = async () => {
    if (!selectedStockId) return;
    const stock = stocks.find(s => s.id === selectedStockId);
    if (!stock) return;

    setIsFetchingPrice(true);
    try {
      // Pass current stock price to respect weekend market close
      const price = await fetchCurrentPrice(stock.symbol, stock.currentPrice);
      setCriticPrice(price);
    } catch (e) {
      console.error("Failed to fetch price", e);
    } finally {
      setIsFetchingPrice(false);
    }
  };

  // --- PROMPTS ---

  const analysisPromptTemplate = `
🎯 Deine Aufgabe
Identifiziere fünf Xetra-notierte Aktien aus den Sektoren Tech, Industrie oder Pharma, die zwischen ${targetMonth} ein realistisches Kurssteigerungspotenzial von mindestens 14,83 % aufweisen. Die Auswahl muss faktenbasiert, aktuell und nachvollziehbar sein. Bevorzuge Unternehmen, die sich derzeit in einem lokalen Kurstief befinden (z. B. durch überzogene Negativmeldungen), sowie Dividendenaktien mit einer Rendite von über 5 %, sofern sie zusätzliches Aufwärtspotenzial bieten.

✅ Bevor du loslegst: Bitte beachte meine vier Präferenzen
⦁	Marktkapitalisierung: Offen für Large-, Mid- und Small-Caps.
⦁	Dividendenrendite: Die 5 %-Grenze ist ein Bonus, kein Ausschlusskriterium.
⦁	Zeithorizont: Einstieg sollte jetzt möglich sein. Ziel: Kursanstieg innerhalb von drei Monaten. Je früher, desto besser.
⦁	Stückzahl: Exakt fünf Empfehlungen reichen aus – keine zusätzlichen Alternativen erforderlich.

📦 Analyseformat für jede Aktie (bitte strukturiert gliedern):
A. Unternehmensspezifische Trigger
⦁	Welche internen Ereignisse stehen innerhalb der nächsten drei Monate an (z. B. Quartalszahlen, Produktlaunches, Hauptversammlungen, M&A-Aktivitäten)?
⦁	Warum könnten diese Ereignisse einen Kursanstieg von ≥ 14,83 % auslösen?
B. Makroökonomische & politische Einflüsse
⦁	Welche externen Faktoren (z. B. Zinspolitik, Fördermaßnahmen, geopolitische Entwicklungen) könnten die Aktie oder Branche kurzfristig stützen?
⦁	Erläutere plausibel den potenziellen Einfluss auf den Kurs.
C. Bewertungsanalyse & Fair Value
⦁	Aktuelle Bewertung mit Kennzahlen wie KGV, KBV, KUV, DCF, EV/EBITDA, Analystenschätzungen.
⦁	Besteht eine Unterbewertung, die kurzfristig Aufwärtspotenzial bietet?
D. Technische Analyse
⦁	6-Monats-Chart (Xetra-Daten): Identifiziere Muster, Widerstände, Unterstützungen und gleitende Durchschnitte.
⦁	Gib konkrete Einstiegszeitpunkte und Kursziele an.
E. Fundamentale Kennzahlen (übersichtlich in Textform aufgelistet)
⦁	Marktkapitalisierung
⦁	Umsatz- & Gewinnentwicklung (3 Jahre)
⦁	KGV / KBV / KUV
⦁	Gewinnmarge, Eigenkapitalquote
⦁	Dividendenrendite
⦁	Verschuldungsgrad
⦁	Wachstum (EPS, Umsatz)
F. Branchenvergleich & Wettbewerb
⦁	Wie steht das Unternehmen im Vergleich zum Wettbewerb da?
⦁	Chancen, Risiken und Branchentrends in Kurzform.
G. Marktstimmung & Nachrichtenlage
⦁	Analyse von Analystenmeinungen, Medienberichten, Social Media (z. B. Reddit, Twitter).
⦁	Wie wirkt sich das aktuelle Sentiment auf das Kursverhalten aus?

📅 Zeitlicher Trigger-Kalender (${targetMonth})
Für jede Aktie stelle bitte eine zeitlich sortierte Event-Übersicht bereit – inklusive Szenario-Analyse:
⦁	Spalten: Trigger-Datum, Eventbeschreibung, Worst Case, Base Case, Best Case, Eintrittswahrscheinlichkeit (%), erwartete Kursreaktion je Szenario
⦁	Gib zu jedem Szenario eine kurze Plausibilitätsbewertung ab.
⦁	Quellenangaben der Events bitte separat anführen.

🏆 Scoring & finale Bewertung
⦁	Vergib ein Punktesystem für jede Aktie – basierend auf:
⦁	Wahrscheinlichkeit und Stärke des Kurstriggers
⦁	Bewertung/Unterbewertung
⦁	Charttechnik & Fundamentaldaten
⦁	Timing & Volatilität
⦁	Zusatzpunkte erhalten Aktien für:
⦁	Dividendenrendite >5 %, besonders bei baldiger Ausschüttung
⦁	Unverhältnismäßige Kursverluste durch externe Negativfaktoren ohne fundamentale Relevanz
Identifiziere deinen Top Pick – die Aktie mit dem besten Risiko/Rendite-Verhältnis auf Sicht der kommenden drei Monate. Begründe deine Entscheidung.

📊 Optionsmarkt-Check für den Top Pick
⦁	Sind erwartete Trigger bereits eingepreist?
⦁	Gibt es Call-Volumen oder ungewöhnliche Bewegungen im Open Interest?
⦁	Besteht Aufwärtspotenzial durch Volatilitäts- oder News-getriebene Reaktionen?

🛑 Einschränkungen & Rahmenbedingungen
⦁	Nur Aktien mit Handelsplatz Xetra
⦁	Währung: EUR
⦁	Ausschlussliste (bitte nicht analysieren): ${excludedStocksString || 'Keine'}

👤 Hintergrund
Ich bin ein berufstätiger Investor mit Erfahrung. Mein Ziel ist es, durch gezielte Einzelaktienauswahl regelmäßig Monatsrenditen zu erzielen. Ich suche tiefgründige, datengestützte Unterstützung zur Effizienzsteigerung. Ich entscheide selbst – du lieferst mir die analytische Grundlage.

📌 Dein Fokus
⦁	Fundiert, faktenbasiert, nachvollziehbar
⦁	Kein moralisches Screening
⦁	Branchenkenntnis vorausgesetzt
⦁	Risiko: ausgewogen, keine extrem spekulativen Werte
⦁	Analyse muss nachprüfbar sein – ich werde sie im Nachhinein evaluieren

⚠️ WICHTIG: TECHNISCHES FORMAT FÜR APP-INTEGRATION
Damit ich deine Analyse direkt in meine App laden kann, MUSS deine Antwort AM ENDE einen validen JSON-Code Block enthalten.
Dieser Block darf keine Kommentare enthalten und muss exakt folgendem Schema entsprechen (Array mit 5 Objekten):

[
  {
    "symbol": "SYMBOL.DE",
    "name": "Firmenname",
    "analysis": {
      "summary": "Hier kommt das Fazit der Analyse, Scoring Begründung und warum sie ausgewählt wurde (String).",
      "score": 85,
      "upsidePotential": "+15%",
      "fairValue": "120.00 €",
      "stopLoss": "95.00 €",
      "entryPoint": "Market",
      "sector": "Industrie"
    },
    "triggers": [
      {
        "id": "t1",
        "date": "YYYY-MM-DD",
        "description": "Event Name (z.B. Q3 Zahlen)",
        "impactLevel": "HIGH", 
        "impactDirection": "POSITIVE", 
        "probability": 80,
        "expectedChange": "+5%"
      }
    ]
  }
]

Bitte stelle sicher, dass das Datumsformat YYYY-MM-DD eingehalten wird und 'impactLevel' nur 'HIGH', 'MEDIUM' oder 'LOW' ist.
`.trim();

  // Prepare Critic Prompt with Replacements
  let selectedStockName = "XYXYX";
  let selectedStockPrice = "ABABA";
  
  if (selectedStockId) {
     const s = stocks.find(x => x.id === selectedStockId);
     if(s) selectedStockName = s.name;
     if(criticPrice) selectedStockPrice = criticPrice.toFixed(2).replace('.', ',');
  }

  const criticalPromptTemplate = `
Ziel
Ich möchte heute die Aktie ${selectedStockName} für ${selectedStockPrice}€ kaufen. Dazu schlüpfst du in die Rolle eines Aktienexperten, der sehr kritische und möglichst detaillierte Fragen beantworten muss. Die Fragen kommen von einem Experten, der dringend vom Kauf dieser Aktie abrät. Er stellt kritische Fragen zur Politik, zu anderen News rund um das Unternehmen und bezieht den bisherigen Kursverlauf mit ein. Er analysiert auch, mit welchen Instrumenten in diese Aktien investiert wurde und welche Rückschlüsse daraus gezogen werden. Damit konfrontiert er dich auf eine kritische Art und Weise. Wichtig sind die kurzfristig eintretenden Nachrichten.

Ausgabeformat
Gib 10 Fragen an und antworte möglichst genau und konkret in einer übersichtlichen Form. Argumentiere gegen seine kritische Haltung und erkläre detailliert, warum er falsch liegt. Das alles spielt sich ohne Emotionen ab. Hier wird nur sachdienlich argumentiert. Fasse am Schluss möglichst ausführlich zusammen, ob du von deinem kritischen Gegenüber überzeugt wurdest oder ob du beim Kauf bleiben möchtest.

Warnhinweise & Einschränkungen
Suche ausführlich und möglichst genau die Daten für deine Argumentation. Sei konservativ in deiner Abschätzung.

Kontext
Ich bin berufstätiger Investor. Dieses Gespräch dient dazu, meine Kaufentscheidung abzusichern oder zu verwerfen. Ich habe bereits eine ausführliche Analyse erstellt und denke, dass ich heute kaufen sollte. Das ist ein letzter kritischer Blick auf dieses Investment. Es geht darum, dass ich 15% Rendite in kürzester Zeit erhalten möchte.
`.trim();

  const activeText = activePromptType === 'ANALYSIS' ? analysisPromptTemplate : criticalPromptTemplate;

  const handleCopy = () => {
    navigator.clipboard.writeText(activeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h2 className="text-3xl font-bold text-white">Prompt Generator</h2>
        <p className="text-slate-400 mt-1">Maßgeschneiderte Anweisungen für KI-Modelle</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Settings Sidebar */}
        <div className="space-y-6">
          <div className="bg-brand-800 p-5 rounded-xl border border-brand-700 shadow-lg">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Edit3 size={18} className="text-brand-500" /> Einstellungen
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Prompt Typ</label>
                <div className="flex bg-brand-900 rounded-lg p-1 border border-brand-700">
                  <button 
                    onClick={() => setActivePromptType('ANALYSIS')}
                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${activePromptType === 'ANALYSIS' ? 'bg-brand-700 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    Analyse
                  </button>
                  <button 
                    onClick={() => setActivePromptType('CRITIC')}
                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${activePromptType === 'CRITIC' ? 'bg-brand-700 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    Kritiker
                  </button>
                </div>
              </div>

              {/* Controls for ANALYSIS Mode */}
              {activePromptType === 'ANALYSIS' && (
                <>
                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Zeitraum (Prompt)</label>
                    <input 
                      type="text" 
                      value={targetMonth}
                      onChange={(e) => setTargetMonth(e.target.value)}
                      className="w-full bg-brand-900 border border-brand-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                    />
                  </div>
                  <div className="pt-4 border-t border-brand-700">
                    <p className="text-xs text-slate-500 mb-2">Automatische Ausschlussliste</p>
                    <div className="bg-brand-900 p-2 rounded text-xs text-slate-400 max-h-32 overflow-y-auto">
                      {excludedStocksString || "Keine aktiven Aktien"}
                    </div>
                  </div>
                </>
              )}

              {/* Controls for CRITIC Mode */}
              {activePromptType === 'CRITIC' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Aktie auswählen</label>
                    <select
                      value={selectedStockId}
                      onChange={(e) => handleStockSelect(e.target.value)}
                      className="w-full bg-brand-900 border border-brand-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-brand-500"
                    >
                      <option value="">-- Bitte wählen --</option>
                      {activeStocks.map(s => (
                        <option key={s.id} value={s.id}>{s.symbol} - {s.name}</option>
                      ))}
                    </select>
                  </div>

                  {selectedStockId && (
                    <div className="bg-brand-900/50 p-3 rounded-lg border border-brand-700 flex justify-between items-center">
                      <div>
                        <span className="text-xs text-slate-500 block">Aktueller Kurs</span>
                        <span className="font-mono font-medium text-white">
                          {criticPrice ? `${criticPrice.toFixed(2)} €` : '---'}
                        </span>
                      </div>
                      <button 
                        onClick={refreshCriticPrice}
                        disabled={isFetchingPrice}
                        className={`p-2 rounded-md bg-brand-700 hover:bg-brand-600 text-white transition-all ${isFetchingPrice ? 'opacity-50' : ''}`}
                        title="Live Kurs laden"
                      >
                        <RefreshCw size={16} className={isFetchingPrice ? 'animate-spin' : ''} />
                      </button>
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>

          <div className="bg-gradient-to-br from-brand-500 to-yellow-600 p-5 rounded-xl shadow-lg text-brand-900 relative overflow-hidden">
            <div className="relative z-10">
              <h4 className="font-bold mb-2 flex items-center gap-2">
                <Sparkles size={18}/> Deep Research Pro
              </h4>
              <p className="text-sm mb-4 opacity-90 font-medium">
                Automatisierung aktivierbar
              </p>
              <button className="w-full py-2 bg-brand-900/20 hover:bg-brand-900/30 border border-brand-900/20 rounded-lg text-sm font-bold transition-colors backdrop-blur-sm">
                API Key Konfigurieren
              </button>
            </div>
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/20 rounded-full blur-2xl"></div>
          </div>
        </div>

        {/* Output Area */}
        <div className="md:col-span-2">
          <div className="bg-brand-800 rounded-xl border border-brand-700 shadow-lg overflow-hidden flex flex-col h-full max-h-[600px]">
            <div className="flex items-center justify-between p-4 border-b border-brand-700 bg-brand-900/50">
              <div className="flex items-center gap-2 text-slate-300">
                <Terminal size={18} />
                <span className="font-mono text-sm">
                  {activePromptType === 'ANALYSIS' ? 'prompt_analysis_v2.txt' : 'prompt_critic_v1.txt'}
                </span>
              </div>
              <button 
                onClick={handleCopy}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${copied ? 'bg-emerald-500/20 text-emerald-400' : 'bg-brand-700 hover:bg-brand-600 text-white'}`}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Kopiert!' : 'Kopieren'}
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1 bg-brand-900">
              <pre className="font-mono text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
                {activeText}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};