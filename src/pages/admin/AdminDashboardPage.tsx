import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  ShoppingCart,
  CalendarCheck,
  Users,
  DollarSign,
  TrendingUp,
  Wallet,
  AlertTriangle,
  ArrowRight,
  Loader2,
  Building2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { reportsAPI, branchesAPI } from '../../services/api';
import {
  Branch,
  OverviewKPIs,
  SalesSeriesPoint,
  ProductAnalyticsMetric,
  CategorySalesBreakdown,
} from '../../types';
import { formatCurrency } from '../../utils/formatters';

type ChartPeriod = 'daily' | 'weekly' | 'monthly';

const CHART_COLORS = ['#111111', '#C5A46D', '#4B5563', '#9CA3AF', '#D97706', '#059669'];

export const AdminDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState<string>('');
  const [chartPeriod, setChartPeriod] = useState<ChartPeriod>('daily');
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(false);

  const [overview, setOverview] = useState<OverviewKPIs | null>(null);
  const [salesSeries, setSalesSeries] = useState<SalesSeriesPoint[]>([]);
  const [topProducts, setTopProducts] = useState<ProductAnalyticsMetric[]>([]);
  const [categoryBreakdown, setCategoryBreakdown] = useState<CategorySalesBreakdown[]>([]);

  const isBranchAdmin = user?.role === 'branch_admin';

  // Fetch branches list for super_admin filter
  useEffect(() => {
    branchesAPI.getAll(true).then((list) => {
      setBranches(list);
      if (isBranchAdmin && user?.branchId) {
        setSelectedBranchId(user.branchId);
      }
    });
  }, [isBranchAdmin, user?.branchId]);

  // Fetch Overview + Product Analytics when branch changes
  useEffect(() => {
    let isMounted = true;
    const branchParam = isBranchAdmin ? user?.branchId || undefined : selectedBranchId || undefined;

    const loadDashboard = async () => {
      setLoading(true);
      try {
        const [ovRes, prodRes] = await Promise.all([
          reportsAPI.getOverview(branchParam),
          reportsAPI.getProducts(branchParam),
        ]);

        if (!isMounted) return;
        setOverview(ovRes.overview);
        setTopProducts((prodRes.topProducts || []).slice(0, 6));
        setCategoryBreakdown(prodRes.categoryBreakdown || []);
      } catch (err) {
        console.error('[AdminDashboard] Error loading metrics:', err);
        showToast({
          type: 'error',
          title: 'Dashboard Error',
          message: 'Failed to load dashboard KPIs from API.',
        });
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      isMounted = false;
    };
  }, [selectedBranchId, isBranchAdmin, user?.branchId, showToast]);

  // Fetch Sales Trend Series when period or branch changes
  useEffect(() => {
    let isMounted = true;
    const branchParam = isBranchAdmin ? user?.branchId || undefined : selectedBranchId || undefined;

    const loadSeries = async () => {
      setChartLoading(true);
      try {
        if (chartPeriod === 'daily') {
          const res = await reportsAPI.getDaily(30, branchParam);
          if (isMounted) setSalesSeries(res.data || []);
        } else if (chartPeriod === 'weekly') {
          const res = await reportsAPI.getWeekly(12, branchParam);
          if (isMounted) setSalesSeries(res.data || []);
        } else {
          const res = await reportsAPI.getMonthly(branchParam);
          if (isMounted) setSalesSeries(res.data || []);
        }
      } catch (err) {
        console.warn('[AdminDashboard] Error loading chart data:', err);
      } finally {
        if (isMounted) setChartLoading(false);
      }
    };

    loadSeries();
    return () => {
      isMounted = false;
    };
  }, [chartPeriod, selectedBranchId, isBranchAdmin, user?.branchId]);

  const kpiCards = [
    {
      label: 'Total Products',
      value: overview ? String(overview.totalProducts) : '—',
      sub: 'Active catalog items',
      icon: Package,
      accent: 'text-[#111111]',
    },
    {
      label: 'Total Orders',
      value: overview ? String(overview.totalOrders) : '—',
      sub: 'All recorded orders',
      icon: ShoppingCart,
      accent: 'text-[#111111]',
    },
    {
      label: "Today's Orders",
      value: overview ? String(overview.todayOrders) : '—',
      sub: 'Orders placed today',
      icon: CalendarCheck,
      accent: 'text-[#C5A46D]',
    },
    {
      label: 'Total Customers',
      value: overview ? String(overview.totalCustomers) : '—',
      sub: 'Registered clientele',
      icon: Users,
      accent: 'text-[#111111]',
    },
    {
      label: "Today's Sales",
      value: overview ? formatCurrency(overview.todaySales) : '—',
      sub: 'Non-cancelled today',
      icon: DollarSign,
      accent: 'text-emerald-700',
    },
    {
      label: 'Monthly Sales',
      value: overview ? formatCurrency(overview.monthlySales) : '—',
      sub: 'Current calendar month',
      icon: TrendingUp,
      accent: 'text-emerald-700',
    },
    {
      label: 'Total Revenue',
      value: overview ? formatCurrency(overview.totalRevenue) : '—',
      sub: 'Cumulative lifetime',
      icon: Wallet,
      accent: 'text-[#C5A46D]',
    },
    {
      label: 'Low Stock Items',
      value: overview ? String(overview.lowStockCount) : '—',
      sub: 'Variants with ≤ 5 available',
      icon: AlertTriangle,
      accent: overview && overview.lowStockCount > 0 ? 'text-red-600' : 'text-emerald-700',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header & Branch Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
            Executive Telemetry
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111]">
            Retail Overview Dashboard
          </h1>
        </div>

        {!isBranchAdmin && (
          <div className="flex items-center gap-2 bg-white border border-[#E5E5E5] px-3 py-2 shadow-2xs">
            <Building2 className="w-4 h-4 text-[#C5A46D]" />
            <select
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="text-xs font-semibold text-[#111111] bg-transparent outline-hidden"
            >
              <option value="">All Branches (Consolidated)</option>
              {branches.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* 8 KPI Cards */}
      {loading && !overview ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-28 bg-white border border-[#E5E5E5] animate-pulse p-5" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="bg-white border border-[#E5E5E5] p-5 shadow-2xs hover:border-[#C5A46D] transition-colors flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#767676]">
                    {card.label}
                  </span>
                  <div className="w-8 h-8 bg-[#F8F8F8] border border-[#E5E5E5] flex items-center justify-center">
                    <Icon className={`w-4 h-4 ${card.accent}`} />
                  </div>
                </div>
                <div>
                  <p className={`font-serif text-2xl font-bold ${card.accent}`}>{card.value}</p>
                  <p className="text-[11px] text-[#767676] mt-0.5">{card.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sales Trend Chart (AreaChart with Daily / Weekly / Monthly Toggle) */}
      <div className="bg-white border border-[#E5E5E5] p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-lg font-bold text-[#111111]">Revenue Performance</h2>
            <p className="text-xs text-[#767676]">Non-cancelled retail revenue over selected period</p>
          </div>

          <div className="inline-flex border border-[#E5E5E5] bg-[#F8F8F8] p-0.5 self-start">
            {(['daily', 'weekly', 'monthly'] as ChartPeriod[]).map((p) => (
              <button
                key={p}
                onClick={() => setChartPeriod(p)}
                className={`px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                  chartPeriod === p
                    ? 'bg-[#111111] text-[#C5A46D]'
                    : 'text-[#767676] hover:text-[#111111]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 w-full">
          {chartLoading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-[#C5A46D]" />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesSeries} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="goldRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C5A46D" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#C5A46D" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECECEC" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#767676' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#767676' }}
                  tickFormatter={(val: number) => `$${val}`}
                />
                <Tooltip
                  formatter={(value: unknown) => [formatCurrency(Number(value)), 'Revenue']}
                  contentStyle={{
                    backgroundColor: '#111111',
                    border: '1px solid #C5A46D',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#111111"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#goldRevenueGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Top Selling Products (BarChart) & Sales by Category (PieChart) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E5E5E5] p-6 shadow-2xs">
          <div className="mb-4">
            <h2 className="font-serif text-lg font-bold text-[#111111]">Top Selling Pieces</h2>
            <p className="text-xs text-[#767676]">Units sold & gross performance across collections</p>
          </div>

          <div className="h-72 w-full">
            {topProducts.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#767676]">
                No product sales recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topProducts.map((p) => ({
                    ...p,
                    shortName: p.name.length > 18 ? `${p.name.slice(0, 18)}…` : p.name,
                  }))}
                  margin={{ top: 10, right: 16, left: 0, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#ECECEC" />
                  <XAxis dataKey="shortName" tick={{ fontSize: 10, fill: '#767676' }} interval={0} />
                  <YAxis tick={{ fontSize: 11, fill: '#767676' }} allowDecimals={false} />
                  <Tooltip
                    formatter={(value: unknown, name: unknown) => [
                      name === 'revenue' ? formatCurrency(Number(value)) : String(value),
                      name === 'revenue' ? 'Revenue' : 'Units Sold',
                    ]}
                    contentStyle={{
                      backgroundColor: '#111111',
                      border: '1px solid #C5A46D',
                      color: '#FFFFFF',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="unitsSold" name="unitsSold" fill="#111111" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E5E5E5] p-6 shadow-2xs">
          <div className="mb-4">
            <h2 className="font-serif text-lg font-bold text-[#111111]">Sales by Category</h2>
            <p className="text-xs text-[#767676]">Revenue contribution per department</p>
          </div>

          <div className="h-72 w-full">
            {categoryBreakdown.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#767676]">
                No category breakdown data available.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryBreakdown.filter((c) => c.revenue > 0)}
                    dataKey="revenue"
                    nameKey="categoryName"
                    cx="50%"
                    cy="50%"
                    outerRadius={88}
                    innerRadius={45}
                    paddingAngle={2}
                    label={({ name }: { name?: string }) => name || ''}
                  >
                    {categoryBreakdown
                      .filter((c) => c.revenue > 0)
                      .map((_, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: unknown) => [formatCurrency(Number(value)), 'Revenue']}
                    contentStyle={{
                      backgroundColor: '#111111',
                      border: '1px solid #C5A46D',
                      color: '#FFFFFF',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Low Stock Alert Panel (TZ 10.3: stock - reservedStock <= 5) */}
      <div className="bg-white border border-[#E5E5E5] shadow-2xs">
        <div className="p-5 border-b border-[#E5E5E5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <div>
              <h2 className="font-serif text-lg font-bold text-[#111111]">
                Low Stock Alert Panel ({overview?.lowStockCount || 0})
              </h2>
              <p className="text-xs text-[#767676]">
                Variants at or below 5 available units (stock minus reserved)
              </p>
            </div>
          </div>

          <Link
            to="/admin/inventory?lowStock=true"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#111111] hover:text-[#C5A46D] transition-colors"
          >
            <span>Open Inventory Replenishment</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8F8F8] border-b border-[#E5E5E5] text-[10px] uppercase tracking-wider text-[#767676]">
                <th className="py-3 px-4 font-bold">Product</th>
                <th className="py-3 px-4 font-bold">Branch</th>
                <th className="py-3 px-4 font-bold">Variant</th>
                <th className="py-3 px-4 font-bold text-right">Stock</th>
                <th className="py-3 px-4 font-bold text-right">Reserved</th>
                <th className="py-3 px-4 font-bold text-right">Available</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0]">
              {!overview || overview.lowStockItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#767676]">
                    All variants currently have healthy inventory levels (&gt; 5 available).
                  </td>
                </tr>
              ) : (
                overview.lowStockItems.slice(0, 12).map((item) => (
                  <tr key={item._id} className="hover:bg-[#FAFAFA]">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {item.productId?.images?.[0] && (
                          <img
                            src={item.productId.images[0]}
                            alt={item.productId.name}
                            className="w-9 h-11 object-cover border border-[#E5E5E5] shrink-0"
                          />
                        )}
                        <div>
                          <p className="font-semibold text-[#111111]">
                            {item.productId?.name || 'Product'}
                          </p>
                          <p className="text-[10px] text-[#767676] font-mono">
                            {item.productId?.sku}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#333333]">{item.branchId?.name || 'Branch'}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 bg-[#F8F8F8] border border-[#E5E5E5] font-medium">
                        {item.color} / {item.size}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono">{item.stock}</td>
                    <td className="py-3 px-4 text-right font-mono text-amber-700">{item.reservedStock}</td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={`inline-block px-2 py-0.5 font-bold font-mono ${
                          item.availableStock <= 0
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.availableStock}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
