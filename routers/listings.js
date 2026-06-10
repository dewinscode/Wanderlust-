const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapasync.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");
const listingControllers = require("../controllers/listings.js");
const multer = require("multer");
const { storage } = require("../cloudconfig.js");
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

// index + create route
router
  .route("/")
  .get(wrapAsync(listingControllers.index))
  .post(
    isLoggedIn,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingControllers.createListings)
  );
// new route
router.route("/new")
  .get(isLoggedIn, listingControllers.renderNewForm);

// show + update + delete route
router
  .route("/:id")
  .get(wrapAsync(listingControllers.showListings))
  .put(
    isLoggedIn,
    isOwner,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingControllers.updateListings)
  )
  .delete(isLoggedIn, isOwner, wrapAsync(listingControllers.destroyListing));

// edit route
router.route("/:id/edit")
  .get(isLoggedIn, isOwner, wrapAsync(listingControllers.renderEditForm));

module.exports = router;
