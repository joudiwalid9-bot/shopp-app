import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
  PieChart,
  Pie,
  Legend,
} from 'recharts';

import { dashboardApi } from '../../api';
import { money } from '../../lib/format';
import { Loading, Empty } from '../../components/State';
import { AdminNav } from '../../components/AdminNav';
import { useTheme } from '../../context/ThemeContext';

// Brass + green family — reads well on both light and dark surfaces.
const PALETTE = ['#2f5d4a', '#a2701c', '#6a8c76', '#c3a24a', '#3f7a60', '#9c7b3f'];

function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || undefined;
}

export default function Dashboard() {
  const { theme } = useTheme();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    dashboardApi.get().then(setData).catch(() => setError(true));
  }, []);

  if (error)
    return (
      <div className="wrap page">
        <Empty title="Couldn't load the dashboard">
          <p>Try again in a moment.</p>
        </Empty>
      </div>
    );
  if (!data) return <Loading />;

  const top = data.topSellingProducts || [];
  // Read theme-aware colors (recomputed because `theme` changes re-render this).
  const ink = cssVar('--ink');
  const muted = cssVar('--muted');
  const line = cssVar('--line');
  const surface = cssVar('--surface');

  return (
    <div className="wrap page">
      <div className="section-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h2>Dashboard</h2>
        </div>
        <AdminNav current="/admin" />
      </div>

      <div className="stat-grid" style={{ marginBottom: 18 }}>
        <div className="stat feature">
          <span className="label">Total sales</span>
          <span className="value">{money(data.totalSales)}</span>
        </div>
        <div className="stat">
          <span className="label">Orders (all)</span>
          <span className="value">{data.totalOrders}</span>
        </div>
        <div className="stat">
          <span className="label">Counted in sales</span>
          <span className="value">{data.paidOrders}</span>
        </div>
        <div className="stat">
          <span className="label">Top sellers</span>
          <span className="value">{top.length}</span>
        </div>
      </div>

      {top.length === 0 ? (
        <div className="panel">
          <Empty title="No sales yet">
            <p>Charts appear once orders start coming in.</p>
          </Empty>
        </div>
      ) : (
        <div className="charts">
          <div className="chart-card">
            <h3>Units sold</h3>
            <p className="muted" style={{ fontSize: '0.85rem' }}>
              Top products by quantity (Recharts)
            </p>
            <div className="chart-box" key={`bar-${theme}`}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={top} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={line} vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: muted, fontSize: 12 }}
                    tickLine={false}
                    axisLine={{ stroke: line }}
                    interval={0}
                    angle={top.length > 4 ? -15 : 0}
                    textAnchor={top.length > 4 ? 'end' : 'middle'}
                    height={top.length > 4 ? 54 : 30}
                  />
                  <YAxis
                    tick={{ fill: muted, fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{
                      background: surface,
                      border: `1px solid ${line}`,
                      borderRadius: 10,
                      color: ink,
                    }}
                  />
                  <Bar dataKey="unitsSold" radius={[6, 6, 0, 0]} maxBarSize={56}>
                    {top.map((_, i) => (
                      <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-card">
            <h3>Revenue share</h3>
            <p className="muted" style={{ fontSize: '0.85rem' }}>
              By top product
            </p>
            <div className="chart-box" key={`pie-${theme}`}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={top}
                    dataKey="revenue"
                    nameKey="name"
                    innerRadius="58%"
                    outerRadius="82%"
                    paddingAngle={2}
                    stroke={surface}
                    strokeWidth={2}
                  >
                    {top.map((_, i) => (
                      <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [money(value), name]}
                    contentStyle={{
                      background: surface,
                      border: `1px solid ${line}`,
                      borderRadius: 10,
                      color: ink,
                    }}
                  />
                  <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ color: muted, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
