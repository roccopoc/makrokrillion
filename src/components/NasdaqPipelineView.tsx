import React, { useEffect, useMemo, useState } from 'react';
import { sound } from '../utils/sound';
import '../styles/nasdaq-pipeline.css';

const DATA_BASE = 'https://raw.githubusercontent.com/roccopoc/v2/main/data/reports';

interface NasdaqPipelineViewProps {
  onBackToDesktop: () => void;
}

interface ReportAllocation {
  rank?: number;
  ticker: string;
  company_name?: string;
  target_weight: number;
  target_dollars: number;
  last_price: number;
  expected_return_20d: number;
  risk_adjusted_return?: number;
  suitability_score?: number;
  rationale?: string;
}

interface ReportRankingItem {
  rank?: number;
  ticker: string;
  company_name?: string;
  eligible?: boolean;
  exclusion_reason?: string;
  suitability_score?: number;
  expected_return_20d: number;
  prob_positive_20d?: number;
  expected_volatility?: number;
  downside_risk_cvar_95?: number;
  prediction_uncertainty?: number;
  sub_model_signals?: {
    trend_momentum?: number;
    mean_reversion?: number;
    risk_quality?: number;
    liquidity_regime?: number;
  };
}

interface RiskCheck {
  name: string;
  actual_value: string | number;
  limit_value: string | number;
  passed: boolean;
}

interface ExecutedOrder {
  side?: string;
  ticker: string;
  qty: number | string;
  status?: string;
  error?: string;
}

interface PipelineReport {
  snapshot?: {
    as_of_date?: string;
    count?: number;
  };
  data_summary?: {
    successful?: number;
    total?: number;
    failed?: number;
  };
  portfolio_proposal?: {
    all_checks_passed?: boolean;
    cash_weight?: number;
    cash_dollars?: number;
    total_capital?: number;
    eligible_count?: number;
    expected_portfolio_return_20d?: number;
    expected_portfolio_volatility?: number;
    is_executed?: boolean;
    allocations?: ReportAllocation[];
    risk_checks?: RiskCheck[];
  };
  monitoring_summary?: Record<string, number>;
  executed_orders?: ExecutedOrder[];
  diff?: {
    previous_date?: string;
    added?: unknown[];
    removed?: unknown[];
    ticker_changes?: unknown[];
  };
  strategy_config?: {
    trend_momentum_weight?: number;
    mean_reversion_weight?: number;
    risk_quality_weight?: number;
    liquidity_regime_weight?: number;
    max_positions?: number | null;
    min_cash_reserve_pct?: number;
    max_position_weight?: number;
    max_sector_weight?: number;
    min_suitability_score?: number;
  };
  full_ranking?: ReportRankingItem[];
}

const PALETTE = [
  '#38bdf8',
  '#22c55e',
  '#a78bfa',
  '#f59e0b',
  '#fb7185',
  '#14b8a6',
  '#60a5fa',
  '#f472b6',
  '#facc15',
  '#818cf8',
  '#34d399',
  '#f97316',
];

const fmtPct = (v: number | null | undefined, digits = 2) =>
  v === null || v === undefined || Number.isNaN(Number(v))
    ? '—'
    : `${(Number(v) * 100).toFixed(digits)}%`;

const fmtSignedPct = (v: number | null | undefined, digits = 2) =>
  v === null || v === undefined || Number.isNaN(Number(v))
    ? '—'
    : `${Number(v) >= 0 ? '+' : ''}${(Number(v) * 100).toFixed(digits)}%`;

