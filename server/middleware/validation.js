/**
 * Validation Middleware
 * express-validator rule sets for auth and item endpoints.
 */

const { body, query, validationResult } = require("express-validator");

// Runs accumulated validation results and short-circuits with 400 if invalid
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: "Validation failed",
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// ── Auth validators ──────────────────────────────────────────────────────────
const registerRules = [
  body("name")
    .trim()
    .notEmpty().withMessage("Name is required")
    .isLength({ min: 2, max: 50 }).withMessage("Name must be 2–50 characters"),
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Invalid email address")
    .normalizeEmail(),
  body("password")
    .notEmpty().withMessage("Password is required")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
];

const loginRules = [
  body("email").trim().notEmpty().withMessage("Email is required").isEmail().normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

// ── Item validators ──────────────────────────────────────────────────────────
const createItemRules = [
  body("type")
    .notEmpty().withMessage("Type is required")
    .isIn(["text", "link", "image"]).withMessage("Type must be text, link, or image"),
  body("content")
    .optional()
    .trim()
    .isLength({ max: 10000 }).withMessage("Content too long"),
  body("tags")
    .optional()
    .isArray({ max: 20 }).withMessage("Tags must be an array of up to 20 items"),
  body("tags.*")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 30 }).withMessage("Each tag must be at most 30 characters"),
];

const updateItemRules = [
  body("content").optional().trim().isLength({ max: 10000 }),
  body("tags").optional().isArray({ max: 20 }),
  body("starred").optional().isBoolean(),
];

const searchQueryRules = [
  query("q").optional().trim().isLength({ max: 200 }).withMessage("Search query too long"),
];

module.exports = {
  validate,
  registerRules,
  loginRules,
  createItemRules,
  updateItemRules,
  searchQueryRules,
};
