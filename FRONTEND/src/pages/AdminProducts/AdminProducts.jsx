import { useState, useEffect, useMemo, useCallback } from "react";
import {
  FiPlus,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiX,
  FiUploadCloud,
  FiAlertCircle,
  FiFilter,
  FiCheck,
} from "react-icons/fi";
import { get, del, postForm, putForm } from "../../services/api";
import { resolveImage } from "../../utils/resolveImage";
import CustomSelect from "../../components/common/CustomSelect/CustomSelect";
import Pagination from "../../components/common/Pagination/Pagination";
import { useConfirm } from "../../components/common/ConfirmModal/useConfirm";

const ITEMS_PER_PAGE = 10;

const emptyForm = {
  name: "",
  brand: "",
  description: "",
  ingredients: "",
  usageInstructions: "",
  price: "",
  originalPrice: "",
  category: "",
  stock: "",
  rating: "4.5",
  variants: [],
};

const CATEGORIES = [
  "All",
  "Lipstick",
  "Skincare",
  "Makeup",
  "Foundation",
  "Fragrance",
  "Eye Care",
  "Hair Care",
];

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [stockFilter, setStockFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  // Drawer / Modal state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const confirm = useConfirm();

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await get("/products?limit=100");
      setProducts(res?.data || []);
    } catch (err) {
      console.error("Error fetching products", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
    setEditingProduct(null);
    setForm(emptyForm);
    setSelectedFile(null);
    setFilePreview("");
    setFormError("");
  }, []);

  // Keyboard Accessibility: Close drawer on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isDrawerOpen) {
        closeDrawer();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  const openAddDrawer = () => {
    setEditingProduct(null);
    setForm(emptyForm);
    setSelectedFile(null);
    setFilePreview("");
    setFormError("");
    setIsDrawerOpen(true);
  };

  const openEditDrawer = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name || "",
      brand: product.brand || "",
      description: product.description || "",
      ingredients: product.ingredients || "",
      usageInstructions: product.usageInstructions || "",
      price: product.price || "",
      originalPrice: product.originalPrice || "",
      category: product.category || "",
      stock: product.stock ?? "",
      rating: product.rating ?? "4.5",
      variants: Array.isArray(product.variants)
        ? product.variants.map((v) => ({
            label: v.label || "",
            colorHex: v.colorHex || "#D9A6A0",
            price: v.price ?? "",
            stock: v.stock ?? "",
            sku: v.sku || "",
          }))
        : [],
    });
    setSelectedFile(null);
    setFilePreview(product.image ? resolveImage(product.image) : "");
    setFormError("");
    setIsDrawerOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setFilePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!form.name || !form.brand || !form.category || !form.price) {
      setFormError("Please provide product name, brand, category, and selling price.");
      return;
    }

    if (!editingProduct && !selectedFile) {
      setFormError("Product image is required for catalog listing.");
      return;
    }

    try {
      setSubmitting(true);
      const payload = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (key === "variants") return;
        if (value !== "" && value !== null && value !== undefined) {
          payload.append(key, value);
        }
      });

      const cleanVariants = (form.variants || [])
        .filter((v) => String(v.label || "").trim().length > 0)
        .map((v) => ({
          label: String(v.label).trim(),
          colorHex: v.colorHex || "#D9A6A0",
          ...(v.price !== "" && v.price !== undefined ? { price: Number(v.price) } : {}),
          ...(v.stock !== "" && v.stock !== undefined ? { stock: Number(v.stock) } : {}),
          ...(v.sku ? { sku: String(v.sku).trim() } : {}),
        }));
      payload.append("variants", JSON.stringify(cleanVariants));

      if (selectedFile) {
        payload.append("image", selectedFile);
      }

      if (editingProduct) {
        await putForm(`/products/${editingProduct._id}`, payload);
        showToast("Product listing updated successfully.");
      } else {
        await postForm("/products", payload);
        showToast("New cosmetic SKU published successfully.");
      }

      closeDrawer();
      fetchProducts();
    } catch (err) {
      setFormError(err.message || "Failed to persist product record.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    const confirmed = await confirm({
      title: "Delete Product?",
      message: `Permanently remove "${name}" from the store catalog? This action cannot be undone.`,
      confirmText: "Delete Product",
      variant: "danger",
    });
    if (!confirmed) return;

    try {
      await del(`/products/${id}`);
      showToast(`Removed "${name}"`);
      fetchProducts();
    } catch (err) {
      alert(err.message || "Failed to delete product.");
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      const matchSearch =
        (prod.name || "").toLowerCase().includes(search.toLowerCase()) ||
        (prod.brand || "").toLowerCase().includes(search.toLowerCase());

      const matchCat =
        selectedCategory === "All" ||
        (prod.category || "").toLowerCase() === selectedCategory.toLowerCase();

      let matchStock = true;
      if (stockFilter === "low") {
        matchStock = (prod.stock || 0) <= 5 && (prod.stock || 0) > 0;
      } else if (stockFilter === "out") {
        matchStock = (prod.stock || 0) === 0;
      } else if (stockFilter === "in") {
        matchStock = (prod.stock || 0) > 5;
      }

      return matchSearch && matchCat && matchStock;
    });
  }, [products, search, selectedCategory, stockFilter]);

  const hasActiveFilters =
    search.trim() !== "" || selectedCategory !== "All" || stockFilter !== "all";

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-medium text-xs rounded-lg shadow-lg">
          <FiCheck className="text-emerald-500 text-base" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Product Inventory
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage cosmetic formulas, shades, retail pricing, and warehouse stock levels.
          </p>
        </div>

        <button
          onClick={openAddDrawer}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs shadow-xs transition"
        >
          <FiPlus className="text-sm" />
          Add Product
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#242120]/45 dark:text-[#9E9188] text-sm" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by shade name, brand, formula..."
              className="w-full h-10 bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] rounded-xl pl-10 pr-8 text-xs text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/45 dark:placeholder-[#9E9188] focus:outline-hidden focus:border-[#D9A6A0] transition"
            />
            {search && (
              <button
                onClick={() => {
                  setSearch("");
                  setCurrentPage(1);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#242120]/45 hover:text-[#3B2926] dark:hover:text-white text-xs cursor-pointer"
              >
                <FiX />
              </button>
            )}
          </div>

          {/* Stock Filter Dropdown */}
          <div className="flex items-center gap-2">
            <FiFilter className="text-[#D9A6A0] text-xs shrink-0" />
            <CustomSelect
              ariaLabel="Filter Inventory State"
              value={stockFilter}
              onChange={(val) => {
                setStockFilter(val);
                setCurrentPage(1);
              }}
              className="w-48"
              options={[
                { value: "all", label: "All Inventory States" },
                { value: "in", label: "In Stock (> 5)" },
                { value: "low", label: "Low Stock (1-5)" },
                { value: "out", label: "Depleted (0)" },
              ]}
            />

            {hasActiveFilters && (
              <button
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("All");
                  setStockFilter("all");
                  setCurrentPage(1);
                }}
                className="text-xs text-[#D9A6A0] hover:underline px-2 py-1 font-bold cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] shadow-xs"
                  : "bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] text-[#3B2926] dark:text-[#D6CCC2] hover:border-[#D9A6A0]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Catalog Table */}
      <div className="rounded-2xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Product & Shade</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Commercials</th>
                <th className="py-3 px-4">Inventory Status</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <div className="w-6 h-6 border-2 border-slate-300 dark:border-slate-700 border-t-rose-600 rounded-full animate-spin mx-auto mb-2" />
                    Loading catalog records...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    No products matching your search criteria.
                  </td>
                </tr>
              ) : (
                filteredProducts
                  .slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
                  .map((p) => {
                  const imgUrl = p.image?.startsWith("http")
                    ? p.image
                    : `http://localhost:5000${p.image || ""}`;
                  const stockNum = Number(p.stock) || 0;
                  const discountPercent =
                    p.originalPrice && p.originalPrice > p.price
                      ? Math.round(
                          ((p.originalPrice - p.price) / p.originalPrice) * 100
                        )
                      : 0;

                  return (
                    <tr
                      key={p._id}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={imgUrl}
                            alt={p.name}
                            loading="lazy"
                            decoding="async"
                            onError={(e) => {
                              e.target.src =
                                "https://placehold.co/80x80/f1f5f9/475569?text=Item";
                            }}
                            className="w-10 h-10 rounded-lg object-cover bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[220px]">
                              {p.name}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {p.brand}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {p.category}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 tabular-nums">
                          <span className="font-bold text-slate-900 dark:text-white">
                            ₹{p.price}
                          </span>
                          {discountPercent > 0 && (
                            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/40 px-1 rounded">
                              -{discountPercent}%
                            </span>
                          )}
                        </div>
                        {p.originalPrice && p.originalPrice > p.price && (
                          <div className="text-[10px] text-slate-400 line-through tabular-nums">
                            MRP ₹{p.originalPrice}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        {stockNum === 0 ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                            Depleted (0)
                          </span>
                        ) : stockNum <= 5 ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            Low stock ({stockNum})
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Healthy ({stockNum})
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400 font-medium">
                        ★ {p.rating || "4.5"}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEditDrawer(p)}
                            title="Edit details"
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                          >
                            <FiEdit2 className="text-sm" />
                          </button>
                          <button
                            onClick={() => handleDelete(p._id, p.name)}
                            title="Delete SKU"
                            className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
                          >
                            <FiTrash2 className="text-sm" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {!loading && Math.ceil(filteredProducts.length / ITEMS_PER_PAGE) > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)}
          onPageChange={setCurrentPage}
          itemsPerPage={ITEMS_PER_PAGE}
          totalItems={filteredProducts.length}
        />
      )}

      {/* Slide-over Drawer for Add & Edit SKU */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
            onClick={closeDrawer}
          />

          {/* Drawer Panel */}
          <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 h-full flex flex-col z-10 shadow-2xl overflow-y-auto">
            {/* Header */}
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs z-10">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                  {editingProduct ? "Edit Product Specification" : "Add Cosmetic SKU"}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Update inventory catalog parameters, price matrix, and shade assets.
                </p>
              </div>
              <button
                onClick={closeDrawer}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <FiX className="text-lg" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6 flex-1 text-xs">
              {formError && (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 flex items-center gap-2">
                  <FiAlertCircle className="text-base shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Section 1: Identification */}
              <div className="space-y-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  1. Product Identification
                </p>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Matte Velvet Lip Cream - Rose Nude"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-rose-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Brand / House *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Glam Luxe, MAC"
                      value={form.brand}
                      onChange={(e) =>
                        setForm({ ...form, brand: e.target.value })
                      }
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Department / Category *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Lipstick, Skincare"
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value })
                      }
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-rose-500"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Pricing & Stock */}
              <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  2. Pricing & Warehouse Reserve
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Selling Retail Price (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="799"
                      value={form.price}
                      onChange={(e) =>
                        setForm({ ...form, price: e.target.value })
                      }
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Original MRP (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="1199"
                      value={form.originalPrice}
                      onChange={(e) =>
                        setForm({ ...form, originalPrice: e.target.value })
                      }
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-rose-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Inventory Count (Units) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="50"
                      value={form.stock}
                      onChange={(e) =>
                        setForm({ ...form, stock: e.target.value })
                      }
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Display Rating (1 - 5)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      max="5"
                      value={form.rating}
                      onChange={(e) =>
                        setForm({ ...form, rating: e.target.value })
                      }
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-rose-500"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Visual & Details */}
              <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  3. Media Asset & Description
                </p>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Product Photography *
                  </label>
                  <div className="flex items-center gap-3">
                    {filePreview && (
                      <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shrink-0">
                        <img
                          src={filePreview}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedFile(null);
                            setFilePreview("");
                          }}
                          className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 text-[10px] hover:bg-rose-600"
                        >
                          <FiX />
                        </button>
                      </div>
                    )}

                    <label className="flex-1 flex flex-col items-center justify-center p-4 border border-dashed border-slate-300 dark:border-slate-700 hover:border-rose-500 rounded-lg cursor-pointer bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition text-center">
                      <FiUploadCloud className="text-xl text-slate-500 mb-1" />
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Choose photo file
                      </span>
                      <span className="text-[10px] text-slate-400 mt-0.5">
                        JPEG, PNG, WebP up to 2MB
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Formula &amp; Benefit Description
                  </label>
                  <textarea
                    rows="3"
                    placeholder="Key benefits, dermatological notes, finish type..."
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-rose-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Key Ingredients
                    </label>
                    <textarea
                      rows="2"
                      placeholder="e.g. Hyaluronic Acid, Vitamin E, Squalane..."
                      value={form.ingredients}
                      onChange={(e) =>
                        setForm({ ...form, ingredients: e.target.value })
                      }
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Ritual / Usage Instructions
                    </label>
                    <textarea
                      rows="2"
                      placeholder="e.g. Apply 2-3 drops onto cleansed skin morning & night..."
                      value={form.usageInstructions}
                      onChange={(e) =>
                        setForm({ ...form, usageInstructions: e.target.value })
                      }
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-rose-500"
                    />
                  </div>
                </div>

                {/* Shade / Size Variants */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      4. Shade / Size Variants (Optional)
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          variants: [
                            ...(prev.variants || []),
                            { label: "", colorHex: "#D9A6A0", price: "", stock: "", sku: "" },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-700 dark:text-slate-200 font-semibold text-[11px] cursor-pointer"
                    >
                      <FiPlus /> Add Variant
                    </button>
                  </div>

                  {(form.variants || []).length === 0 ? (
                    <p className="text-[11px] text-slate-400">
                      No shade or size variants added. Base price &amp; stock will apply.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {form.variants.map((variant, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-12 gap-2 items-center p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700"
                        >
                          <input
                            type="color"
                            value={variant.colorHex || "#D9A6A0"}
                            onChange={(e) => {
                              const next = [...form.variants];
                              next[idx] = { ...next[idx], colorHex: e.target.value };
                              setForm({ ...form, variants: next });
                            }}
                            title="Shade swatch color"
                            className="col-span-2 h-8 w-full rounded cursor-pointer border-0 bg-transparent"
                          />
                          <input
                            type="text"
                            placeholder="Shade / Size *"
                            value={variant.label}
                            onChange={(e) => {
                              const next = [...form.variants];
                              next[idx] = { ...next[idx], label: e.target.value };
                              setForm({ ...form, variants: next });
                            }}
                            className="col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1.5 text-[11px]"
                          />
                          <input
                            type="number"
                            min="0"
                            placeholder="Price ₹"
                            value={variant.price}
                            onChange={(e) => {
                              const next = [...form.variants];
                              next[idx] = { ...next[idx], price: e.target.value };
                              setForm({ ...form, variants: next });
                            }}
                            className="col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1.5 text-[11px]"
                          />
                          <input
                            type="number"
                            min="0"
                            placeholder="Stock"
                            value={variant.stock}
                            onChange={(e) => {
                              const next = [...form.variants];
                              next[idx] = { ...next[idx], stock: e.target.value };
                              setForm({ ...form, variants: next });
                            }}
                            className="col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1.5 text-[11px]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = form.variants.filter((_, i) => i !== idx);
                              setForm({ ...form, variants: next });
                            }}
                            className="col-span-2 flex items-center justify-center p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="Remove variant"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Sticky Footer */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5 sticky bottom-0 bg-white/95 dark:bg-slate-900/95 py-3">
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="px-4 py-2 rounded-lg font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-medium shadow-xs transition disabled:opacity-50"
                >
                  {submitting
                    ? "Saving SKU..."
                    : editingProduct
                    ? "Save Changes"
                    : "Publish to Catalog"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
