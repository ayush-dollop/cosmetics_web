const mongoose = require("mongoose");

const Order = require("../models/order.model");
const Product = require("../models/product.model");
const User = require("../models/user.model");
const { sendOrderConfirmationEmail } = require("./email.service");
const AppError = require("../utils/AppError");

const VALID_COUPONS = {
  SAVE10: {
    type: "percent",
    value: 10,
    minOrder: 50,
  },

  SAVE20: {
    type: "percent",
    value: 20,
    minOrder: 100,
  },

  FLAT50: {
    type: "flat",
    value: 50,
    minOrder: 200,
  },

  FIRST25: {
    type: "percent",
    value: 25,
    minOrder: 0,
  },
};

const VALID_STATUSES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "return_requested",
  "returned",
  "cancelled",
];

/* =========================================================
   COUPON HELPERS
========================================================= */

const normalizeCoupon = (couponCode) => {
  if (!couponCode) {
    return {
      couponCode: null,
      discount: 0,
    };
  }

  const normalized = String(couponCode)
    .trim()
    .toUpperCase();

  if (!VALID_COUPONS[normalized]) {
    throw new AppError("Invalid coupon code", 400);
  }

  return {
    couponCode: normalized,
    rule: VALID_COUPONS[normalized],
  };
};

const calculateCouponDiscount = (subtotal, couponCode) => {
  const normalized = normalizeCoupon(couponCode);

  if (!normalized.couponCode) {
    return 0;
  }

  const { rule } = normalized;

  if (subtotal < rule.minOrder) {
    throw new AppError(
      `Minimum order of ₹${rule.minOrder} required for coupon ${normalized.couponCode}`,
      400
    );
  }

  if (rule.type === "flat") {
    return Number(rule.value.toFixed(2));
  }

  return Number(
    ((subtotal * rule.value) / 100).toFixed(2)
  );
};

/* =========================================================
   ORDER ITEM VALIDATION
========================================================= */

const validateOrderItems = (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError(
      "Order must contain at least one item",
      400
    );
  }

  return items.map((item) => {
    if (!item || !item.productId) {
      throw new AppError(
        "Each item must include a valid productId",
        400
      );
    }

    const quantity = Number(item.quantity);

    if (
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      quantity > 50
    ) {
      throw new AppError(
        "Each product quantity must be a valid integer between 1 and 50",
        400
      );
    }

    if (
      !mongoose.Types.ObjectId.isValid(item.productId)
    ) {
      throw new AppError(
        "Invalid product ID",
        400
      );
    }

    return {
      productId: item.productId,
      quantity,
    };
  });
};

const validateShippingAddress = (address) => {
  if (!address || typeof address !== "object") {
    throw new AppError("Shipping address is required", 400);
  }

  const { fullName, phone, street, city, state, postalCode, country } = address;

  if (!fullName || typeof fullName !== "string" || !fullName.trim()) {
    throw new AppError("Recipient full name is required", 400);
  }

  const cleanPhone = String(phone || "").replace(/\D/g, "");
  if (!phone || cleanPhone.length < 10) {
    throw new AppError("A valid 10-digit phone number is required for delivery", 400);
  }

  if (!street || typeof street !== "string" || !street.trim()) {
    throw new AppError("Street address / House details are required", 400);
  }

  if (!city || typeof city !== "string" || !city.trim()) {
    throw new AppError("City is required", 400);
  }

  if (!state || typeof state !== "string" || !state.trim()) {
    throw new AppError("State is required", 400);
  }

  const cleanPostal = String(postalCode || "").replace(/\s+/g, "");
  if (!postalCode || cleanPostal.length < 5) {
    throw new AppError("A valid Postal / PIN code is required", 400);
  }

  return {
    fullName: fullName.trim(),
    phone: phone.trim(),
    street: street.trim(),
    city: city.trim(),
    state: state.trim(),
    postalCode: cleanPostal,
    country: (country && String(country).trim()) || "India",
  };
};

/* =========================================================
   CREATE ORDER
========================================================= */

