const categories = [
  { value: "trending", label: "Trending", icon: "fa-solid fa-fire" },
  {
    value: "iconic-cities",
    label: "Iconic cities",
    icon: "fa-solid fa-mountain-city",
  },
  { value: "mountains", label: "Mountains", icon: "fa-solid fa-mountain" },
  { value: "castles", label: "Castles", icon: "fa-brands fa-fort-awesome" },
  {
    value: "amazing-pools",
    label: "Amazing pools",
    icon: "fa-solid fa-water-ladder",
  },
  { value: "farms", label: "Farms", icon: "fa-solid fa-tractor" },
  { value: "camping", label: "Camping", icon: "fa-solid fa-campground" },
  { value: "arctic", label: "Arctic", icon: "fa-solid fa-snowflake" },
  { value: "domes", label: "Domes", icon: "fa-solid fa-igloo" },
  { value: "boats", label: "Boats", icon: "fa-solid fa-sailboat" },
];

const categoryValues = categories.map((category) => category.value);

module.exports = { categories, categoryValues };
