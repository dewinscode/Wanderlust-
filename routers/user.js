const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapasync.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");
const userController = require("../controllers/user.js");

// signup route
router
  .route("/signup")
  .get(userController.signupUser)
  .post(wrapAsync(userController.signup));

// login route
router
  .route("/login")
  .get(userController.loginUser)
  .post(
    saveRedirectUrl,
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true,
    }),
    userController.login
  );

// logout route
router.route("/logout")
  .post(userController.logoutUser);

module.exports = router;
