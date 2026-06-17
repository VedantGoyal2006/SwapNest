import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import User from '../models/User.js';

export const configurePassport = () => {
  // Serialize user ID into the session
  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  // Deserialize user from the session
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id).select('-password');
      done(null, user);
    } catch (err) {
      done(err, null);
    }
  });

  // Configure Google Strategy
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID || 'placeholder_client_id',
        clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'placeholder_client_secret',
        callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback',
        proxy: true,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails[0].value;
          const name = profile.displayName;
          const avatar = profile.photos && profile.photos[0] ? profile.photos[0].value : '';

          // Look up user by googleId
          let user = await User.findOne({ googleId: profile.id });

          if (user) {
            return done(null, user);
          }

          // If no googleId, search by email to link accounts
          user = await User.findOne({ email });

          if (user) {
            user.googleId = profile.id;
            if (!user.avatar) user.avatar = avatar;
            user.verified = true; // Auto-verify Google accounts
            await user.save();
            return done(null, user);
          }

          // Optional: Restrict email domains to specific college email domain
          // (e.g. email.endsWith('.edu') or email.endsWith('college.in'))
          // Let's implement college email validation
          const isCollegeEmail = email.match(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]*\.(edu|ac\.in|college\.edu)$/i) || process.env.NODE_ENV === 'development';
          if (!isCollegeEmail) {
            return done(new Error('Only college email addresses ending in .edu, .ac.in, or similar are allowed.'), null);
          }

          // Create new user if not exists
          user = await User.create({
            name,
            email,
            googleId: profile.id,
            avatar,
            verified: true, // Auto-verify Google accounts
          });

          return done(null, user);
        } catch (err) {
          return done(err, null);
        }
      }
    )
  );
};