const createOrder = async (
  userId,
  { items, couponCode, shippingAddress, paymentMethod = "cod", saveAddress = false }
) => {
  // Validate user ID
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError(
      "Invalid user ID",
      400
    );
  }

  // Validate order items
  const validatedItems = validateOrderItems(items);

  const productIds = validatedItems.map(
    (item) => item.productId
  );

  // Get products from database
  const products = await Product.find({
    _id: {
      $in: productIds,
    },
  });

  const productMap = new Map(
    products.map((product) => [
      String(product._id),
      product,
    ])
  );

  // Check all products exist
  if (products.length !== productIds.length) {
    throw new AppError(
      "One or more products were not found",
      404
    );
  }

  /* =====================================================
     CALCULATE SUBTOTAL
  ===================================================== */

  let subtotal = 0;

  for (const item of validatedItems) {
    const product = productMap.get(
      String(item.productId)
    );

    if (!product) {
      throw new AppError(
        "Product not found",
        404
      );
    }

    // Check stock
    if (product.stock < item.quantity) {
      throw new AppError(
        `Insufficient stock for ${product.name}`,
        400
      );
    }

    const itemTotal = Number(
      (
        product.price * item.quantity
      ).toFixed(2)
    );

    subtotal += itemTotal;
  }

  subtotal = Number(
    subtotal.toFixed(2)
  );

  /* =====================================================
     DELIVERY FEE
  ===================================================== */

  const deliveryFee =
    subtotal > 100 ? 0 : 5;

  /* =====================================================
     DISCOUNT
  ===================================================== */

  const discount =
    calculateCouponDiscount(
      subtotal,
      couponCode
    );

  /* =====================================================
     TOTAL
  ===================================================== */

  const total = Number(
    (
      subtotal -
      discount +
      deliveryFee
    ).toFixed(2)
  );

  /* =====================================================
     CREATE ORDER ITEMS SNAPSHOT
  ===================================================== */

  const orderItems = validatedItems.map(
    (item) => {
      const product = productMap.get(
        String(item.productId)
      );

      const itemTotal = Number(
        (
          product.price * item.quantity
        ).toFixed(2)
      );

      return {
        product: item.productId,

        name: product.name,

        image: product.image,

        price: Number(
          product.price.toFixed(2)
        ),

        quantity: item.quantity,

        itemTotal,
      };
    }
  );

  /* =====================================================
     GET USER
  ===================================================== */

  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(
      "User not found",
      404
    );
  }

  /* =====================================================
     CREATE ORDER
  ===================================================== */

  const validatedShippingAddress = validateShippingAddress(shippingAddress);
  const selectedPaymentMethod = ["cod", "online", "card", "upi"].includes(paymentMethod)
    ? paymentMethod
    : "cod";

  const normalizedCoupon =
    normalizeCoupon(couponCode);

  const order = await Order.create({
    user: userId,

    items: orderItems,

    subtotal,

    deliveryFee,

    discount,

    total,

    couponCode:
      normalizedCoupon.couponCode,

    shippingAddress: validatedShippingAddress,

    paymentMethod: selectedPaymentMethod,

    paymentStatus: "pending",

    status: "pending",
  });

  if (saveAddress) {
    try {
      await User.findByIdAndUpdate(userId, {
        shippingAddress: validatedShippingAddress,
      });
    } catch (saveAddrErr) {
      console.warn("Unable to save default address to user profile:", saveAddrErr.message);
    }
  }

  /* =====================================================
     DECREASE STOCK
  ===================================================== */

  await Promise.all(
    validatedItems.map(
      async (item) => {
        await Product.findByIdAndUpdate(
          item.productId,
          {
            $inc: {
              stock: -item.quantity,
            },
          },
          { returnDocument: "after" }
        );
      }
    )
  );

  /* =====================================================
     SEND ORDER CONFIRMATION EMAIL
     
     IMPORTANT:
     email: user.email
     
     Iska matlab jis user ne order kiya,
     uske registered email par email jayega.
  ===================================================== */

  let confirmationEmailSent = false;

  try {
    await sendOrderConfirmationEmail({
      email: user.email,

      customerName: user.name,

      orderNumber:
        order.orderNumber || order._id,

      items: order.items,

      subtotal: order.subtotal,

      discount: order.discount,

      deliveryFee: order.deliveryFee,

      total: order.total,

      shippingAddress: order.shippingAddress,

      paymentMethod: order.paymentMethod,
    });

    confirmationEmailSent = true;
    console.info(`Order confirmation email sent for order ${order._id}`);
  } catch (emailError) {
    /*
      Email fail hone par order fail nahi hoga.
      Order already successfully create ho chuka hai.
    */

    console.error(
      `Order confirmation email failed for order ${order._id}:`,
      {
        message: emailError.message,
        code: emailError.code,
        responseCode: emailError.responseCode,
        command: emailError.command,
      },
    );
  }

  return { order, confirmationEmailSent };
};

/* =========================================================
   GET MY ORDERS
========================================================= */

const getMyOrders = async (userId) => {
  return await Order.find({
    user: userId,
  }).sort({
    createdAt: -1,
  });
};

/* =========================================================
   GET ORDER BY ID
========================================================= */

