import { useEffect, useState } from "react";
import { FiStar } from "react-icons/fi";
import { get } from "../../services/api";
import { useToast } from "../common/Toast/useToast.js";
import { addToCart } from "../../services/cartService.js";
import { resolveImage, FALLBACK_IMAGE } from "../../utils/resolveImage.js";

const MongoProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const toast = useToast();

  useEffect(() => {
    const fetchMongoProducts = async () => {
      try {
        const response = await get("/products?limit=20");
        setProducts(response?.data || []);
      } catch (err) {
        console.error("MongoDB products error:", err);
        setError(err.message || "Failed to load products");
      } finally {
        setLoading(false);
      }
    };

    fetchMongoProducts();
  }, []);

  const addToBag = async (product) => {
    const productId = product?._id;

    if (!productId) {
      toast.error("Invalid product — missing ID.");
      return;
    }

    try {
      await addToCart(product);
      toast.success("Product added to your bag.");
    } catch (error) {
      toast.error(error.message || "Unable to add this product to your bag.");
    }
  };

  if (loading) {
    return (
      <p className="py-10 text-center text-[15px]">Loading products...</p>
    );
  }

  if (error) {
    return (
      <p className="py-10 text-center text-[15px]">{error}</p>
    );
  }

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="box-border w-full px-6 py-10 max-[600px]:px-[15px] max-[600px]:py-[30px]">
      <div className="mb-[30px] text-center">
        <h2 className="mb-2 text-[28px] font-bold">Our Latest Products</h2>
        <p className="text-[14px] opacity-[0.65]">Products from our database</p>
      </div>

      <div className="mx-auto grid w-full max-w-[1200px] grid-cols-3 gap-[22px] max-[900px]:grid-cols-2 max-[900px]:gap-[18px] max-[600px]:grid-cols-1">
        {products.map((product) => (
          <div className="group relative overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white transition-[transform,box-shadow] duration-[250ms] ease-[ease] hover:-translate-y-[5px] hover:shadow-[0_12px_30px_rgba(0,0,0,0.12)]" key={product._id}>
            <div className="flex h-[260px] items-center justify-center overflow-hidden bg-[#f8f8f8] max-[900px]:h-[240px] max-[600px]:h-[250px]">
              <img
                className="block h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                src={resolveImage(product.image)}
                alt={product.name}
                onError={(e) => {
                  e.target.src = FALLBACK_IMAGE;
                }}
              />
            </div>

            <div className="px-5 pb-5 pt-[18px] max-[600px]:p-4">
              <div className="mb-[9px] text-[13px] font-bold uppercase tracking-[0.5px] text-[#6366f1]">{product.brand}</div>
              <h3 className="m-0 h-[46px] overflow-hidden text-ellipsis text-[16px] font-semibold leading-[1.45] [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2]">{product.name}</h3>

              <div className="mt-[13px] flex items-center gap-[5px] border-t border-[#eee] pt-3 text-[14px] font-semibold text-amber-500">
                <FiStar className="fill-current text-[#f5b301]" />
                <span className="text-gray-700">{product.rating || 0}</span>
              </div>

              <div className="mt-[14px] flex flex-wrap items-center gap-[9px]">
                <span className="text-[20px] font-bold text-[#374b8f]">₹{product.price}</span>
                {product.originalPrice && (
                  <span className="text-[14px] font-semibold text-[#9ca3af] line-through">
                    ₹{product.originalPrice}
                  </span>
                )}
                {product.originalPrice &&
                  product.originalPrice > product.price && (
                    <span className="rounded-[20px] bg-[#e7f8f1] px-[9px] py-[5px] text-[11px] font-bold text-[#10a77a]">
                      {Math.round(
                        ((product.originalPrice - product.price) /
                          product.originalPrice) *
                        100
                      )}
                      % OFF
                    </span>
                  )}
              </div>

              <div className="mt-[10px] text-[13px] text-[#6b7280]">
                {product.stock > 0
                  ? `${product.stock} available`
                  : "Out of stock"}
              </div>

              <button
                className="mt-[17px] w-full cursor-pointer rounded-[25px] border-0 bg-[linear-gradient(90deg,#6366f1,#8b5cf6)] px-[18px] py-[13px] text-[13px] font-bold tracking-[0.3px] text-white transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(99,102,241,0.3)] active:scale-[0.98] disabled:transform-none disabled:cursor-not-allowed disabled:bg-[#d1d5db] disabled:text-[#6b7280] disabled:shadow-none"
                disabled={product.stock <= 0}
                onClick={() => addToBag(product)}
              >
                {product.stock > 0 ? "ADD TO BAG" : "OUT OF STOCK"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default MongoProducts;
