/**
 * Auth Routes
 * POST /api/auth/register
 * POST /api/auth/login
 * GET  /api/auth/me  (protected)
 */

const router = require("express").Router();
const { register, login, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const {
  registerRules,
  loginRules,
  validate,
} = require("../middleware/validation");

router.post("/register", registerRules, validate, register);
router.post("/login", loginRules, validate, login);
router.get("/me", protect, getMe);

module.exports = router;
