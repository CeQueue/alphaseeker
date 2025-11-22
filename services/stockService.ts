import { Stock, StockStatus, TriggerEvent } from '../types';

// Mock data generator for the demo
const generateMockChart = (basePrice: number) => {
  const data = [];
  let price = basePrice * 0.85;
  const now = new Date();
  for (let i = 180; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    // Random walk
    price = price * (1 + (Math.random() * 0.04 - 0.019));
    data.push({
      date: date.toISOString().split('T')[0],
      price: parseFloat(price.toFixed(2)),
    });
  }
  return data;
};

const MOCK_STOCKS: Stock[] = [
  {
    id: '1',
    symbol: 'SIE.DE',
    name: 'Siemens AG',
    currentPrice: 168.40,
    lastUpdated: new Date().toISOString(),
    status: StockStatus.WATCHLIST,
    analysis: {
      summary: "Starkes Auftragsbuch im Bereich Digital Industries. Unterbewertung im Vergleich zu US-Peers.",
      score: 88,
      upsidePotential: "16.5%",
      fairValue: "195.00 €",
      stopLoss: "155.00 €",
      entryPoint: "Market",
      sector: "Industrie"
    },
    triggers: [
      {
        id: 't1',
        date: '2025-09-15',
        description: 'Capital Markets Day',
        impactLevel: 'HIGH',
        impactDirection: 'POSITIVE',
        probability: 85,
        expectedChange: "+4%"
      },
      {
        id: 't2',
        date: '2025-10-02',
        description: 'EU Green Deal Funding Decision',
        impactLevel: 'MEDIUM',
        impactDirection: 'POSITIVE',
        probability: 60,
        expectedChange: "+2.5%"
      }
    ],
    chartData: generateMockChart(168.40)
  },
  {
    id: '2',
    symbol: 'VOW3.DE',
    name: 'Volkswagen AG Vz.',
    currentPrice: 112.30,
    lastUpdated: new Date().toISOString(),
    status: StockStatus.WATCHLIST,
    analysis: {
      summary: "Turnaround-Kandidat. China-Geschäft stabilisiert sich schneller als erwartet.",
      score: 72,
      upsidePotential: "22.1%",
      fairValue: "140.00 €",
      stopLoss: "105.00 €",
      entryPoint: "Limit 110 €",
      sector: "Automotive"
    },
    triggers: [
      {
        id: 't3',
        date: '2025-09-28',
        description: 'Q3 Earnings Call',
        impactLevel: 'HIGH',
        impactDirection: 'NEUTRAL',
        probability: 100,
        expectedChange: "+/- 5%"
      }
    ],
    chartData: generateMockChart(112.30)
  }
];

export const getInitialStocks = (): Stock[] => {
  // In a real app, fetch from LocalStorage or Database
  const stored = localStorage.getItem('alphaSeeker_stocks');
  return stored ? JSON.parse(stored) : MOCK_STOCKS;
};

export const saveStocksToStorage = (stocks: Stock[]) => {
  localStorage.setItem('alphaSeeker_stocks', JSON.stringify(stocks));
};

/**
 * Checks if the LS Exchange is currently open.
 * LS Exchange Trading Hours (Approximate):
 * Mo-Fr: 07:30 - 23:00
 * Sa: 10:00 - 13:00
 * So: 17:00 - 19:00
 */
export const getMarketStatus = (): { isOpen: boolean; message: string } => {
  const now = new Date();
  const day = now.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const hour = now.getHours();
  const minute = now.getMinutes();
  const time = hour + minute / 60; // Decimal time

  // Weekdays (Mon-Fri)
  if (day >= 1 && day <= 5) {
    if (time >= 7.5 && time < 23) return { isOpen: true, message: "Geöffnet (LS)" };
    return { isOpen: false, message: "Geschlossen (Mo-Fr 07:30-23:00)" };
  }

  // Saturday
  if (day === 6) {
    if (time >= 10 && time < 13) return { isOpen: true, message: "Geöffnet (Wochenendhandel)" };
    return { isOpen: false, message: "Geschlossen (Sa 10:00-13:00)" };
  }

  // Sunday
  if (day === 0) {
    if (time >= 17 && time < 19) return { isOpen: true, message: "Geöffnet (Sonntagshandel)" };
    return { isOpen: false, message: "Geschlossen (So 17:00-19:00)" };
  }

  return { isOpen: false, message: "Geschlossen" };
};

/**
 * Simulates fetching real-time prices from LS Exchange Hamburg.
 * Respects trading hours.
 */
export const fetchCurrentPrice = async (symbol: string, currentPrice?: number): Promise<number> => {
  // Simulate API latency
  await new Promise(resolve => setTimeout(resolve, 600));
  
  const { isOpen } = getMarketStatus();

  // If Market is Closed, return the existing price without fluctuation
  if (!isOpen && currentPrice !== undefined && currentPrice > 0) {
    console.log(`[LS Exchange] Market Closed. Holding price for ${symbol}`);
    return currentPrice;
  }

  // Mock price variation (Only when market is open)
  const base = currentPrice && currentPrice > 0 ? currentPrice : 100; 
  // Random fluctuation between -0.8% and +0.8% for live feel
  const changePercent = (Math.random() * 0.016) - 0.008;
  const newPrice = base * (1 + changePercent);
  
  return parseFloat(newPrice.toFixed(2));
};

/**
 * API Hook for future AI Deep Research Integration
 */
export const runDeepResearch = async (stockName: string): Promise<any> => {
  console.log(`[Future Integration] Sending ${stockName} to Gemini API...`);
  // Placeholder for API call
  await new Promise(resolve => setTimeout(resolve, 2000));
  return { success: true, message: "API Integration Ready" };
};