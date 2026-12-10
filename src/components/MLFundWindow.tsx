import React, { useEffect, useState } from 'react';
import { fetchMLDashboardData, type MLDashboardData } from '../utils/mlData';
import { sound } from '../utils/sound';

interface MLFundWindowProps {
  isActive: boolean;
  onFocus: () => void;
  onClose: () => void;
}

type MLTab = 'overview' | 'holdings' | 'decisions';

const pct = (v: number, digits = 2) => `${(v * 100).toFixed(digits)}%`;
const usd = (v: number) =>
  `$${v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const MLFundWindow: React.FC<MLFundWindowProps> = ({
  isActive,
  onFocus,
  onClose,
}) => {
  const [tab, setTab] = useState<MLTab>('overview');
  const [data, setData] = useState<MLDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchMLDashboardData();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch ML data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <section
      className={`xp-window xp-window-ml ${isActive ? 'is-active' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        onFocus();
      }}
    >
      <div className="xp-titlebar">
        <div className="xp-titlebar-left">
          <span className="xp-title-dot" style={{ background: '#34d399' }} />
          <span>NNC_Quant_ML.exe — Nesisuksi Negyvensi Capital</span>
        </div>
        <div className="xp-titlebar-controls">
          <button
            type="button"
            className="xp-win-btn"
            onClick={(e) => {
              e.stopPropagation();
              sound.click();
              load();
            }}
            title="Refresh live data"
          >
            ↻
          </button>
          <button
            type="button"
            className="xp-win-btn xp-win-close"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close ML Window"
          >
            ×
          </button>
        </div>
      </div>

      {/* Toolbar / Tabs */}
      <div className="xp-ml-toolbar">
        <div className="xp-ml-tabs">
          {(['overview', 'holdings', 'decisions'] as MLTab[]).map((t) => (
            <button
              key={t}
              type="button"
              className={`xp-ml-tab ${tab === t ? 'active' : ''}`}
              onClick={() => {
                sound.click();
                setTab(t);
              }}
            >
              {t === 'overview'
                ? 'Overview & Regime'
                : t === 'holdings'
                ? `Holdings (${data?.holdings.length ?? 0})`
                : `Decisions (${data?.decisions.length ?? 0})`}
            </button>
          ))}
        </div>
        <a
          href="https://github.com/roccopoc/nesisuksinegyvensi"
          target="_blank"
          rel="noreferrer"
          className="xp-side-link"
          style={{ fontSize: '11px' }}
        >
          Repo ↗
        </a>
      </div>

      <div className="xp-ml-body">
        {loading && <div className="xp-ml-status">Fetching live ML model output from GitHub...</div>}
        {error && (
          <div className="xp-ml-status" style={{ color: '#b91c1c' }}>
            Error: {error}
          </div>
        )}

        {!loading && !error && data && tab === 'overview' && (
          <div className="xp-ml-section">
            <div className="xp-ml-header-row">
              <div>
                <div style={{ fontWeight: 700, fontSize: '13px', color: '#0a246a' }}>
                  {data.summary.fund_name}
                </div>
                <div style={{ fontSize: '11px', color: '#444' }}>
                  Model: <strong>{data.summary.model.name}</strong> ·{' '}
                  {data.summary.model.train_samples.toLocaleString()} train samples
                </div>
              </div>
              <div style={{ textAlign: 'right', fontSize: '11px', color: '#555' }}>
                <div>Market: {data.summary.latest_market_date}</div>
                <div>Regime: <strong>{data.summary.regime.regime}</strong></div>
              </div>
            </div>

            <div className="xp-ml-kpi-grid">
              <div className="xp-ml-kpi">
                <span className="xp-ml-kpi-label">CURRENT NAV</span>
                <span className="xp-ml-kpi-val">{usd(data.summary.current_nav)}</span>
              </div>
              <div className="xp-ml-kpi">
                <span className="xp-ml-kpi-label">S&amp;P 500 BENCH</span>
                <span className="xp-ml-kpi-val">{usd(data.summary.sp500_nav)}</span>
              </div>
              <div className="xp-ml-kpi">
                <span className="xp-ml-kpi-label">VIX LEVEL</span>
                <span className="xp-ml-kpi-val">{data.summary.regime.vix_level.toFixed(2)}</span>
              </div>
              <div className="xp-ml-kpi">
                <span className="xp-ml-kpi-label">SHARPE / BETA</span>
                <span className="xp-ml-kpi-val">
                  {data.summary.metrics.sharpe_ratio.toFixed(2)} / {data.summary.metrics.beta.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="xp-section-title" style={{ marginTop: '12px' }}>
              Macro &amp; Regime Signals
            </div>
            <div className="xp-ml-signals">
              <span>21d Bench Vol: {pct(data.summary.regime.bench_vol_21d)}</span>
              <span>Dist SMA200: {pct(data.summary.regime.bench_dist_sma200)}</span>
              <span>Credit Spread 21d: {pct(data.summary.regime.credit_spread_21d)}</span>
              <span>Yield Curve 10Y-3M: {data.summary.regime.yield_curve_10y_3m.toFixed(3)}</span>
            </div>
          </div>
        )}

        {!loading && !error && data && tab === 'holdings' && (
          <div style={{ overflowX: 'auto' }}>
            <table className="xp-ml-table">
              <thead>
                <tr>
                  <th>Ticker</th>
                  <th>Weight</th>
                  <th>Value</th>
                  <th>21d Exp Excess</th>
                  <th>Uncertainty</th>
                  <th>Top Driver</th>
                </tr>
              </thead>
              <tbody>
                {data.holdings.map((h) => {
                  const topDriver = h.top_drivers?.[0];
                  return (
                    <tr key={h.ticker}>
                      <td>
                        <strong>{h.ticker}</strong>
                      </td>
                      <td>{pct(h.weight)}</td>
                      <td>{usd(h.dollar_value)}</td>
                      <td
                        style={{
                          color: h.expected_excess_return_21d >= 0 ? '#15803d' : '#b91c1c',
                          fontWeight: 700,
                        }}
                      >
                        {pct(h.expected_excess_return_21d)}
                      </td>
                      <td>{pct(h.uncertainty)}</td>
                      <td style={{ fontSize: '10.5px', color: '#444' }}>
                        {topDriver ? `${topDriver.feature} (${topDriver.contribution >= 0 ? '+' : ''}${topDriver.contribution.toFixed(4)})` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && data && tab === 'decisions' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {data.decisions.map((d, idx) => (
              <div key={`${d.date}-${idx}`} className="xp-ml-decision-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                  <span>{d.date} · {d.rationale.model_used}</span>
                  <span>NAV: {usd(d.nav_after_cost)}</span>
                </div>
                <div style={{ fontSize: '11px', color: '#333', marginTop: '4px', display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                  <span>Equity: {pct(d.rationale.allocation_summary.equity_weight)}</span>
                  <span>Cash/Def: {pct(d.rationale.allocation_summary.defensive_and_cash_weight)}</span>
                  <span>Exp Annual Excess: {pct(d.rationale.allocation_summary.expected_annual_excess_return)}</span>
                  <span>Exp Vol: {pct(d.rationale.allocation_summary.expected_annual_volatility)}</span>
                  <span>Ex-Ante Beta: {d.rationale.allocation_summary.ex_ante_beta.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
