const express = require('express');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const jwt = require('jsonwebtoken');
const { User } = require('../models');
require('dotenv').config();

const router = express.Router();

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID || 'xxxx',
  clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'xxxx',
  callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:4000/auth/google/callback'
}, async (accessToken, refreshToken, profile, done) => {
  try{
    // find or create user
    let user = await User.findOne({ where: { providerId: profile.id }});
    if(!user){
      user = await User.create({
        providerId: profile.id,
        displayName: profile.displayName,
        email: (profile.emails && profile.emails[0] && profile.emails[0].value) || null,
        avatar: (profile.photos && profile.photos[0] && profile.photos[0].value) || null
      });
    }
    return done(null, user);
  }catch(err){
    return done(err);
  }
}));

router.get('/google', passport.authenticate('google', { scope: ['profile','email'] }));

router.get('/google/callback', passport.authenticate('google', { session: false }), (req, res) => {
  // issue JWT
  const token = jwt.sign({ id: req.user.id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
  // redirect to frontend with token
  const redirect = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/?token=${token}`;
  res.redirect(redirect);
});

module.exports = router;
