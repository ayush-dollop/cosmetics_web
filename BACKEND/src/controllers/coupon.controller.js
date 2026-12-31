const couponService = require("../services/coupon.service");

const validateCoupon = async (req, res) => {
  const result = await couponService.validateCoupon(
    req.body.code,
    req.body.subtotal,
    req.user?._id
  );

  res.status(200).json({
    success: true,
    message: "Coupon applied successfully",
    data: result,
  });
};

const getActiveCoupons = async (req, res) => {
  const coupons = await couponService.getActiveCoupons();
  res.status(200).json({
    success: true,
    count: coupons.length,
    data: coupons,
  });
};

const getAllCoupons = async (req, res) => {
  const coupons = await couponService.getAllCoupons();
  res.status(200).json({
    success: true,
    count: coupons.length,
    data: coupons,
  });
};

const createCoupon = async (req, res) => {
  const coupon = await couponService.createCoupon(req.body);
  res.status(201).json({
    success: true,
    message: "Coupon created successfully",
    data: coupon,
  });
};

const updateCoupon = async (req, res) => {
  const coupon = await couponService.updateCoupon(req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: "Coupon updated successfully",
    data: coupon,
  });
};

const deleteCoupon = async (req, res) => {
  await couponService.deleteCoupon(req.params.id);
  res.status(200).json({
    success: true,
    message: "Coupon deleted successfully",
  });
};

module.exports = {
  validateCoupon,
  getActiveCoupons,
  getAllCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
};
