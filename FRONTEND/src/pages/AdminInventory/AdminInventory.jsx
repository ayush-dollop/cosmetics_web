import { useState, useEffect } from "react";
import {
  FiPackage,
  FiAlertTriangle,
  FiRefreshCw,
  FiCheckCircle,
  FiSearch,
} from "react-icons/fi";
import { get, post } from "../../services/api";
import CustomSelect from "../../components/common/CustomSelect/CustomSelect";
import Pagination from "../../components/common/Pagination/Pagination";

const ITEMS_PER_PAGE = 10;

export default function AdminInventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [, setError] = useState("");
  const [search, setSearch] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Adjustment Modal State
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [adjustQuantity, setAdjustQuantity] = useState(10);
  const [adjustType, setAdjustType] = useState("restock");
  const [adjustNote, setAdjustNote] = useState("");
  const [adjusting, setAdjusting] = useState(false);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await get("/inventory");
      const list = res?.data || res || [];
      setItems(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message || "Failed to load inventory data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleAdjustStock = async (e) => {
    e.preventDefault();
    if (!selectedProduct) return;

    try {
      setAdjusting(true);
      await post("/inventory/adjust", {
        productId: selectedProduct.product?._id || selectedProduct.product,
        quantity: Number(adjustQuantity),
        type: adjustType,
        note: adjustNote,
      });

      setToastMessage("Stock adjusted and recorded in inventory movements!");
      setTimeout(() => setToastMessage(""), 4000);
      setSelectedProduct(null);
      await fetchInventory();
    } catch (err) {
      alert(err.message || "Failed to adjust stock");
    } finally {
      setAdjusting(false);
    }
  };

  const filteredItems = items.filter((item) => {
    const name = item.product?.name || "";
    const brand = item.product?.brand || "";
    const sku = item.sku || "";
    const q = search.toLowerCase();
    return (
      name.toLowerCase().includes(q) ||
      brand.toLowerCase().includes(q) ||
      sku.toLowerCase().includes(q)
    );
  });

  const lowStockCount = items.filter(
    (i) => (i.availableStock || 0) <= (i.lowStockThreshold || 5)
  ).length;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-medium text-xs rounded-lg shadow-lg">
          <FiCheckCircle className="text-emerald-500" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Warehouse & Inventory Control
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time multi-SKU stock tracking, reserved carts, and restock movements.
          </p>
        </div>

        <button
          onClick={fetchInventory}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
        >
          <FiRefreshCw className={loading ? "animate-spin" : ""} />
          Refresh Stock
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Tracked SKUs</span>
            <FiPackage className="text-slate-400" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {items.length}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20">
          <div className="flex items-center justify-between text-xs text-amber-700 dark:text-amber-400 font-semibold">
            <span>Low Stock Critical Alerts</span>
            <FiAlertTriangle className="text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-amber-900 dark:text-amber-200 mt-2">
            {lowStockCount}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Central Warehouse</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white mt-3">
            Central Distribution Hub (Hub 1)
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#242120]/45 dark:text-[#9E9188]" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Search by SKU, product name, or brand..."
          className="w-full h-10 pl-10 pr-4 text-xs rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/45 dark:placeholder-[#9E9188] focus:outline-none focus:border-[#D9A6A0] transition"
        />
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Product Details</th>
                <th className="py-3 px-4">SKU Code</th>
                <th className="py-3 px-4">Available Stock</th>
                <th className="py-3 px-4">Reserved</th>
                <th className="py-3 px-4">Threshold</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    Loading inventory records...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    No matching inventory items found.
                  </td>
                </tr>
              ) : (
                filteredItems
                  .slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
                  .map((item) => {
                  const isLow = (item.availableStock || 0) <= (item.lowStockThreshold || 5);
                  return (
                    <tr
                      key={item._id}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.product?.image || "/placeholder.jpg"}
                            alt=""
                            className="w-9 h-9 rounded object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                          />
                          <div>
                            <div className="font-semibold text-slate-900 dark:text-white">
                              {item.product?.name || "Product"}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {item.product?.brand} • ₹{item.product?.price}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono font-medium text-slate-700 dark:text-slate-300">
                        {item.sku || "N/A"}
                      </td>

                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                        {item.availableStock}
                      </td>

                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                        {item.reservedStock || 0}
                      </td>

                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                        {item.lowStockThreshold || 5}
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            isLow
                              ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isLow ? "bg-rose-500" : "bg-emerald-500"
                            }`}
                          />
                          {isLow ? "Low Stock" : "In Stock"}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => setSelectedProduct(item)}
                          className="px-2.5 py-1 text-[11px] font-semibold rounded bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:opacity-90 transition"
                        >
                          Adjust Stock
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {!loading && Math.ceil(filteredItems.length / ITEMS_PER_PAGE) > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={Math.ceil(filteredItems.length / ITEMS_PER_PAGE)}
          onPageChange={setCurrentPage}
          itemsPerPage={ITEMS_PER_PAGE}
          totalItems={filteredItems.length}
        />
      )}

      {/* Stock Adjustment Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Adjust Stock: {selectedProduct.product?.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Current Available Stock:{" "}
              <strong className="text-slate-900 dark:text-white">
                {selectedProduct.availableStock}
              </strong>
            </p>

            <form onSubmit={handleAdjustStock} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Movement Type
                </label>
                <CustomSelect
                  ariaLabel="Select Movement Type"
                  value={adjustType}
                  onChange={setAdjustType}
                  options={[
                    { value: "restock", label: "Restock (+ Add Quantity)" },
                    { value: "adjustment", label: "Manual Correction (Override / Adjust)" },
                    { value: "damaged", label: "Damaged / Expired (- Remove Quantity)" },
                  ]}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  value={adjustQuantity}
                  onChange={(e) => setAdjustQuantity(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Audit Reason / Note
                </label>
                <input
                  type="text"
                  value={adjustNote}
                  onChange={(e) => setAdjustNote(e.target.value)}
                  placeholder="e.g. Received new shipment from vendor"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adjusting}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:opacity-90 disabled:opacity-50"
                >
                  {adjusting ? "Updating..." : "Save Stock Adjustment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

