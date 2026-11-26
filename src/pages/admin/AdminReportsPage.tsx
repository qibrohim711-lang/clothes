import React, { useState, useEffect } from 'react';
import { Download, Loader2, BarChart3, TrendingUp, TrendingDown } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { reportsAPI } from '../../services/api';
import {
  SalesSeriesPoint,
  BranchComparisonRow,
  ProductAnalyticsResponse,
} from '../../types';
import { formatCurrency } from '../../utils/formatters';

type PeriodTab = 'daily' | 'weekly' | 'monthly';

export const AdminReportsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [period, setPeriod] = useState<PeriodTab>('daily');
  const [series, setSeries] = useState<SalesSeriesPoint[]>([]);
  const [branchRows, setBranchRows] = useState<BranchComparisonRow[]>([]);
  const [analytics, setAnalytics] = useState<ProductAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const branchParam = user?.role === 'branch_admin' && user.branchId ? user.branchId : undefined;

  useEffect(() => {
    let isMounted = true;
    const loadReports = async () => {
      setLoading(true);
      try {
        const [seriesRes, branchRes, prodRes] = await Promise.all([
          period === 'daily'
            ? reportsAPI.getDaily(30, branchParam)
            : period === 'weekly'
            ? reportsAPI.getWeekly(12, branchParam)
            : reportsAPI.getMonthly(branchParam),
          reportsAPI.getBranches(),
          reportsAPI.getProducts(branchParam),
        ]);

        if (!isMounted) return;
        setSeries(seriesRes.data || []);
        setBranchRows(branchRes.branches || []);
        setAnalytics(prodRes);
      } catch {
        showToast({ type: 'error', title: 'Report Error', message: 'Failed to load financial analytics.' });
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadReports();
    return () => {
      isMounted = false;
    };
  }, [period, branchParam, showToast]);

  const escapeCsvCell = (val: string | number): string => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  // TZ 3.9 Export to CSV button generating real downloadable .csv file
  const handleExportCsv = () => {
    const headers = ['Period', 'Orders Count', 'Revenue (USD)', 'Discounts Given (USD)'];
    const rows = series.map((pt) => [
      pt.date || pt.week || pt.month || pt.label,
      pt.orders,
      pt.revenue.toFixed(2),
      pt.discounts.toFixed(2),
    ]);

    const csvLines: string[] = [
      headers.map(escapeCsvCell).join(','),
      ...rows.map((r) => r.map(escapeCsvCell).join(',')),
    ];

    if (branchRows.length > 0) {
      csvLines.push('');
      csvLines.push('Branch Comparison,Orders,Delivered,Revenue (USD),Avg Order Value (USD),Available Stock');
      branchRows.forEach((b) => {
        csvLines.push(
          [
            b.branchName,
            b.ordersCount,
            b.deliveredCount,
            b.revenue.toFixed(2),
            b.avgOrderValue.toFixed(2),
            b.availableStock,
          ]
            .map(escapeCsvCell)
            .join(',')
        );
      });
    }

    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `stylestore-${period}-sales-report-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast({
      type: 'success',
      title: 'CSV Exported',
      message: `Downloaded ${period} sales and branch comparison report.`,
    });
  };

  const revSum = analytics?.revenueSummary || {
    grossSubtotal: 0,
    totalDiscounts: 0,
    deliveryRevenue: 0,
    netRevenue: 0,
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
            Business Intelligence
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111]">
            Reports & Financial Analytics
          </h1>
        </div>

        <button
          onClick={handleExportCsv}
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111111] hover:bg-black text-white text-xs font-semibold uppercase tracking-wider self-start disabled:opacity-50"
        >
          <Download className="w-4 h-4 text-[#C5A46D]" />
          <span>Export to CSV</span>
        </button>
      </div>

      {/* Period Tabs */}
      <div className="inline-flex border border-[#E5E5E5] bg-white p-1">
        {(['daily', 'weekly', 'monthly'] as PeriodTab[]).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`px-5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
              period === p ? 'bg-[#111111] text-[#C5A46D]' : 'text-[#767676] hover:text-[#111111]'
            }`}
          >
            {p} Breakdown
          </button>
        ))}
      </div>

      {/* Revenue vs Discounts Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E5E5] p-5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#767676]">Gross Merchandise</span>
          <p className="font-serif text-2xl font-bold text-[#111111] mt-1">{formatCurrency(revSum.grossSubtotal)}</p>
        </div>
        <div className="bg-white border border-[#E5E5E5] p-5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#767676]">Discounts Granted</span>
          <p className="font-serif text-2xl font-bold text-rose-600 mt-1">-{formatCurrency(revSum.totalDiscounts)}</p>
        </div>
        <div className="bg-white border border-[#E5E5E5] p-5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#767676]">Delivery Fees</span>
          <p className="font-serif text-2xl font-bold text-[#111111] mt-1">{formatCurrency(revSum.deliveryRevenue)}</p>
        </div>
        <div className="bg-white border border-[#E5E5E5] p-5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#C5A46D]">Net Total Revenue</span>
          <p className="font-serif text-2xl font-bold text-emerald-700 mt-1">{formatCurrency(revSum.netRevenue)}</p>
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center bg-white border border-[#E5E5E5]">
          <Loader2 className="w-8 h-8 animate-spin text-[#C5A46D]" />
        </div>
      ) : (
        <>
          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Period Sales Chart */}
            <div className="lg:col-span-7 bg-white border border-[#E5E5E5] p-6">
              <h2 className="font-serif text-lg font-bold text-[#111111] mb-1 capitalize">
                {period} Sales & Discounts
              </h2>
              <p className="text-xs text-[#767676] mb-5">Revenue vs Promotional Discounts</p>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={series}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ECECEC" />
                    <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#767676' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#767676' }} tickFormatter={(v: number) => `$${v}`} />
                    <Tooltip
                      formatter={(val: unknown) => formatCurrency(Number(val))}
                      contentStyle={{ backgroundColor: '#111111', border: '1px solid #C5A46D', color: '#FFFFFF', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="revenue" name="Revenue ($)" fill="#111111" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="discounts" name="Discounts ($)" fill="#C5A46D" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Branch Comparison Chart */}
            <div className="lg:col-span-5 bg-white border border-[#E5E5E5] p-6">
              <div className="flex items-center gap-2 mb-1">
                <BarChart3 className="w-4 h-4 text-[#C5A46D]" />
                <h2 className="font-serif text-lg font-bold text-[#111111]">Branch Comparison</h2>
              </div>
              <p className="text-xs text-[#767676] mb-5">Sales performance per boutique salon</p>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={branchRows} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ECECEC" />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#767676' }} tickFormatter={(v: number) => `$${v}`} />
                    <YAxis dataKey="shortName" type="category" width={110} tick={{ fontSize: 10, fill: '#111111' }} />
                    <Tooltip
                      formatter={(val: unknown) => [formatCurrency(Number(val)), 'Revenue']}
                      contentStyle={{ backgroundColor: '#111111', border: '1px solid #C5A46D', color: '#FFFFFF', fontSize: '12px' }}
                    />
                    <Bar dataKey="revenue" fill="#C5A46D" radius={[0, 2, 2, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Top & Least Selling Products Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E5E5E5]">
              <div className="p-4 border-b border-[#E5E5E5] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-700" />
                <h3 className="font-serif text-base font-bold text-[#111111]">Top Selling Products</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#F8F8F8] border-b border-[#E5E5E5] text-[10px] uppercase text-[#767676]">
                      <th className="py-2.5 px-4">Piece</th>
                      <th className="py-2.5 px-4 text-right">Units</th>
                      <th className="py-2.5 px-4 text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0F0]">
                    {(analytics?.topProducts || []).map((p) => (
                      <tr key={p.productId}>
                        <td className="py-2.5 px-4 font-semibold text-[#111111]">
                          {p.name}
                          <span className="block text-[10px] text-[#767676] font-normal">{p.categoryName}</span>
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono">{p.unitsSold}</td>
                        <td className="py-2.5 px-4 text-right font-bold">{formatCurrency(p.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white border border-[#E5E5E5]">
              <div className="p-4 border-b border-[#E5E5E5] flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-amber-700" />
                <h3 className="font-serif text-base font-bold text-[#111111]">Least Selling Products</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#F8F8F8] border-b border-[#E5E5E5] text-[10px] uppercase text-[#767676]">
                      <th className="py-2.5 px-4">Piece</th>
                      <th className="py-2.5 px-4 text-right">Units</th>
                      <th className="py-2.5 px-4 text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0F0]">
                    {(analytics?.leastProducts || []).map((p) => (
                      <tr key={p.productId}>
                        <td className="py-2.5 px-4 font-semibold text-[#111111]">
                          {p.name}
                          <span className="block text-[10px] text-[#767676] font-normal">{p.categoryName}</span>
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono">{p.unitsSold}</td>
                        <td className="py-2.5 px-4 text-right font-bold">{formatCurrency(p.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Active Period Table (Source of CSV Export) */}
          <div className="bg-white border border-[#E5E5E5]">
            <div className="p-4 border-b border-[#E5E5E5] flex items-center justify-between">
              <h3 className="font-serif text-base font-bold text-[#111111] capitalize">
                {period} Ledger Breakdown
              </h3>
              <span className="text-[11px] text-[#767676]">{series.length} rows</span>
            </div>
            <div className="overflow-x-auto max-h-80">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-[#F8F8F8] border-b border-[#E5E5E5] text-[10px] uppercase text-[#767676]">
                  <tr>
                    <th className="py-2.5 px-4">Period</th>
                    <th className="py-2.5 px-4 text-right">Orders</th>
                    <th className="py-2.5 px-4 text-right">Revenue</th>
                    <th className="py-2.5 px-4 text-right">Discounts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F0F0]">
                  {series.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-2 px-4 font-medium">{row.date || row.week || row.month || row.label}</td>
                      <td className="py-2 px-4 text-right font-mono">{row.orders}</td>
                      <td className="py-2 px-4 text-right font-bold">{formatCurrency(row.revenue)}</td>
                      <td className="py-2 px-4 text-right text-rose-600">{formatCurrency(row.discounts)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
