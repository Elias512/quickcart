const {
  createSupabaseAdminClient
} = require("./supabaseService");

async function createOrder(userId, items, shippingAddress) {
  const supabase = createSupabaseAdminClient();

  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Your cart is empty.");
  }

  if (
    !shippingAddress ||
    typeof shippingAddress !== "object" ||
    Array.isArray(shippingAddress)
  ) {
    throw new Error("A valid shipping address is required.");
  }

  const quantities = new Map();

  for (const item of items) {
    if (
      typeof item.product_id !== "string" ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1
    ) {
      throw new Error("Invalid cart item.");
    }

    quantities.set(
      item.product_id,
      (quantities.get(item.product_id) || 0) + item.quantity
    );
  }

  const productIds = [...quantities.keys()];

  const { data: products, error: productError } = await supabase
    .from("products")
    .select("id, name, price, stock_quantity, is_active")
    .in("id", productIds);

  if (productError) throw productError;

  if (products.length !== productIds.length) {
    throw new Error("One or more products could not be found.");
  }

  let subtotal = 0;
  const orderItems = [];

  for (const product of products) {
    const quantity = quantities.get(product.id);

    if (!product.is_active) {
      throw new Error(`${product.name} is unavailable.`);
    }

    if (product.stock_quantity < quantity) {
      throw new Error(`Insufficient stock for ${product.name}.`);
    }

    const unitPrice = Number(product.price);

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new Error("Invalid product price.");
    }

    subtotal += unitPrice * quantity;

    orderItems.push({
      product_id: product.id,
      product_name: product.name,
      quantity,
      unit_price: unitPrice
    });
  }

  const deliveryFee = 0;
  const total = subtotal + deliveryFee;

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      user_id: userId,
      status: "pending",
      subtotal,
      delivery_fee: deliveryFee,
      total,
      shipping_address: shippingAddress
    })
    .select()
    .single();

  if (orderError) throw orderError;

  const itemsWithOrderId = orderItems.map(item => ({
    ...item,
    order_id: order.id
  }));

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(itemsWithOrderId);

  if (itemsError) {
    await supabase.from("orders").delete().eq("id", order.id);
    throw itemsError;
  }

  return { order, items: orderItems };
}

module.exports = { createOrder };
