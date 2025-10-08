
import React, { useState, useEffect } from 'react'
import axios from 'axios'
import Plot from 'react-plotly.js'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';

// These will be fetched from backend/yfinance
// industries: array of industry names
// industrySymbols: { [industry]: [symbols] }
const defaultSymbol = 'AAPL';

function UserDashboard() {
  const [industries, setIndustries] = useState([]); // [{industry, companies: [{symbol, name}]}]
  const [industry, setIndustry] = useState('');
  const [companies, setCompanies] = useState([]); // companies for selected industry [{symbol, name}]
  const [symbol, setSymbol] = useState('');
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showIndustry, setShowIndustry] = useState(false);
  const [symbolFilter, setSymbolFilter] = useState('');
  const [bulkData, setBulkData] = useState(null);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkError, setBulkError] = useState('');

  // Fix: Add missing fetchBulkStocks function
  const fetchBulkStocks = async () => {
    setBulkLoading(true);
    setBulkError('');
    setBulkData(null);
    // Example: combine all industry symbols (in real use, get from user input or backend)
  const allSymbols = companies.map(c => c.symbol);
    try {
      const res = await axios.post('/stocks/quotes', { symbols: allSymbols });
      setBulkData(res.data);
    } catch (e) {
      setBulkError('Failed to fetch bulk stock data');
    }
    setBulkLoading(false);
  };


  // Fetch industries and symbols from backend on mount
  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const res = await axios.get('/stocks/industries');
        setIndustries(res.data.industries); // [{industry, companies: [{symbol, name}]}]
        if (res.data.industries.length > 0) {
          setIndustry(res.data.industries[0].industry);
          setCompanies(res.data.industries[0].companies);
          if (res.data.industries[0].companies.length > 0) {
            setSymbol(res.data.industries[0].companies[0].symbol);
          }
        }
      } catch (e) {
        setError('Failed to fetch industries');
      }
    };
    fetchIndustries();
  }, []);

  // When industry changes, update symbol to first symbol for that industry
  useEffect(() => {
    if (!industry) return;
    // Find companies for selected industry
    const ind = industries.find(i => i.industry === industry);
    if (ind && ind.companies && ind.companies.length > 0) {
      setCompanies(ind.companies);
      setSymbol(ind.companies[0].symbol);
    } else {
      setCompanies([]);
      setSymbol('');
    }
  }, [industry, industries]);

  useEffect(() => {
    if (showIndustry && symbol) fetchStock(symbol);
    // eslint-disable-next-line
  }, [symbol, showIndustry]);

  // No industryType or filteredIndustries logic needed anymore

  const fetchStock = async (sym) => {
    setLoading(true)
    setError('')
    try {
      const res = await axios.post('/stocks/quote', { symbol: sym })
      setChartData(res.data.series)
    } catch (e) {
      setError('Failed to fetch stock data')
      setChartData([])
    }
    setLoading(false)
  }

  const handleSymbolChange = (e) => {
    setSymbol(e.target.value)
  }

  // No industryType logic needed, just show all industries

  const handleIndustryChange = (e) => {
    setIndustry(e.target.value);
    setShowIndustry(false);
  };

  const handleViewStocks = () => {
    setShowIndustry(true)
  }

  // Mock historical data for the selected stock
  const historicalTable = [
    {
      symbol,
      industry,
      market_cap: '2.5T',
      market_cap_formatted: '$2.5T',
      latest_volume: 1110000,
      mrs_current: 15.7,
      weekly_growth: '+2.1%',
      total_stocks: (companies && Array.isArray(companies) ? companies.length : 0),
      total_market_cap_formatted: '$3.1T',
      price_vs_sma_pct: '+5.2%',
      watchlist_type: 'Bullish',
    },
  ]

    return (
      <div className="dashboard-root" style={{ display: 'flex', minHeight: '100vh', background: '#f7fafc' }}>
        {/* Sidebar */}
        <aside className="dashboard-sidebar" style={{ width: 300, background: 'linear-gradient(180deg, #1e293b 0%, #334155 100%)', color: '#fff', padding: '32px 20px 20px 20px', display: 'flex', flexDirection: 'column', gap: 18, minHeight: '100vh' }}>
          <div className="sidebar-header" style={{ fontSize: 18, fontWeight: 700, marginBottom: 24, letterSpacing: 0.5 }}>
            <span className="sidebar-title" style={{ color: '#fff', fontSize: 20, fontWeight: 600 }}>&#9881; Settings</span>
          </div>
          <div className="sidebar-section" style={{ marginBottom: 18 }}>
            <label className="sidebar-label" style={{ fontSize: 15, fontWeight: 500, marginBottom: 6, display: 'block' }}>Select Market Types</label>
            <select className="input sidebar-select" style={{ marginTop: 6, background: '#1e293b', color: '#fff', border: '1px solid #334155' }} value={industry} onChange={handleIndustryChange}>
              {(industries && Array.isArray(industries) ? industries : []).map(i => <option key={i.industry} value={i.industry}>{i.industry}</option>)}
            </select>
          </div>
          <div className="sidebar-section" style={{ marginBottom: 18 }}>
            <label className="sidebar-label" style={{ fontSize: 15, fontWeight: 500, marginBottom: 6, display: 'block' }}>Select Market</label>
            <select className="input sidebar-select" style={{ marginTop: 6, background: '#1e293b', color: '#fff', border: '1px solid #334155' }} value={symbol} onChange={handleSymbolChange}>
              {(companies && Array.isArray(companies) ? companies : []).map(c => (
                <option key={c.symbol} value={c.symbol}>{c.name} ({c.symbol})</option>
              ))}
            </select>
            {/* Show company names */}
            <div style={{ marginTop: 8, color: '#cbd5e1', fontSize: 13 }}>
              {(companies && Array.isArray(companies) ? companies : []).map(c => (
                <div key={c.symbol} style={{ marginBottom: 2 }}>
                  {c.name} ({c.symbol})
                </div>
              ))}
            </div>
          </div>
          <div className="sidebar-section" style={{ marginBottom: 18 }}>
            <label className="sidebar-label" style={{ fontSize: 15, fontWeight: 500, marginBottom: 6, display: 'block' }}>Chart Watchlist</label>
            <select className="input sidebar-select" style={{ marginTop: 6, background: '#1e293b', color: '#fff', border: '1px solid #334155' }}>
              <option>Select Market Charts</option>
            </select>
          </div>
          <div className="sidebar-section" style={{ marginBottom: 18 }}>
            <label className="sidebar-label" style={{ fontSize: 15, fontWeight: 500, marginBottom: 6, display: 'block' }}>Data Filters</label>
            <div className="sidebar-filter-row" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span className="sidebar-filter-label" style={{ fontSize: 14, width: 90 }}>Market</span>
              <input className="input sidebar-filter-input" style={{ background: '#334155', color: '#fff', border: '1px solid #475569', width: 60, fontSize: 14 }} value="US" readOnly />
            </div>
            <div className="sidebar-filter-row" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span className="sidebar-filter-label" style={{ fontSize: 14, width: 90 }}>MRSI Min</span>
              <input className="input sidebar-filter-input" style={{ background: '#334155', color: '#fff', border: '1px solid #475569', width: 60, fontSize: 14 }} value="50" readOnly />
            </div>
            <div className="sidebar-filter-row" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span className="sidebar-filter-label" style={{ fontSize: 14, width: 90 }}>Min Vol (M)</span>
              <input className="input sidebar-filter-input" style={{ background: '#334155', color: '#fff', border: '1px solid #475569', width: 60, fontSize: 14 }} value="1" readOnly />
            </div>
          </div>
          <div className="sidebar-btn-row" style={{ display: 'flex', gap: 8, margin: '18px 0 0 0' }}>
            <button className="sidebar-btn sidebar-btn-reset" style={{ flex: 1, padding: '8px 0', border: 'none', borderRadius: 6, fontWeight: 600, fontSize: 15, cursor: 'pointer', background: '#facc15', color: '#222' }}>Reset</button>
            <button className="sidebar-btn sidebar-btn-close" style={{ flex: 1, padding: '8px 0', border: 'none', borderRadius: 6, fontWeight: 600, fontSize: 15, cursor: 'pointer', background: '#2563eb', color: '#fff' }}>Close</button>
            <button className="sidebar-btn sidebar-btn-view" style={{ flex: 1, padding: '8px 0', border: 'none', borderRadius: 6, fontWeight: 600, fontSize: 15, cursor: 'pointer', background: '#22c55e', color: '#fff' }} onClick={handleViewStocks}>View Stocks</button>
          </div>
          <div className="sidebar-subscription" style={{ marginTop: 24 }}>
            <button className="sidebar-btn-subscribe" style={{ width: '100%', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 6, padding: '10px 0', fontSize: 16, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>&#128179; Subscription</button>
          </div>
        </aside>
        <main className="dashboard-main" style={{ flex: 1, padding: 32, background: '#f7fafc' }}>
          <div className="dashboard-header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <div className="dashboard-title" style={{ fontSize: 24, fontWeight: 700, color: '#222' }}>SECTOR CHARTS <span className="dashboard-title-desc" style={{ fontSize: 15, fontWeight: 400, color: '#64748b', marginLeft: 8 }}>– Bullish sectors only (w/ 50 & 150 MA, Volume, MRSI vs S&P500)</span></div>
            <button className="dashboard-settings-btn" style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 6, padding: '7px 18px', fontSize: 15, fontWeight: 500, color: '#222', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>Settings</button>
          </div>
          <div className="dashboard-charts-grid" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 28 }}>
            {showIndustry && (
              <div className="dashboard-industry-section" style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(30,41,59,0.04)', padding: '22px 18px 18px 18px', minWidth: 0 }}>
                <div className="dashboard-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                  <span className="dashboard-card-title" style={{ fontSize: 18, fontWeight: 700, color: '#222' }}>{industry}</span>
                  <span className="dashboard-card-badge bullish" style={{ fontSize: 15, fontWeight: 700, background: '#e0fce6', color: '#16a34a', borderRadius: 8, padding: '4px 16px', marginLeft: 8, display: 'flex', alignItems: 'center' }}>
                    <span style={{ display: 'inline-block', width: 10, height: 10, background: '#16a34a', borderRadius: '50%', marginRight: 8 }}></span>
                    Bullish
                  </span>
                </div>
                {/* Stock Symbol Filter Dropdown */}
                <div style={{ marginBottom: 16, width: '100%' }}>
                  <select
                    value={symbolFilter}
                    onChange={e => setSymbolFilter(e.target.value)}
                    style={{ width: 220, padding: 8, borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 15 }}
                  >
                    <option value="">All Symbols</option>
                    {(companies && Array.isArray(companies) ? companies : []).map(c => (
                      <option key={c.symbol} value={c.symbol}>{c.symbol} - {c.name}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, marginTop: 0 }}>
                  {/* Stock Table and Visual Chart */}
                  <div style={{ flex: 2, minWidth: 320 }}>
                    <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 10 }}>Stock Table</div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                      <thead>
                        <tr style={{ background: '#f3f6fa' }}>
                          <th style={{ padding: 8 }}>Symbol</th>
                          <th style={{ padding: 8 }}>Price</th>
                          <th style={{ padding: 8 }}>Volume</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(companies && Array.isArray(companies) ? companies : [])
                          .filter(c => !symbolFilter || c.symbol === symbolFilter)
                          .map(c => (
                            <tr key={c.symbol} style={{ borderBottom: '1px solid #eee' }}>
                              <td style={{ padding: 8 }}>{c.name} ({c.symbol})</td>
                              <td style={{ padding: 8 }}>{chartData.length ? `$${chartData[chartData.length-1].price.toFixed(2)}` : '-'}</td>
                              <td style={{ padding: 8 }}>{chartData.length ? chartData[chartData.length-1].volume : '-'}</td>
                            </tr>
                        ))}
                      </tbody>
                    </table>
                    {/* Recharts visual chart for selected stock */}
                    <div style={{ marginTop: 24, background: '#f8fafc', borderRadius: 8, padding: 12 }}>
                      <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 8 }}>Visual Chart (Recharts)</div>
                      <ResponsiveContainer width="100%" height={180}>
                        <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" minTickGap={20} />
                          <YAxis domain={['auto', 'auto']} />
                          <Tooltip />
                          <Legend />
                          <Line type="monotone" dataKey="price" stroke="#2563eb" name="Price" dot={false} />
                          <Line type="monotone" dataKey="benchmark" stroke="#f87171" name="SMA" dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                      <ResponsiveContainer width="100%" height={120}>
                        <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" minTickGap={20} />
                          <YAxis domain={['auto', 'auto']} />
                          <Tooltip />
                          <Bar dataKey="volume" fill="#10b981" name="Volume" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  {/* Volume Table */}
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 10 }}>Volume Table</div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                      <thead>
                        <tr style={{ background: '#f3f6fa' }}>
                          <th style={{ padding: 8 }}>Symbol</th>
                          <th style={{ padding: 8 }}>Volume</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(companies && Array.isArray(companies) ? companies : [])
                          .filter(c => !symbolFilter || c.symbol === symbolFilter)
                          .map(c => (
                            <tr key={c.symbol} style={{ borderBottom: '1px solid #eee' }}>
                              <td style={{ padding: 8 }}>{c.name} ({c.symbol})</td>
                              <td style={{ padding: 8 }}>{chartData.length ? chartData[chartData.length-1].volume : '-'}</td>
                            </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {/* Bullish Status */}
                  <div style={{ flex: 1, minWidth: 180, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 10 }}>Bullish Status</div>
                    <span style={{ display: 'inline-block', width: 18, height: 18, background: '#16a34a', borderRadius: '50%', marginBottom: 8 }}></span>
                    <div style={{ color: '#16a34a', fontWeight: 700, fontSize: 18 }}>Bullish</div>
                  </div>
                </div>
              </div>
            )}
          </div>
          {/* ...existing code for tables and summaries... */}
          {bulkData && (
            <div style={{ background: '#fff', borderRadius: 8, padding: 24, marginBottom: 32 }}>
              <div style={{ fontWeight: 600, fontSize: 18, marginBottom: 12 }}>Bulk Stock Data (Sample)</div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ background: '#f3f6fa' }}>
                    <th style={{ padding: 8 }}>Symbol</th>
                    <th style={{ padding: 8 }}>Short Name</th>
                    <th style={{ padding: 8 }}>Sector</th>
                    <th style={{ padding: 8 }}>Market Cap</th>
                    <th style={{ padding: 8 }}>Last Price</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(bulkData).slice(0, 20).map(([sym, info]) => (
                    <tr key={sym} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: 8 }}>{sym}</td>
                      <td style={{ padding: 8 }}>{info.shortName || '-'}</td>
                      <td style={{ padding: 8 }}>{info.sector || '-'}</td>
                      <td style={{ padding: 8 }}>{info.marketCap ? `$${info.marketCap}` : '-'}</td>
                      <td style={{ padding: 8 }}>{info.prices && info.prices.length ? `$${info.prices[info.prices.length-1].close}` : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ marginTop: 8, color: '#888', fontSize: 13 }}>Showing 20 of {Object.keys(bulkData).length} stocks</div>
            </div>
          )}
          {/* ...existing code for tables and summaries... */}
          {showIndustry && <>
          <div style={{ background: '#fff', borderRadius: 8, padding: 24, marginBottom: 32 }}>
            <div style={{ fontWeight: 600, fontSize: 18, marginBottom: 12 }}>Industry Analysis: {industry}</div>
            <div style={{ marginBottom: 16, color: '#2563eb', fontWeight: 500 }}>
              Why Bullish? <span style={{ color: '#222', fontWeight: 400 }}>
                {industry === 'Wholesale Distributors' && 'Strong price momentum, high volume, and positive MRS for most stocks.'}
                {industry === 'Tobacco' && 'Consistent growth, outperforming benchmark, and bullish technicals.'}
                {industry === 'General Bldg Contractors' && 'Rising demand, strong volume, and positive price action.'}
                {industry === 'Biotechnology' && 'Breakout above resistance, high MRS, and strong volume.'}
                {industry === 'Homebuilding' && 'Bullish trend, high volume, and strong price vs SMA.'}
                {industry === 'Professional and commercial equipment' && 'Steady growth, positive MRS, and above-benchmark performance.'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 24, marginBottom: 24 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, marginBottom: 8 }}>Stock Price Chart</div>
                <div style={{ height: 240 }}>
                  <Plot
                    data={[{
                      x: chartData.map(d => d.date),
                      y: chartData.map(d => d.price),
                      type: 'scatter',
                      mode: 'lines+markers',
                      marker: { color: '#2563eb' },
                      name: 'Stock Price',
                    }]}
                    layout={{
                      autosize: true,
                      height: 220,
                      margin: { t: 20, l: 40, r: 20, b: 40 },
                      xaxis: { title: 'Date' },
                      yaxis: { title: 'Price' },
                    }}
                    style={{ width: '100%' }}
                    useResizeHandler={true}
                  />
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, marginBottom: 8 }}>Volume Chart</div>
                <div style={{ height: 240 }}>
                  <Plot
                    data={[{
                      x: chartData.map(d => d.date),
                      y: chartData.map(d => d.volume),
                      type: 'scatter',
                      mode: 'lines+markers',
                      marker: { color: '#10b981' },
                      name: 'Volume',
                    }]}
                    layout={{
                      autosize: true,
                      height: 220,
                      margin: { t: 20, l: 40, r: 20, b: 40 },
                      xaxis: { title: 'Date' },
                      yaxis: { title: 'Volume' },
                    }}
                    style={{ width: '100%' }}
                    useResizeHandler={true}
                  />
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 24, marginBottom: 24 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, marginBottom: 8 }}>Bullish Status</div>
                <div style={{ color: '#22c55e', fontWeight: 600, fontSize: 18 }}>Bullish</div>
              </div>
            </div>

            {/* Stock MRS Table */}
            <div style={{ background: '#f8fafc', borderRadius: 8, padding: 16, marginBottom: 24 }}>
              <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 10 }}>Stock MRS Table</div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ background: '#f3f6fa' }}>
                    <th style={{ padding: 8 }}>Symbol</th>
                    <th style={{ padding: 8 }}>MRS</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: 8 }}>{symbol}</td>
                    <td style={{ padding: 8 }}>{Math.round(Math.random()*20+10)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Current Price Table */}
            <div style={{ background: '#f8fafc', borderRadius: 8, padding: 16, marginBottom: 24 }}>
              <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 10 }}>Current Price Table</div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ background: '#f3f6fa' }}>
                    <th style={{ padding: 8 }}>Symbol</th>
                    <th style={{ padding: 8 }}>Current Price</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: 8 }}>{symbol}</td>
                    <td style={{ padding: 8 }}>{chartData.length ? `$${chartData[chartData.length-1].price.toFixed(2)}` : '-'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div style={{marginTop:16}}>
              <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 10 }}>Historical Data Table</div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ background: '#f3f6fa' }}>
                    <th style={{ padding: 8 }}>symbol</th>
                    <th style={{ padding: 8 }}>industry</th>
                    <th style={{ padding: 8 }}>market_cap</th>
                    <th style={{ padding: 8 }}>market_cap_formatted</th>
                    <th style={{ padding: 8 }}>latest_volume</th>
                    <th style={{ padding: 8 }}>mrs_current</th>
                    <th style={{ padding: 8 }}>weekly_growth</th>
                    <th style={{ padding: 8 }}>total_stocks</th>
                    <th style={{ padding: 8 }}>total_market_cap_formatted</th>
                    <th style={{ padding: 8 }}>price_vs_sma_pct</th>
                    <th style={{ padding: 8 }}>watchlist_type</th>
                  </tr>
                </thead>
                <tbody>
                  {historicalTable.map((row, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: 8 }}>{row.symbol}</td>
                      <td style={{ padding: 8 }}>{row.industry}</td>
                      <td style={{ padding: 8 }}>{row.market_cap}</td>
                      <td style={{ padding: 8 }}>{row.market_cap_formatted}</td>
                      <td style={{ padding: 8 }}>{row.latest_volume}</td>
                      <td style={{ padding: 8 }}>{row.mrs_current}</td>
                      <td style={{ padding: 8 }}>{row.weekly_growth}</td>
                      <td style={{ padding: 8 }}>{row.total_stocks}</td>
                      <td style={{ padding: 8 }}>{row.total_market_cap_formatted}</td>
                      <td style={{ padding: 8 }}>{row.price_vs_sma_pct}</td>
                      <td style={{ padding: 8 }}>{row.watchlist_type}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {/*
          <div style={{ background: '#fff', borderRadius: 8, padding: 20, marginBottom: 32 }}>
            <div style={{ fontWeight: 600, fontSize: 18, marginBottom: 12 }}>All Industries Summary (Page 1 of 15)</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ background: '#f3f6fa' }}>
                  <th style={{ textAlign: 'left', padding: 8 }}>Industry</th>
                  <th style={{ textAlign: 'right', padding: 8 }}>Price vs time_pct</th>
                  <th style={{ textAlign: 'right', padding: 8 }}>Total Market Cap</th>
                  <th style={{ textAlign: 'right', padding: 8 }}>Bullish Stocks</th>
                  <th style={{ textAlign: 'right', padding: 8 }}>Total Stocks</th>
                </tr>
              </thead>
              <tbody>
                {industrySummary && industrySummary.filter(row => row.industry === industry).map((row, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: 8 }}>{row.industry}</td>
                    <td style={{ padding: 8, textAlign: 'right' }}>{row.price}</td>
                    <td style={{ padding: 8, textAlign: 'right' }}>{row.marketCap}</td>
                    <td style={{ padding: 8, textAlign: 'right' }}>{row.bullish}</td>
                    <td style={{ padding: 8, textAlign: 'right' }}>{row.stocks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginTop: 8, color: '#888', fontSize: 13 }}>Showing selected industry summary</div>
          </div>
          */}
          {/*
          <div style={{ background: '#fff', borderRadius: 8, padding: 20, marginBottom: 32 }}>
            <div style={{ fontWeight: 600, fontSize: 18, marginBottom: 12 }}>Top Bullish Stocks</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ background: '#f3f6fa' }}>
                  <th style={{ textAlign: 'left', padding: 8 }}>Symbol</th>
                  <th style={{ textAlign: 'left', padding: 8 }}>Industry</th>
                  <th style={{ textAlign: 'right', padding: 8 }}>Market Cap</th>
                  <th style={{ textAlign: 'right', padding: 8 }}>Weekly Growth</th>
                </tr>
              </thead>
              <tbody>
                {topBullish && topBullish.filter(row => row.industry === industry || industryType === 'All').map((row, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: 8 }}>{row.symbol}</td>
                    <td style={{ padding: 8 }}>{row.industry}</td>
                    <td style={{ padding: 8, textAlign: 'right' }}>{row.marketCap}</td>
                    <td style={{ padding: 8, textAlign: 'right' }}>{row.growth}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          */}
        </>}
      </main>
    </div>
  )
}

export default UserDashboard
