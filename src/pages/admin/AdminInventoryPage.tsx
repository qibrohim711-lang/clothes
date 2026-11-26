import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Plus,
  Minus,
  AlertTriangle,
  History,
  Warehouse,
  X,
  Loader2,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { inventoryAPI, branchesAPI, productsAPI } from '../../services/api';
import { InventoryItem, InventoryLogItem, Branch, Product } from '../../types';
import { formatDate } from '../../utils/formatters';

type InvTab = 'stock' | 'logs';

export const AdminInventoryPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState<InvTab>('stock');
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [logs, setLogs] = useState<InventoryLogItem[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [branchFilter, setBranchFilter] = useState<string>(searchParams.get('branchId') || '');
  const [lowStockOnly, setLowStockOnly] = useState<boolean>(searchParams.get('lowStock') === 'true');
  const [searchQuery, setSearchQuery] = useState('');

  // Stock Movement Modal
  const [movementType, setMovementType] = useState<'in' | 'out' | null>(null);
  const [submittingMovement, setSubmittingMovement] = useState(false);
  const [moveForm, setMoveForm] = useState({
    productId: '',
    branchId: '',
    color: '',
    size: '',
    quantity: '5',
    reason: '',
  });

  const isBranchLocked =
    Boolean(user?.branchId) && (user?.role === 'branch_admin' || user?.role === 'warehouse_manager');

  useEffect(() => {
    setLowStockOnly(searchParams.get('lowStock') === 'true');
  }, [searchParams]);

  useEffect(() => {
    Promise.all([branchesAPI.getAll(true), productsAPI.getAll({ limit: 100 })]).then(
      ([bList, pRes]) => {
        setBranches(bList);
        setProducts(pRes.products || []);
        if (isBranchLocked && user?.branchId) {
          setBranchFilter(user.branchId);
        }
      }
    );
  }, [isBranchLocked, user?.branchId]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const effectiveBranch = isBranchLocked ? user?.branchId || undefined : branchFilter || undefined;
      if (activeTab === 'stock') {
        const res = await inventoryAPI.getAll({
          ...(effectiveBranch ? { branchId: effectiveBranch } : {}),
          ...(lowStockOnly ? { lowStock: true } : {}),
        });
        setInventory(res.inventory || []);
      } else {
        const res = await inventoryAPI.getLogs({
          limit: 50,
          ...(effectiveBranch ? { branchId: effectiveBranch } : {}),
        });
        setLogs(res.logs || []);
      }
    } catch {
      showToast({ type: 'error', title: 'Load Error', message: 'Could not retrieve inventory records.' });
    } finally {
      setLoading(false);
    }
  }, [activeTab, branchFilter, lowStockOnly, isBranchLocked, user?.branchId, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openMovementModal = (type: 'in' | 'out', row?: InventoryItem) => {
    setMovementType(type);
    const defaultBranch = row?.branchId?._id || (isBranchLocked && user?.branchId ? user.branchId : branches[0]?._id || '');
    const defaultProduct = row?.productId?._id || products[0]?._id || '';
    const foundProd = products.find((p) => p._id === defaultProduct);
    setMoveForm({
      productId: defaultProduct,
      branchId: defaultBranch,
      color: row?.color || foundProd?.variants?.[0]?.color || 'Black',
      size: row?.size || foundProd?.variants?.[0]?.size || 'M',
      quantity: type === 'in' ? '10' : '1',
      reason: type === 'in' ? 'Omborga kirim — Restock replenishment' : 'Ombordan chiqim — Damaged/Audit deduction',
    });
  };

  const handleSubmitMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!movementType) return;

    setSubmittingMovement(true);
    const payload = {
      productId: moveForm.productId,
      branchId: moveForm.branchId,
      color: moveForm.color.trim(),
      size: moveForm.size.trim(),
      quantity: Number(moveForm.quantity),
      reason: moveForm.reason.trim(),
    };

    try {
      if (movementType === 'in') {
        const res = await inventoryAPI.stockIn(payload);
        showToast({ type: 'success', title: 'Stock Added (Kirim)', message: res.message });
      } else {
        const res = await inventoryAPI.stockOut(payload);
        showToast({ type: 'success', title: 'Stock Deducted (Chiqim)', message: res.message });
      }
      setMovementType(null);
      await loadData();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        'Inventory adjustment failed.';
      showToast({ type: 'error', title: 'Operation Blocked', message: msg });
    } finally {
      setSubmittingMovement(false);
    }
  };

  const filteredInventory = inventory.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.productId?.name?.toLowerCase().includes(q) ||
      item.productId?.sku?.toLowerCase().includes(q) ||
      item.color?.toLowerCase().includes(q) ||
      item.branchId?.name?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
            Warehouse & Stock Ledger
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111]">
            Inventory Management
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => openMovementModal('in')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#111111] hover:bg-black text-white text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Stock In (Kirim)</span>
          </button>
          <button
            onClick={() => openMovementModal('out')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-[#111111] text-[#111111] hover:bg-[#F8F8F8] text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            <Minus className="w-4 h-4 text-red-600" />
            <span>Stock Out (Chiqim)</span>
          </button>
        </div>
      </div>

      {/* Tabs: Stock Levels vs Audit Logs */}
      <div className="flex border-b border-[#E5E5E5] bg-white px-4">
        <button
          onClick={() => setActiveTab('stock')}
          className={`flex items-center gap-2 px-5 py-3.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors ${
            activeTab === 'stock'
              ? 'border-[#111111] text-[#111111]'
              : 'border-transparent text-[#767676] hover:text-[#111111]'
          }`}
        >
          <Warehouse className="w-4 h-4 text-[#C5A46D]" />
          <span>Variant Stock Levels ({filteredInventory.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('logs')}
          className={`flex items-center gap-2 px-5 py-3.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors ${
            activeTab === 'logs'
              ? 'border-[#111111] text-[#111111]'
              : 'border-transparent text-[#767676] hover:text-[#111111]'
          }`}
        >
          <History className="w-4 h-4 text-[#C5A46D]" />
          <span>Inventory Movement Logs</span>
        </button>
      </div>

      {/* Toolbar */}
      <div className="bg-white border border-[#E5E5E5] p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          {activeTab === 'stock' && (
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-4 h-4 text-[#767676] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search product, SKU, color..."
                className="w-full pl-9 pr-3 py-2 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
              />
            </div>
          )}

          {!isBranchLocked && (
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="px-3 py-2 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
            >
              <option value="">All Branches</option>
              {branches.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {activeTab === 'stock' && (
          <label className="inline-flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 text-amber-900 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(e) => {
                const checked = e.target.checked;
                setLowStockOnly(checked);
                setSearchParams(checked ? { lowStock: 'true' } : {});
              }}
            />
            <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
            <span>Low Stock Alerts Only (≤ 5)</span>
          </label>
        )}
      </div>

      {/* Content */}
      <div className="bg-white border border-[#E5E5E5] shadow-2xs overflow-x-auto">
        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-[#C5A46D]" />
          </div>
        ) : activeTab === 'stock' ? (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8F8F8] border-b border-[#E5E5E5] text-[10px] uppercase tracking-wider text-[#767676]">
                <th className="py-3 px-4 font-bold">Product</th>
                <th className="py-3 px-4 font-bold">Branch</th>
                <th className="py-3 px-4 font-bold">Color / Size</th>
                <th className="py-3 px-4 font-bold text-right">Total Stock</th>
                <th className="py-3 px-4 font-bold text-right">Reserved</th>
                <th className="py-3 px-4 font-bold text-right">Available</th>
                <th className="py-3 px-4 font-bold text-center">Health</th>
                <th className="py-3 px-4 font-bold text-right">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0]">
              {filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#767676]">
                    No variant inventory rows match your current filters.
                  </td>
                </tr>
              ) : (
                filteredInventory.map((row) => {
                  const statusBadge =
                    row.availableStock <= 0
                      ? 'bg-red-100 text-red-700 border-red-200'
                      : row.availableStock <= 5
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200';
                  const statusText =
                    row.availableStock <= 0 ? 'Out of Stock' : row.availableStock <= 5 ? 'Low Stock' : 'Healthy';

                  return (
                    <tr key={row._id} className="hover:bg-[#FAFAFA]">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {row.productId?.images?.[0] && (
                            <img
                              src={row.productId.images[0]}
                              alt={row.productId.name}
                              className="w-9 h-11 object-cover border border-[#E5E5E5] shrink-0"
                            />
                          )}
                          <div>
                            <p className="font-semibold text-[#111111]">{row.productId?.name || 'Product'}</p>
                            <p className="text-[10px] font-mono text-[#767676]">{row.productId?.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#333333]">{row.branchId?.name || 'Branch'}</td>
                      <td className="py-3 px-4 font-medium">
                        {row.color} / {row.size}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold">{row.stock}</td>
                      <td className="py-3 px-4 text-right font-mono text-amber-700">{row.reservedStock}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-[#111111]">
                        {row.availableStock}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase border ${statusBadge}`}>
                          {statusText}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => openMovementModal('in', row)}
                          className="p-1.5 bg-[#111111] text-emerald-400 hover:bg-black inline-flex items-center"
                          title="Stock In (+)"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => openMovementModal('out', row)}
                          className="p-1.5 border border-[#E5E5E5] text-red-600 hover:bg-red-50 inline-flex items-center"
                          title="Stock Out (-)"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8F8F8] border-b border-[#E5E5E5] text-[10px] uppercase tracking-wider text-[#767676]">
                <th className="py-3 px-4 font-bold">Timestamp</th>
                <th className="py-3 px-4 font-bold">Product & Variant</th>
                <th className="py-3 px-4 font-bold">Branch</th>
                <th className="py-3 px-4 font-bold text-right">Prev</th>
                <th className="py-3 px-4 font-bold text-right">Change</th>
                <th className="py-3 px-4 font-bold text-right">New</th>
                <th className="py-3 px-4 font-bold">Reason</th>
                <th className="py-3 px-4 font-bold">Performed By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0]">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#767676]">
                    No inventory audit movements recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-[#FAFAFA]">
                    <td className="py-3 px-4 text-[#767676] whitespace-nowrap">
                      {formatDate(log.createdAt)}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#111111]">{log.productId?.name || 'Product'}</p>
                      <p className="text-[10px] text-[#767676]">
                        {log.color} / {log.size} ({log.productId?.sku})
                      </p>
                    </td>
                    <td className="py-3 px-4 text-[#333333]">{log.branchId?.name || 'Branch'}</td>
                    <td className="py-3 px-4 text-right font-mono">{log.previousStock}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold">
                      {log.change >= 0 ? (
                        <span className="inline-flex items-center gap-0.5 text-emerald-700">
                          <ArrowUpRight className="w-3.5 h-3.5" />+{log.change}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 text-red-600">
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                          {log.change}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold">{log.newStock}</td>
                    <td className="py-3 px-4 text-[#333333]">{log.reason}</td>
                    <td className="py-3 px-4 text-[#767676]">
                      {log.createdBy ? `${log.createdBy.firstName} ${log.createdBy.lastName}` : 'System'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Stock In / Stock Out Modal */}
      {movementType && (
        <div className="fixed inset-0 z-50 bg-[#111111]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full border border-[#E5E5E5] shadow-2xl">
            <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-[#111111]">
                {movementType === 'in' ? 'Stock In (Omborga kirim)' : 'Stock Out (Ombordan chiqim)'}
              </h2>
              <button onClick={() => setMovementType(null)} className="text-[#767676] hover:text-[#111111]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitMovement} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#111111] mb-1">Product *</label>
                <select
                  required
                  value={moveForm.productId}
                  onChange={(e) => {
                    const p = products.find((item) => item._id === e.target.value);
                    setMoveForm({
                      ...moveForm,
                      productId: e.target.value,
                      color: p?.variants?.[0]?.color || moveForm.color,
                      size: p?.variants?.[0]?.size || moveForm.size,
                    });
                  }}
                  className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
                >
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} ({p.sku})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#111111] mb-1">Branch *</label>
                <select
                  required
                  disabled={isBranchLocked}
                  value={moveForm.branchId}
                  onChange={(e) => setMoveForm({ ...moveForm, branchId: e.target.value })}
                  className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden disabled:opacity-70"
                >
                  {branches.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#111111] mb-1">Color *</label>
                  <input
                    type="text"
                    required
                    value={moveForm.color}
                    onChange={(e) => setMoveForm({ ...moveForm, color: e.target.value })}
                    className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#111111] mb-1">Size *</label>
                  <input
                    type="text"
                    required
                    value={moveForm.size}
                    onChange={(e) => setMoveForm({ ...moveForm, size: e.target.value })}
                    className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#111111] mb-1">Quantity *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={moveForm.quantity}
                  onChange={(e) => setMoveForm({ ...moveForm, quantity: e.target.value })}
                  className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#111111] mb-1">Movement Reason *</label>
                <input
                  type="text"
                  required
                  value={moveForm.reason}
                  onChange={(e) => setMoveForm({ ...moveForm, reason: e.target.value })}
                  className="w-full p-2.5 bg-[#F8F8F8] border border-[#E5E5E5] outline-hidden"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setMovementType(null)}
                  className="px-4 py-2 border border-[#E5E5E5] font-semibold uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingMovement}
                  className={`px-5 py-2 text-white font-semibold uppercase flex items-center gap-2 ${
                    movementType === 'in' ? 'bg-[#111111]' : 'bg-red-600'
                  }`}
                >
                  {submittingMovement && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{movementType === 'in' ? 'Confirm Stock In' : 'Confirm Stock Out'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
