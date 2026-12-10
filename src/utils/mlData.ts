export const DATA_BASE =
  'https://raw.githubusercontent.com/roccopoc/nesisuksinegyvensi/main/data';

export interface MLSummary {
  fund_name: string;
  last_updated_utc: string;
  latest_market_date: string;
  inception_date: string;
  initial_capital: number;
  current_nav: number;
  sp500_nav: number;
  regime: {
    regime: string;
    vix_level: number;
    bench_vol_21d: number;
    bench_dist_sma200: number;
    credit_spread_21d: number;
    yield_curve_10y_3m: number;
  };
  model: {
    name: string;
    train_samples: number;
  };
  metrics: {
    total_fund_return: number;
    sp500_total_return: number;
    excess_return: number;
    annualized_alpha: number;
    beta: number;
    information_ratio: number;
    sharpe_ratio: number;
    sortino_ratio: number;
    max_drawdown: number;
    cagr_fund: number;
  };
}

export interface MLDriver {
  feature: string;
  contribution: number;
  value: number;
}

export interface MLHolding {
  ticker: string;
  name: string;
  weight: number;
  dollar_value: number;
  expected_excess_return_21d: number;
  confidence_interval_80pct: [number, number];
  uncertainty: number;
  risk_contribution: number;
  top_drivers?: MLDriver[];
}

export interface MLDecision {
  date: string;
  nav_after_cost: number;
  tx_cost: number;
  rationale: {
    model_used: string;
    train_samples: number;
    allocation_summary: {
      equity_weight: number;
      defensive_and_cash_weight: number;
      expected_annual_excess_return: number;
      expected_annual_volatility: number;
      ex_ante_beta: number;
      turnover: number;
    };
  };
}

export interface MLDashboardData {
  summary: MLSummary;
  holdings: MLHolding[];
  decisions: MLDecision[];
}

export async function fetchMLDashboardData(): Promise<MLDashboardData> {
  const [summaryRes, holdingsRes, decisionsRes] = await Promise.all([
    fetch(`${DATA_BASE}/summary.json`, { cache: 'no-store' }),
    fetch(`${DATA_BASE}/holdings.json`, { cache: 'no-store' }),
    fetch(`${DATA_BASE}/decisions.json`, { cache: 'no-store' }),
  ]);

  if (!summaryRes.ok || !holdingsRes.ok || !decisionsRes.ok) {
    throw new Error('Failed to load ML fund data from GitHub');
  }

  const [summary, holdings, decisions] = await Promise.all([
    summaryRes.json() as Promise<MLSummary>,
    holdingsRes.json() as Promise<MLHolding[]>,
    decisionsRes.json() as Promise<MLDecision[]>,
  ]);

  return { summary, holdings, decisions };
}
