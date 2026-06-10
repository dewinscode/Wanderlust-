const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExpressError.js");
const { categories, categoryValues } = require("../utils/categories.js");
const { cloudinary } = require("../cloudconfig.js");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

const deleteCloudinaryImage = async (filename) => {
  if (filename && filename.startsWith("wanderlust_DEV/")) {
    try {
      await cloudinary.uploader.destroy(filename);
    } catch (error) {
      console.error(`Could not delete Cloudinary image ${filename}:`, error.message);
    }
  }
};

const getGeometry = async (location, country) => {
  const response = await geocodingClient
    .forwardGeocode({
      query: `${location}, ${country}`,
      limit: 1,
    })
    .send();

  const feature = response.body.features[0];
  if (!feature) {
    throw new ExpressError(
      400,
      "We could not find that location. Please enter a more specific city or address."
    );
  }

  return feature.geometry;
};

const getSearchPlace = async (query) => {
  try {
    const response = await geocodingClient
      .forwardGeocode({
        query,
        limit: 1,
        types: [
          "country",
          "region",
          "district",
          "place",
          "locality",
          "neighborhood",
        ],
      })
      .send();

    const feature = response.body.features[0];
    return feature && feature.relevance >= 0.75 ? feature : null;
  } catch (error) {
    console.error(`Could not geocode search "${query}":`, error.message);
    return null;
  }
};

module.exports.index = async (req, res) => {
  const query = String(req.query.q || "").trim().slice(0, 100);
  const requestedCategory = String(req.query.category || "").trim();
  const selectedCategory = categoryValues.includes(requestedCategory)
    ? requestedCategory
    : "";

  const filters = {};
  if (selectedCategory) {
    filters.category = selectedCategory;
  }
  if (query) {
    const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filters.$or = [
      { title: { $regex: safeQuery, $options: "i" } },
      { description: { $regex: safeQuery, $options: "i" } },
      { location: { $regex: safeQuery, $options: "i" } },
      { country: { $regex: safeQuery, $options: "i" } },
    ];
  }

  let allListing = await Listing.find(filters).sort({ _id: -1 }).lean();
  let nearbySearch = null;

  if (query && allListing.length === 0) {
    const searchPlace = await getSearchPlace(query);

    if (searchPlace) {
      const geoQuery = selectedCategory
        ? { category: selectedCategory }
        : {};

      allListing = await Listing.aggregate([
        {
          $geoNear: {
            near: {
              type: "Point",
              coordinates: searchPlace.center,
            },
            distanceField: "distanceMeters",
            spherical: true,
            query: geoQuery,
          },
        },
        { $limit: 3 },
        {
          $addFields: {
            distanceKm: {
              $round: [{ $divide: ["$distanceMeters", 1000] }, 0],
            },
          },
        },
      ]);

      if (allListing.length > 0) {
        nearbySearch = {
          placeName: searchPlace.place_name,
        };
      }
    }
  }

  res.render("listings/index.ejs", {
    allListing,
    categories,
    selectedCategory,
    query,
    nearbySearch,
  });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs", { categories });
};

module.exports.showListings = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: { path: "author" },
    })
    .populate("owner");

  if (!listing) {
    req.flash("error", "The listing you requested does not exist.");
    return res.redirect("/listings");
  }

  res.render("listings/show.ejs", { listing });
};

module.exports.createListings=async (req, res) => {
  if (!req.file) {
    throw new ExpressError(400, "Please upload a listing image.");
  }

  try {
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = {
      url: req.file.path,
      filename: req.file.filename,
    };
    newListing.geometry = await getGeometry(
      newListing.location,
      newListing.country
    );
    await newListing.save();

    req.flash("success", "New listing created!");
    res.redirect(`/listings/${newListing._id}`);
  } catch (error) {
    await deleteCloudinaryImage(req.file.filename);
    throw error;
  }
};

module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "The listing you requested does not exist.");
    return res.redirect("/listings");
  }

  res.render("listings/edit.ejs", { listing, categories });
};

module.exports.updateListings = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "The listing you requested does not exist.");
    return res.redirect("/listings");
  }

  const previousImageFilename = listing.image?.filename;

  try {
    const locationChanged =
      listing.location !== req.body.listing.location ||
      listing.country !== req.body.listing.country;

    Object.assign(listing, req.body.listing);

    if (locationChanged) {
      listing.geometry = await getGeometry(listing.location, listing.country);
    }

    if (req.file) {
      listing.image = {
        url: req.file.path,
        filename: req.file.filename,
      };
    }

    await listing.save();

  } catch (error) {
    if (req.file) {
      await deleteCloudinaryImage(req.file.filename);
    }
    throw error;
  }

  if (req.file) {
    await deleteCloudinaryImage(previousImageFilename);
  }

  req.flash("success", "Listing updated!");
  res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findByIdAndDelete(id);
  if (listing) {
    await deleteCloudinaryImage(listing.image?.filename);
  }
  req.flash("success", "Listing deleted!");
  res.redirect("/listings");
};
