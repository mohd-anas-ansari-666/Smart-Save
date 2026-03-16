/**
 * Items Routes
 * All routes are protected — require valid JWT.
 *
 * POST   /api/items
 * GET    /api/items
 * GET    /api/items/search
 * PUT    /api/items/:id
 * DELETE /api/items/:id
 */

const router = require("express").Router();
const { protect } = require("../middleware/auth");
const {
  createItemRules,
  updateItemRules,
  searchQueryRules,
  validate,
} = require("../middleware/validation");
const {
  createItem,
  getItems,
  searchItems,
  updateItem,
  deleteItem,
} = require("../controllers/itemsController");
const { upload } = require("../config/cloudinary");

// Apply auth to all item routes
router.use(protect);

// Search must be defined before /:id to avoid "search" being treated as an id
router.get("/search", searchQueryRules, validate, searchItems);

router.post(
  "/",
  upload.single("image"), // multer handles multipart; non-image types skip file upload
  createItemRules,
  validate,
  createItem
);

router.get("/", getItems);
router.put("/:id", updateItemRules, validate, updateItem);
router.delete("/:id", deleteItem);

module.exports = router;