const fmtUsd = (v: number | null | undefined) =>
  `$${Number(v || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const NasdaqPipelineView: React.FC<NasdaqPipelineViewProps> = ({
  onBackToDesktop,
}) => {
  const [report, setReport] = useState<PipelineReport | null>(null);
  const [dates, setDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('latest');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function init() {
      setLoading(true);
      setError(null);
      try {
        const [latestRes, histRes] = await Promise.all([
          fetch(`${DATA_BASE}/latest.json`, { cache: 'no-store' }),
          fetch(`${DATA_BASE}/history.json`, { cache: 'no-store' }).catch(() => null),
        ]);
        if (!latestRes.ok) throw new Error(`HTTP ${latestRes.status}`);
        const latest = (await latestRes.json()) as PipelineReport;
        let histDates: string[] = [];
        if (histRes && histRes.ok) {
          const hist = (await histRes.json()) as { date: string }[];
          histDates = (hist || []).map((h) => h.date).reverse();
        }
        if (!active) return;
        setReport(latest);
        setDates(histDates);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load feed');
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  const handleDateChange = async (val: string) => {
    setSelectedDate(val);
    setLoading(true);
    setError(null);
    try {
      const url =
        val === 'latest' ? `${DATA_BASE}/latest.json` : `${DATA_BASE}/report_${val}.json`;
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rep = (await res.json()) as PipelineReport;
      setReport(rep);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load report');
    } finally {
      setLoading(false);
    }
  };

  const filteredRanking = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (report?.full_ranking || []).filter(
      (p) =>
        !q ||
        p.ticker.toLowerCase().includes(q) ||
        (p.company_name || '').toLowerCase().includes(q)
    );
  }, [report, search]);

  const snap = report?.snapshot || {};
  const ds = report?.data_summary || {};
  const prop = report?.portfolio_proposal || {};
  const mon = report?.monitoring_summary || {};
  const orders = report?.executed_orders || [];
  const diff = report?.diff || {};
  const cfg = report?.strategy_config || {
    trend_momentum_weight: 0.3,
    mean_reversion_weight: 0.36,
    risk_quality_weight: 0.22,
    liquidity_regime_weight: 0.12,
  };
  const allocs = prop.allocations || [];
  const deployedPct = 1 - Number(prop.cash_weight || 0);

  // Donut chart slices
  const donutSlices = useMemo(() => {
    const items = [
      ...allocs.map((a, i) => ({
        label: a.ticker,
        pct: Number((a.target_weight * 100).toFixed(2)),
        color: PALETTE[i % PALETTE.length],
      })),
      {
        label: 'CASH',
        pct: Number(((prop.cash_weight || 0) * 100).toFixed(2)),
        color: '#334155',
      },
    ];
    let cumulative = 0;
    return items.map((it) => {
      const start = cumulative;
      cumulative += it.pct;
      return { ...it, start };
    });
  }, [allocs, prop.cash_weight]);

  return (
    <div className="nq-root">
      <div className="nq-container">
        <header className="nq-header">
          <div>
            <h1 className="nq-title">NASDAQ-100 AI RESEARCH PIPELINE</h1>
            <div className="nq-meta">
              {loading
                ? 'Loading live ML pipeline output from GitHub...'
                : error
                ? 'Feed unavailable'
                : `As of ${snap.as_of_date} • Universe: ${snap.count} Nasdaq-100 constituents • Live feed: roccopoc/v2`}
            </div>
          </div>

          <div className="nq-controls">
            <button
              type="button"
              className="nq-back-btn"
              onClick={() => {
                sound.click();
                onBackToDesktop();
              }}
            >
              ← DESKTOP
            </button>
            <select
              className="nq-input"
              aria-label="Select report date"
              value={selectedDate}
              onChange={(e) => handleDateChange(e.target.value)}
            >
              <option value="latest">Latest ({snap.as_of_date || '—'})</option>
              {dates.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <span
              className={`nq-badge ${
                report ? (prop.all_checks_passed ? 'pass' : 'fail') : 'info'
              }`}
            >
              {report
                ? prop.all_checks_passed
                  ? 'All Risk Checks: PASS'
                  : 'Risk Checks: FAIL'
                : 'Checks: —'}
            </span>
          </div>
        </header>

        {error && (
          <div className="nq-error-box">
            Could not load live pipeline JSON from{' '}
            <span className="nq-mono">{DATA_BASE}/latest.json</span> ({error}).
          </div>
        )}

        {report && !loading && (
          <>
            {/* 6-Stage Pipeline Stepper */}
            <div className="nq-pipeline">
              {[
                [
                  'Stage 1',
                  'Universe Discovery',
                  `${snap.count} constituents (${diff.added?.length || 0} added, ${diff.removed?.length || 0} removed)`,
                ],
                [
                  'Stage 2',
                  'Market Data',
                  `${ds.successful}/${ds.total} feeds OK (${ds.failed} failed)`,
                ],
                [
                  'Stage 3',
                  'Ensemble Scoring',
                  `${prop.eligible_count} eligible stocks ranked`,
                ],
                [
                  'Stage 4',
                  'Optimization',
                  `${allocs.length} positions • ${fmtPct(deployedPct, 1)} deployed`,
                ],
                [
                  'Stage 5',
                  'Risk Validation',
                  prop.all_checks_passed
                    ? `${(prop.risk_checks || []).length} checks passed`
                    : 'Blocked by risk guard',
                ],
                [
                  'Stage 6',
                  'Execution',
                  orders.length
                    ? `${orders.length} order(s) sent`
                    : prop.is_executed
                    ? 'Rebalanced'
                    : 'Dry-run / no delta',
                ],
              ].map(([num, title, detail]) => (
                <div key={num} className="nq-stage">
                  <div className="nq-stage-num">{num}</div>
                  <div className="nq-stage-title">{title}</div>
                  <div className="nq-stage-detail">{detail}</div>
                </div>
              ))}
            </div>

            {/* KPI Grid */}
            <div className="nq-grid-kpi">
              {[
                ['Total Capital', fmtUsd(prop.total_capital), `${fmtPct(deployedPct, 1)} deployed`, ''],
                ['Cash Reserve', fmtUsd(prop.cash_dollars), `${fmtPct(prop.cash_weight, 1)} of equity`, ''],
                [
                  'Expected 20d Return',
                  fmtSignedPct(prop.expected_portfolio_return_20d),
                  'Portfolio forecast',
                  (prop.expected_portfolio_return_20d || 0) >= 0 ? 'nq-pos' : 'nq-neg',
                ],
                ['Expected Volatility', fmtPct(prop.expected_portfolio_volatility, 1), 'Annualized ex-ante', ''],
                ['Positions Proposed', `${allocs.length}`, `Out of ${prop.eligible_count} eligible`, ''],
                [
                  'Executed Orders',
                  `${orders.length}`,
                  `Monitoring: ${mon.HOLD || 0} hold / ${mon.BUY || 0} buy`,
                  '',
                ],
              ].map(([label, val, sub, cls]) => (
                <div key={label} className="nq-card">
                  <div className="nq-label">{label}</div>
                  <div className={`nq-val nq-mono ${cls}`}>{val}</div>
                  <div className="nq-sub">{sub}</div>
                </div>
              ))}
            </div>

            <h2 className="nq-h2">Ensemble Factors &amp; Portfolio Allocation</h2>
            <div className="nq-grid-2">
              <div className="nq-card">
                <div className="nq-label" style={{ marginBottom: '12px' }}>
                  Sub-Model Factor Weights
                </div>
                {[
                  ['Trend & Momentum', cfg.trend_momentum_weight, '#38bdf8'],
                  ['Mean Reversion', cfg.mean_reversion_weight, '#a78bfa'],
                  ['Risk & Quality', cfg.risk_quality_weight, '#22c55e'],
                  ['Liquidity & Regime', cfg.liquidity_regime_weight, '#f59e0b'],
                ].map(([label, w, color]) => (
                  <div key={String(label)} className="nq-bar-row">
                    <span>{label}</span>
                    <div className="nq-bar-track">
                      <div
                        className="nq-bar-fill"
                        style={{
                          width: `${Math.min(100, (Number(w) || 0) * 100)}%`,
                          background: String(color),
                        }}
                      />
                    </div>
                    <span className="nq-mono" style={{ textAlign: 'right' }}>
                      {fmtPct(Number(w), 0)}
                    </span>
                  </div>
                ))}

                {cfg.min_cash_reserve_pct !== undefined && (
                  <div className="nq-meta" style={{ marginTop: '12px' }}>
                    Max pos: {cfg.max_positions === null ? 'Unlimited' : cfg.max_positions} • Min cash:{' '}
                    {fmtPct(cfg.min_cash_reserve_pct, 0)} • Max stock: {fmtPct(cfg.max_position_weight, 0)} •
                    Max sector: {fmtPct(cfg.max_sector_weight, 0)} • Min score: {cfg.min_suitability_score}
                  </div>
                )}

                <div style={{ marginTop: '18px' }}>
                  <div className="nq-label" style={{ marginBottom: '8px' }}>
                    Automated Risk Checks
                  </div>
                  {(prop.risk_checks || []).map((c, idx) => (
                    <div key={idx} className="nq-risk-row">
                      <span>{c.name}</span>
                      <span className="nq-mono">
                        {c.actual_value} <span className="nq-meta">(limit {c.limit_value})</span>
                        <span
                          className={`nq-badge ${c.passed ? 'pass' : 'fail'}`}
                          style={{ marginLeft: '6px' }}
                        >
                          {c.passed ? 'PASS' : 'FAIL'}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="nq-card">
                <div className="nq-label" style={{ marginBottom: '10px' }}>
                  Target Capital Allocation
                </div>
                <div className="nq-donut-wrap">
                  <svg width="190" height="190" viewBox="0 0 42 42">
                    <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#1e293b" strokeWidth="6" />
                    {donutSlices.map((s) => (
                      <circle
                        key={s.label}
                        cx="21"
                        cy="21"
                        r="15.915"
                        fill="transparent"
                        stroke={s.color}
                        strokeWidth="6"
                        strokeDasharray={`${s.pct} ${100 - s.pct}`}
                        strokeDashoffset={25 - s.start}
                      />
                    ))}
                  </svg>
                  <div className="nq-donut-legend">
                    {donutSlices.map((s) => (
                      <div key={s.label} className="nq-legend-item">
                        <span className="nq-legend-dot" style={{ background: s.color }} />
                        <span className="nq-mono">
                          {s.label}: {s.pct}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <h2 className="nq-h2">Monitoring Decisions &amp; Executed Orders</h2>
            <div className="nq-grid-2">
              <div className="nq-card">
                <div className="nq-label" style={{ marginBottom: '10px' }}>
                  Universe Monitoring Summary
                </div>
                <div className="nq-chips">
                  {Object.entries(mon).map(([k, v]) => (
                    <div key={k} className="nq-chip">
                      <span className="nq-meta">{k}</span>{' '}
                      <strong className="nq-mono" style={{ marginLeft: '4px' }}>
                        {v}
                      </strong>
                    </div>
                  ))}
                </div>
                <div className="nq-meta" style={{ marginTop: '12px' }}>
                  Index diff vs {diff.previous_date || 'initial'}: +{(diff.added || []).length} added, -
                  {(diff.removed || []).length} removed, {(diff.ticker_changes || []).length} ticker changes
                </div>
              </div>

              <div className="nq-card">
                <div className="nq-label" style={{ marginBottom: '10px' }}>
                  Executed Orders (Alpaca Paper)
                </div>
                {orders.length > 0 ? (
                  <div className="nq-table-wrap">
                    <table className="nq-table">
                      <thead>
                        <tr>
                          <th>Side</th>
                          <th>Ticker</th>
                          <th>Qty</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((o, i) => (
                          <tr key={i}>
                            <td className={o.side === 'buy' ? 'nq-pos' : 'nq-neg'}>
                              <strong>{String(o.side || '').toUpperCase()}</strong>
                            </td>
                            <td className="nq-mono">{o.ticker}</td>
                            <td className="nq-mono">{o.qty}</td>
                            <td className="nq-mono">{o.status || o.error || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="nq-meta">
                    No orders submitted on this run (either no delta above $25, market closed, or dry-run mode).
                  </div>
                )}
              </div>
            </div>

            <h2 className="nq-h2">Proposed Portfolio Positions</h2>
            <div className="nq-card nq-table-wrap">
              <table className="nq-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Ticker</th>
                    <th>Weight</th>
                    <th>Target $</th>
                    <th>Price</th>
                    <th>E[20d]</th>
                    <th>RAR</th>
                    <th>Score</th>
                    <th>Rationale</th>
                  </tr>
                </thead>
                <tbody>
                  {allocs.map((a) => (
                    <tr key={a.ticker}>
                      <td className="nq-mono">{a.rank ?? '—'}</td>
                      <td>
                        <strong>{a.ticker}</strong>
                        <div className="nq-meta">{a.company_name || ''}</div>
                      </td>
                      <td className="nq-mono">{fmtPct(a.target_weight)}</td>
                      <td className="nq-mono">{fmtUsd(a.target_dollars)}</td>
                      <td className="nq-mono">{fmtUsd(a.last_price)}</td>
                      <td className={`nq-mono ${a.expected_return_20d >= 0 ? 'nq-pos' : 'nq-neg'}`}>
                        {fmtSignedPct(a.expected_return_20d)}
                      </td>
                      <td className="nq-mono">{Number(a.risk_adjusted_return || 0).toFixed(2)}</td>
                      <td className="nq-mono">{Number(a.suitability_score || 0).toFixed(1)}</td>
                      <td className="nq-meta">{a.rationale || ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px',
                marginTop: '28px',
                marginBottom: '12px',
              }}
            >
              <h2 className="nq-h2" style={{ margin: 0 }}>
                Full Nasdaq-100 ML Ranking
              </h2>
              <input
                type="search"
                className="nq-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter ticker or company..."
              />
            </div>
            <div className="nq-card nq-table-wrap">
              <table className="nq-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Ticker</th>
                    <th>Score</th>
                    <th>E[20d]</th>
                    <th>P(&gt;0)</th>
                    <th>Vol</th>
                    <th>CVaR 95%</th>
                    <th>Uncert.</th>
                    <th>Sub-Model Signals (T / MR / Q / L)</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRanking.map((p) => {
                    const s = p.sub_model_signals || {};
                    const sigStr = [
                      s.trend_momentum,
                      s.mean_reversion,
                      s.risk_quality,
                      s.liquidity_regime,
                    ]
                      .map((v) =>
                        v === undefined
                          ? '—'
                          : v >= 0
                          ? `+${(v * 100).toFixed(1)}%`
                          : `${(v * 100).toFixed(1)}%`
                      )
                      .join(' / ');
                    return (
                      <tr key={p.ticker}>
                        <td className="nq-mono">{p.rank ?? '—'}</td>
                        <td>
                          <strong>{p.ticker}</strong>
                          {!p.eligible && (
                            <span className="nq-badge fail" style={{ marginLeft: '6px' }}>
                              {p.exclusion_reason || 'excluded'}
                            </span>
                          )}
                          <div className="nq-meta">{p.company_name || ''}</div>
                        </td>
                        <td className="nq-mono">{Number(p.suitability_score || 0).toFixed(1)}</td>
                        <td className={`nq-mono ${p.expected_return_20d >= 0 ? 'nq-pos' : 'nq-neg'}`}>
                          {fmtSignedPct(p.expected_return_20d)}
                        </td>
                        <td className="nq-mono">{fmtPct(p.prob_positive_20d, 0)}</td>
                        <td className="nq-mono">{fmtPct(p.expected_volatility, 1)}</td>
                        <td className="nq-mono">{fmtPct(p.downside_risk_cvar_95, 1)}</td>
                        <td className="nq-mono">{fmtPct(p.prediction_uncertainty, 2)}</td>
                        <td className="nq-mono" style={{ whiteSpace: 'nowrap' }}>
                          {sigStr}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
