if (process.env.NODE_ENV !== "production") {
  require("dotenv").config({ quiet: true });
}

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");

const dbUrl = process.env.ATLASDB_URL;

if (!dbUrl) {
  throw new Error("ATLASDB_URL must be configured before running the seed.");
}

const seedDatabase = async () => {
  await mongoose.connect(dbUrl);

  const requestedOwnerId = process.env.SEED_OWNER_ID;
  const seedOwner = requestedOwnerId
    ? await User.findById(requestedOwnerId)
    : await User.findOne().sort({ _id: 1 });

  if (!seedOwner) {
    throw new Error(
      "No user exists for seeded listings. Sign up once or set SEED_OWNER_ID."
    );
  }

  await Listing.updateMany(
    { category: { $exists: false } },
    { $set: { category: "trending" } }
  );

  const operations = initData.data.map((listing) => ({
    updateOne: {
      filter: { seedKey: listing.seedKey },
      update: {
        $set: {
          ...listing,
          owner: seedOwner._id,
        },
      },
      upsert: true,
    },
  }));

  const result = await Listing.bulkWrite(operations);
  console.log(
    `Seed complete: ${result.upsertedCount} added, ${result.modifiedCount} updated.`
  );
};

seedDatabase()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
