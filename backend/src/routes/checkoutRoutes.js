
const express = require("express");

const { requireAuth } = require("../middleware/authMiddleware");
const { createOrder } = require("../services/orderService");
const {
  initializePayment,
  verifyPayment,
} = require("../services/paystackService");
const {
  createSupabaseAdminClient,
} = require("../services/supabaseService");

const router = express.Router();

// Initialize checkout and create a Paystack payment.
router.post("/initialize", requireAuth, async (req, res) => {
  let order;

  try {
    const { items, shipping_address } = req.body;

    if (!req.user.email) {
      return res.status(400).json({
        success: false,
        message: "Your account needs a valid email address.",
      });
    }

    const result = await createOrder(
      req.user.id,
      items,
      shipping_address
    );

    order = result.order;

    const supabase = createSupabaseAdminClient();

    const { error: paymentError } = await supabase
      .from("payments")
      .insert({
        order_id: order.id,
        provider: "paystack",
        payment_reference: order.id,
        amount: order.total,
        status: "pending",
      });

    if (paymentError) throw paymentError;

    const payment = await initializePayment({
      email: req.user.email,
      amount: order.total,
      reference: order.id,
    });

    return res.status(201).json({
      success: true,
      message: "Checkout initialized successfully.",
      order_id: order.id,
      authorization_url: payment.authorizationUrl,
      reference: payment.reference,
    });
  } catch (error) {
    console.error("Checkout initialization failed:", error.message);

    if (order) {
      try {
        const supabase = createSupabaseAdminClient();

        await supabase
          .from("payments")
          .update({ status: "failed" })
          .eq("order_id", order.id)
          .eq("status", "pending");
      } catch (updateError) {
        console.error("Payment cleanup failed:", updateError.message);
      }
    }

    return res.status(400).json({
      success: false,
      message: "Unable to initialize checkout.",
    });
  }
});

// Verify payment and return complete order details.
router.post("/verify", requireAuth, async (req, res) => {
  try {
    const { reference } = req.body;

    if (!reference || typeof reference !== "string") {
      return res.status(400).json({
        success: false,
        message: "Payment reference is required.",
      });
    }

    const supabase = createSupabaseAdminClient();

    // Find the payment.
    const {
      data: payment,
      error: paymentError,
    } = await supabase
      .from("payments")
      .select("*")
      .eq("payment_reference", reference)
      .single();

    if (paymentError || !payment) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found.",
      });
    }

    // Find the order and ensure it belongs to this customer.
    const {
      data: order,
      error: orderError,
    } = await supabase
      .from("orders")
      .select("*")
      .eq("id", payment.order_id)
      .eq("user_id", req.user.id)
      .single();

    if (orderError || !order) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this order.",
      });
    }

    // Verify directly with Paystack.
    const transaction = await verifyPayment(reference);

    const expectedAmount = Math.round(Number(order.total) * 100);
    const recordedAmount = Math.round(Number(payment.amount) * 100);

    const paymentIsValid =
      transaction.status === "success" &&
      transaction.reference === reference &&
      transaction.currency === "GHS" &&
      transaction.amount === expectedAmount &&
      recordedAmount === expectedAmount;

    if (!paymentIsValid) {
      return res.status(400).json({
        success: false,
        message: "Payment could not be verified.",
      });
    }

    // Mark payment as successful.
    if (payment.status !== "succeeded") {
      const {
        data: updatedPayment,
        error: updateError,
      } = await supabase
        .from("payments")
        .update({ status: "succeeded" })
        .eq("id", payment.id)
        .eq("status", "pending")
        .select()
        .maybeSingle();

      if (updateError) throw updateError;

      if (!updatedPayment) {
        return res.status(409).json({
          success: false,
          message: "Payment status has changed. Please refresh.",
        });
      }
    }

    // Confirm the order.
    const {
      error: orderUpdateError,
    } = await supabase
      .from("orders")
      .update({ status: "confirmed" })
      .eq("id", order.id)
      .eq("status", "pending");

    if (orderUpdateError) throw orderUpdateError;

    // Retrieve the products purchased.
    const {
      data: orderItems,
      error: itemsError,
    } = await supabase
      .from("order_items")
      .select("product_name, quantity, unit_price")
      .eq("order_id", order.id);

    if (itemsError) throw itemsError;

    // Retrieve the customer's profile.
    const {
      data: profile,
      error: profileError,
    } = await supabase
      .from("profiles")
      .select("full_name, phone")
      .eq("id", req.user.id)
      .maybeSingle();

    if (profileError) throw profileError;

    // Return the complete confirmation information.
    return res.status(200).json({
      success: true,
      message: "Payment verified successfully.",

      order: {
        id: order.id,
        status: "confirmed",
        subtotal: order.subtotal,
        delivery_fee: order.delivery_fee,
        total: order.total,
        shipping_address: order.shipping_address,
        created_at: order.created_at,
      },

      items: orderItems,

      customer: {
        full_name: profile?.full_name || "",
        phone: profile?.phone || "",
        email: req.user.email,
      },

      payment: {
        provider: payment.provider,
        reference: reference,
        status: "succeeded",
        amount: payment.amount,
      },
    });
  } catch (error) {
    console.error("Payment verification failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to verify payment.",
    });
  }
});

module.exports = router;
