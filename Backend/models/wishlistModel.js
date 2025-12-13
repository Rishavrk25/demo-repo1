import mongoose from "mongoose";

const wishlistItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "products" },
    name: String,
    price: Number,
    image: String,
    category: String,
  },
  { _id: false }
);

const wishlistSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true, unique: true },
    email: { type: String, index: true },
    items: [wishlistItemSchema],
  },
  { timestamps: true }
);

const WishlistModel = mongoose.model("wishlists", wishlistSchema);
export default WishlistModel;
