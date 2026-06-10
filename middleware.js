const Listing = require("./models/listing");
const ExpressError=require("./utils/ExpressError.js");
const { listingSchema,reviewSchema }=require("./schema.js");
const Review=require("./models/review.js");
const { cloudinary } = require("./cloudconfig.js");

module.exports.isLoggedIn =(req, res, next)=> {
    if (!req.isAuthenticated()) {
        if (req.method=="GET") {
        req.session.redirectUrl=req.originalUrl;
        }else {
            // For DELETE/POST/PUT, save the page they came FROM
            req.session.redirectUrl = req.headers.referer;
        }
        req.flash("error", "You must be logged in ");
        return res.redirect("/login");
        
    }
    next();
};
module.exports.saveRedirectUrl=(req,res,next)=>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl=req.session.redirectUrl;
    }
    next();
};
module.exports.isOwner=async(req,res,next)=>{
    let {id}=req.params;
    let listing = await Listing.findById(id);
    if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
}
    if(!listing.owner || !listing.owner.equals(req.user._id)){
        req.flash("error","you are not the owner of this listings");
        return res.redirect(`/listings/${id}`);
    }
    next();
};
module.exports.validateListing = async (req, res, next) => {
  const { error } = listingSchema.validate(req.body);
  if (error) {
   if (req.file?.filename?.startsWith("wanderlust_DEV/")) {
     try {
       await cloudinary.uploader.destroy(req.file.filename);
     } catch (cleanupError) {
       console.error("Could not clean up rejected upload:", cleanupError.message);
     }
   }
   let errMsg = error.details.map((el)=>el.message).join(",");
   throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};
module.exports.validateReview = (req, res, next) => {
  const { error } = reviewSchema.validate(req.body);
  if (error) {
   let errMsg = error.details.map((el)=>el.message).join(",");
   throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};

module.exports.isReviewAuthor=async(req,res,next)=>{
    let { id, reviewId } = req.params;
    let review = await Review.findById(reviewId);
    if (!review) {
        req.flash("error", "Review not found.");
        return res.redirect(`/listings/${id}`);
    }
    if (!review.author || !review.author.equals(req.user._id)) {
        req.flash("error", "You are not the author of this review!");
        return res.redirect(`/listings/${id}`);
    }
    next();

};
