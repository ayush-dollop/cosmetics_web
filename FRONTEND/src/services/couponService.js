import { get, post, put, del } from "./api";

export const couponService = {
  validateCoupon: (code, subtotal) =>
    post("/coupons/validate", { code, subtotal }),

  getActiveCoupons: () => get("/coupons/active"),

  getAllCouponsAdmin: () => get("/coupons/admin/all"),

  createCoupon: (data) => post("/coupons/admin", data),

  updateCoupon: (id, data) => put(`/coupons/admin/${id}`, data),

  deleteCoupon: (id) => del(`/coupons/admin/${id}`),
};

export default couponService;

