if (process.env.NODE_ENV !== "production") {
  require("dotenv").config({ quiet: true });
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const dbUrl = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/wanderlust";
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const listingsRouter = require("./routers/listings.js");
const reviewsRouter = require("./routers/reviews.js");
const userRouter = require("./routers/user.js");
const session=require("express-session");
const MongoStore = require('connect-mongo').default;
const flash = require("connect-flash");
const passport= require("passport");
const LocalStrategy = require("passport-local");
const User=require("./models/user.js");
const isProduction = process.env.NODE_ENV === "production";
const sessionSecret =
  process.env.SECRET || (isProduction ? null : "wanderlust-development-secret");

if (!sessionSecret) {
  throw new Error("SECRET must be configured in production.");
}

async function main() {
    await mongoose.connect(dbUrl);
};
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname,"public")));
app.engine("ejs", ejsMate);

if (isProduction) {
  app.set("trust proxy", 1);
}

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: sessionSecret,
    },
    touchAfter:24*3600,
});
store.on("error", (err) => {
    console.log("session store error", err);
});

const sessionOptions = {
    store,
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: "lax",
        secure: isProduction,
    },
};



app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());



app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});

app.use("/listings",listingsRouter);
app.use("/listings/:id/reviews",reviewsRouter);
app.use("/",userRouter);

app.get("/",(req,res)=>{
    res.redirect("/listings");
});

app.get("/privacy", (req, res) => {
    res.render("legal.ejs", {
        title: "Privacy",
        paragraphs: [
            "Wanderlust uses account and listing information to provide the booking experience shown on this site.",
            "Do not publish private contact, payment, or identity information in public listing descriptions or reviews.",
        ],
    });
});

app.get("/terms", (req, res) => {
    res.render("legal.ejs", {
        title: "Terms",
        paragraphs: [
            "Listings and reviews must be accurate, lawful, and respectful of other users.",
            "Hosts are responsible for their listing details, availability, local rules, and guest communication.",
        ],
    });
});

app.use((req,res,next)=>{
    next(new ExpressError(404,"page not found!"));
});

app.use((err, req, res, next) => {
    if (err.name === "CastError") {
        err.statusCode = 400;
        err.message = "The requested item ID is not valid.";
    }
    if (err.name === "ValidationError" || err.name === "MulterError") {
        err.statusCode = 400;
    }
    let { statusCode = 500, message = "something went wrong!" } = err;
    res.status(statusCode).render("error.ejs", { message, statusCode });
});

const port = process.env.PORT || 8080;
main()
  .then(() => {
    console.log("connected");
    app.listen(port, () => {
      console.log(`server listening on port: ${port}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exitCode = 1;
  });

module.exports = app;