const getOrderById = async (
  orderId,
  userId,
  isAdmin = false
) => {
  if (
    !mongoose.Types.ObjectId.isValid(orderId)
  ) {
    throw new AppError(
      "Invalid order ID",
      400
    );
  }

  const order = await Order.findById(orderId)
    .populate(
      "user",
      "name email"
    )
    .populate(
      "items.product",
      "name image"
    );

  if (!order) {
    throw new AppError(
      "Order not found",
      404
    );
  }

  // Normal user can access only own order
  if (
    !isAdmin &&
    String(order.user._id) !== String(userId)
  ) {
    throw new AppError(
      "You are not allowed to access this order",
      403
    );
  }

  return order;
};

/* =========================================================
   CANCEL ORDER
========================================================= */

const cancelOrder = async (
  userId,
  orderId
) => {
  const order = await Order.findById(
    orderId
  );

  if (!order) {
    throw new AppError(
      "Order not found",
      404
    );
  }

  // Check ownership
  if (
    String(order.user) !== String(userId)
  ) {
    throw new AppError(
      "You are not allowed to cancel this order",
      403
    );
  }

  // Delivered/cancelled cannot be cancelled
  if (
    ["delivered", "cancelled"].includes(
      order.status
    )
  ) {
    throw new AppError(
      "This order cannot be cancelled",
      400
    );
  }

  // Cancel order
  order.status = "cancelled";

  await order.save();

  /* =====================================================
     RESTORE STOCK
  ===================================================== */

  await Promise.all(
    order.items.map(
      async (item) => {
        await Product.findByIdAndUpdate(
          item.product,
          {
            $inc: {
              stock: item.quantity,
            },
          }
        );
      }
    )
  );

  /*
    IMPORTANT:
    Yahan koi email nahi bheja jayega.

    Requirement:
    Sirf order place hone par email.
  */

  return order;
};

/* =========================================================
   GET ALL ORDERS - ADMIN
========================================================= */

const getAllOrders = async () => {
  return await Order.find({})
    .populate(
      "user",
      "name email"
    )
    .sort({
      createdAt: -1,
    });
};

/* =========================================================
   UPDATE ORDER STATUS - ADMIN
========================================================= */

const updateOrderStatus = async (
  orderId,
  status
) => {
  if (
    !VALID_STATUSES.includes(status)
  ) {
    throw new AppError(
      "Invalid order status",
      400
    );
  }

  const order = await Order.findById(
    orderId
  );

  if (!order) {
    throw new AppError(
      "Order not found",
      404
    );
  }

  /* =====================================================
     RESTORE STOCK IF ADMIN CANCELS ORDER
  ===================================================== */

  if (
    status === "cancelled" &&
    order.status !== "cancelled"
  ) {
    await Promise.all(
      order.items.map(
        async (item) => {
          await Product.findByIdAndUpdate(
            item.product,
            {
              $inc: {
                stock: item.quantity,
              },
            }
          );
        }
      )
    );
  }

  // Update status
  order.status = status;

  await order.save();

  /*
    IMPORTANT:
    Status change par koi email nahi jayega.

    Sirf createOrder() ke andar
    confirmation email send hota hai.
  */

  return order;
};

/* =========================================================
   RETURNS & REFUNDS
========================================================= */

const requestReturn = async (orderId, userId, reason, comments) => {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) {
    throw new AppError("Order not found", 404);
  }

  if (order.status !== "delivered") {
    throw new AppError("Return can only be requested for delivered orders", 400);
  }

  if (order.returnRequest?.status === "pending") {
    throw new AppError("A return request is already pending for this order", 400);
  }

  order.status = "return_requested";
  order.returnRequest = {
    status: "pending",
    reason: reason || "Product damaged/unsatisfactory",
    comments: comments || "",
    requestedAt: new Date(),
  };

  await order.save();
  return order;
};

const processReturnRefund = async (orderId, adminUser, approved, rejectionReason) => {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError("Order not found", 404);
  }

  if (order.status !== "return_requested" && order.returnRequest?.status !== "pending") {
    throw new AppError("No pending return request for this order", 400);
  }

  if (approved) {
    order.status = "returned";
    order.paymentStatus = "refunded";
    order.returnRequest.status = "approved";
    order.returnRequest.reviewedAt = new Date();
    order.returnRequest.reviewedBy = adminUser._id;
    order.refundDetails = {
      amount: order.total,
      refundedAt: new Date(),
      refundMethod: order.paymentMethod,
    };

    // Restock returned items
    await Promise.all(
      order.items.map((item) =>
        Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity },
        })
      )
    );
  } else {
    order.status = "delivered";
    order.returnRequest.status = "rejected";
    order.returnRequest.reviewedAt = new Date();
    order.returnRequest.reviewedBy = adminUser._id;
    order.returnRequest.rejectionReason = rejectionReason || "Return conditions not met";
  }

  await order.save();
  return order;
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  requestReturn,
  processReturnRefund,
};