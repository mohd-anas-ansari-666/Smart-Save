/**
 * Items Controller
 * Full CRUD + search for saved items. All operations are scoped to req.user.
 */

const Item = require("../models/Item");
const { cloudinary } = require("../config/cloudinary");

// ── POST /api/items ──────────────────────────────────────────────────────────
const createItem = async (req, res) => {
  const { type, content, tags } = req.body;
  const userId = req.user._id;

  const itemData = { userId, type, tags };

  if (type === "text" || type === "link") {
    if (!content) {
      return res.status(400).json({ error: "Content is required for text and link items" });
    }
    itemData.content = content;
  }

  if (type === "image") {
    if (!req.file) {
      return res.status(400).json({ error: "An image file is required" });
    }
    itemData.imageUrl = req.file.path;           // Cloudinary secure URL
    itemData.imagePublicId = req.file.filename;  // Cloudinary public_id for later deletion
    itemData.content = content || "";            // Optional caption
  }

  const item = await Item.create(itemData);
  res.status(201).json({ message: "Item saved", item });
};

// ── GET /api/items ───────────────────────────────────────────────────────────
// Query params: type, starred, sortBy (createdAt|type), order (asc|desc), page, limit
const getItems = async (req, res) => {
  const userId = req.user._id;
  const {
    type,
    starred,
    sortBy = "createdAt",
    order = "desc",
    page = 1,
    limit = 20,
  } = req.query;

  // Build filter
  const filter = { userId };
  if (type && ["text", "link", "image"].includes(type)) filter.type = type;
  if (starred !== undefined) filter.starred = starred === "true";

  // Sanitise sort options
  const allowedSortFields = ["createdAt", "type"];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
  const sortOrder = order === "asc" ? 1 : -1;

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Item.find(filter)
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Item.countDocuments(filter),
  ]);

  res.json({
    items,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
};

// ── GET /api/items/search ────────────────────────────────────────────────────
const searchItems = async (req, res) => {
  const userId = req.user._id;
  const { q, type, page = 1, limit = 20 } = req.query;

  if (!q || q.trim().length === 0) {
    return res.status(400).json({ error: "Search query is required" });
  }

  const query = q.trim();

  // Build a regex-based OR search across content and tags
  // MongoDB Atlas Search would be preferred in production for better relevance
  const regexPattern = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

  const filter = {
    userId,
    $or: [{ content: regexPattern }, { tags: regexPattern }],
  };

  if (type && ["text", "link", "image"].includes(type)) filter.type = type;

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Item.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
    Item.countDocuments(filter),
  ]);

  res.json({
    items,
    query,
    pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
  });
};

// ── PUT /api/items/:id ───────────────────────────────────────────────────────
const updateItem = async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;

  const item = await Item.findOne({ _id: id, userId });
  if (!item) {
    return res.status(404).json({ error: "Item not found" });
  }

  const allowedUpdates = ["content", "tags", "starred"];
  allowedUpdates.forEach((field) => {
    if (req.body[field] !== undefined) {
      item[field] = req.body[field];
    }
  });

  await item.save();
  res.json({ message: "Item updated", item });
};

// ── DELETE /api/items/:id ────────────────────────────────────────────────────
const deleteItem = async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;

  // Need imagePublicId for Cloudinary cleanup — use select("+imagePublicId")
  const item = await Item.findOne({ _id: id, userId }).select("+imagePublicId");
  if (!item) {
    return res.status(404).json({ error: "Item not found" });
  }

  // Clean up Cloudinary asset if this was an image item
  if (item.type === "image" && item.imagePublicId) {
    try {
      await cloudinary.uploader.destroy(item.imagePublicId);
    } catch (err) {
      // Log but don't fail the request — asset may already be deleted
      console.warn("Cloudinary cleanup warning:", err.message);
    }
  }

  await item.deleteOne();
  res.json({ message: "Item deleted" });
};

module.exports = { createItem, getItems, searchItems, updateItem, deleteItem };
