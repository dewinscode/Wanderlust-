const User=require("../models/user");




module.exports.signupUser=(req,res)=>{
res.render("users/signup.ejs");
};
module.exports.signup=async(req,res,next)=>{
    try {
let{username,email,password}=req.body;
const newUser = new User({username,email});
const registeredUser=await User.register(newUser,password);
req.login(registeredUser,(err)=>{
    if(err){
        return next(err);
    }
req.flash("success","Welcome to wanderlust");
res.redirect("/listings");
})
    } catch (e) {
        req.flash("error",e.message);
        res.redirect("/signup");
    }

};
module.exports.loginUser=(req,res)=>{
    res.render("users/login.ejs");
};
module.exports.login=async(req,res)=>{
req.flash("success","welcome again to wanderlust");
let redirectUrl = res.locals.redirectUrl || "/listings";
res.redirect(redirectUrl);
};
module.exports.logoutUser=(req,res,next)=>{
    req.logout((err)=>{
        if(err){
           return next(err);
        }
        req.flash("success","you have successfully logged out.");
        res.redirect("/listings");
    })
};
