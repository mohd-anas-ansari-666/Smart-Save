/**
 * Item Model
 * Core data entity — stores text notes, links, and image references.
 */

const mongoose = require("mongoose");

const ITEM_TYPES = ["text", "link", "image"];

const itemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: {
        values: ITEM_TYPES,
        message: "Type must be one of: text, link, image",
      },
      required: [true, "Item type is required"],
    },
    // Text content for type=text, URL for type=link, caption/alt for type=image
    content: {
      type: String,
      trim: true,
      maxlength: [10000, "Content cannot exceed 10,000 characters"],
    },
    // Cloudinary URL — only populated for type=image
    imageUrl: {
      type: String,
      trim: true,
    },
    // Cloudinary public_id for deletion
    imagePublicId: {
      type: String,
      select: false,
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 20,
        message: "Cannot add more than 20 tags",
      },
    },
    starred: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// ── Compound indexes for common query patterns ───────────────────────────────
itemSchema.index({ userId: 1, createdAt: -1 });
itemSchema.index({ userId: 1, type: 1, createdAt: -1 });
itemSchema.index({ userId: 1, starred: 1, createdAt: -1 });

// Full-text search index
itemSchema.index(
  { content: "text", tags: "text" },
  { weights: { content: 10, tags: 5 }, name: "TextSearchIndex" }
);

// ── Validation: content or imageUrl must be present ─────────────────────────
itemSchema.pre("validate", function (next) {
  if (this.type === "image" && !this.imageUrl && !this.content) {
    this.invalidate("imageUrl", "Image URL or content is required for image type");
  }
  if ((this.type === "text" || this.type === "link") && !this.content) {
    this.invalidate("content", "Content is required for text and link types");
  }
  next();
});

// ── Sanitise tags: lowercase, trim, deduplicate ───────────────────────────────
itemSchema.pre("save", function (next) {
  if (this.isModified("tags")) {
    this.tags = [...new Set(this.tags.map((t) => t.toLowerCase().trim()))].filter(Boolean);
  }
  next();
});

itemSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    delete ret.imagePublicId;
    return ret;
  },
});

module.exports = mongoose.model("Item", itemSchema);
