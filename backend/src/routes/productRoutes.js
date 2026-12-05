const express = require("express");
const { createSupabasePublicClient } = require("../services/supabaseService");

const router = express.Router();

// GET /api/products
router.get("/", async (req, res) => {
  try {
    const supabase = createSupabasePublicClient();

    const { data, error } = await supabase
      .from("products")
      .select(`
        id,
        name,
        slug,
        description,
        sku,
        price,
        stock_quantity,
        image_url,
        categories (
          id,
          name,
          slug
        )
      `)
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    res.status(200).json({
      success: true,
      count: data.length,
      products: data
    });

  } catch (error) {
    console.error("Product retrieval failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve products"
    });
  }
});

module.exports = router;
