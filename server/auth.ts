import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as FacebookStrategy } from "passport-facebook";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { pool } from "./db";

const PgSession = connectPgSimple(session);

import type { Express } from "express";
import { storage } from "./storage";
import { OAuthStorage } from "./oauth-storage";
import type { User } from "@shared/schema";

export function setupAuth(app: Express) {
  // Configure session with PostgreSQL store for production
  app.use(session({
    store: new PgSession({
      pool: pool, // Use existing PostgreSQL connection pool
      tableName: 'session', // Table name for sessions
      createTableIfMissing: true, // Auto-create session table
    }),
    secret: process.env.SESSION_SECRET || 'dev-session-secret-key-change-in-production',
    resave: false, // Don't save session if unmodified
    saveUninitialized: false, // Don't create session until something stored
    rolling: true, // Force session identifier cookie to be set on every response
    cookie: {
      secure: process.env.NODE_ENV === 'production', // HTTPS only in production
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    },
    name: 'mix.sid' // Custom session name
  }));

  // Initialize Passport
  app.use(passport.initialize());
  app.use(passport.session());

  // Configure Google OAuth strategy (if credentials are provided)
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    console.log("🔵 Google OAuth configured with clientID:", process.env.GOOGLE_CLIENT_ID);
    const callbackURL = process.env.NODE_ENV === 'production' 
      ? "https://mixapp.digital/api/auth/google/callback"
      : "http://localhost:5000/api/auth/google/callback";
    
    console.log("🔵 Google OAuth callback URL:", callbackURL);
    
    passport.use("google", new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: callbackURL,
      scope: ['profile', 'email']
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        console.log("🔵 GOOGLE OAUTH STRATEGY CALLBACK TRIGGERED");
        console.log("🔵 Profile received:", {
          id: profile.id,
          email: profile.emails?.[0]?.value,
          name: profile.displayName,
          firstName: profile.name?.givenName,
          lastName: profile.name?.familyName,
          photo: profile.photos?.[0]?.value
        });
        
        const userEmail = profile.emails?.[0]?.value || "";
        
        if (!userEmail) {
          console.log("🔴 No email found in Google profile");
          return done(new Error("No email found in Google profile"), false);
        }
        
        // Check if user exists
        console.log("🔵 Checking if user exists:", userEmail);
        let user = await storage.getUserByEmail(userEmail);
        
        if (!user) {
          console.log("🔵 NEW USER from Google OAuth - creating account directly");
          // Create user account directly instead of temp user
          const newUser = await storage.createUser({
            email: userEmail,
            firstName: profile.name?.givenName || "User",
            lastName: profile.name?.familyName || "Google",
            profileImage: profile.photos?.[0]?.value || "",
            password: "", // OAuth users don't have passwords
            username: (profile.name?.givenName || "user").toLowerCase().replace(/\s+/g, '') + Math.random().toString(36).substring(2, 5)
          });
          
          console.log("🔵 SUCCESS - Created new Google OAuth user:", newUser.email);
          const userWithFlags = { ...newUser, isOAuthUser: true, isNewUser: true };
          return done(null, userWithFlags);
        } else {
          console.log("🔵 EXISTING USER found:", user.email);
          const existingUser = { ...user, isOAuthUser: true, isNewUser: false };
          console.log("🔵 SUCCESS - Returning EXISTING user for Google OAuth");
          return done(null, existingUser);
        }
      } catch (error) {
        console.error("🔴 CRITICAL Google OAuth strategy error:", error);
        return done(error, false);
      }
    }));
  } else {
    console.log("🔴 Google OAuth not configured - missing GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET");
    console.log("🔴 To enable Google OAuth, set these environment variables:");
    console.log("🔴 - GOOGLE_CLIENT_ID");
    console.log("🔴 - GOOGLE_CLIENT_SECRET");
  }

  // Configure Facebook OAuth strategy (if credentials are provided)
  if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
    console.log("🔵 Facebook OAuth configured with appID:", process.env.FACEBOOK_APP_ID);
    const facebookCallbackURL = process.env.NODE_ENV === 'production' 
      ? "https://mixapp.digital/api/auth/facebook/callback"
      : "http://localhost:5000/api/auth/facebook/callback";
    
    console.log("🔵 Facebook OAuth callback URL:", facebookCallbackURL);
    
    passport.use("facebook", new FacebookStrategy({
      clientID: process.env.FACEBOOK_APP_ID,
      clientSecret: process.env.FACEBOOK_APP_SECRET,
      callbackURL: facebookCallbackURL,
      profileFields: ['id', 'emails', 'name', 'photos'],
      enableProof: true
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        console.log("🔵 Facebook OAuth profile received:", profile.id);
        console.log("🔵 Facebook profile data:", {
          id: profile.id,
          emails: profile.emails,
          name: profile.name,
          photos: profile.photos
        });
        
        const email = profile.emails?.[0]?.value || `${profile.id}@facebook.local`;
        let user = await storage.getUserByEmail(email);
        
        if (!user) {
          console.log("🔵 New user from Facebook OAuth - storing temporary session");
          // Store temporary OAuth user data
          const tempId = OAuthStorage.storeTempUser(email, {
            provider: "facebook",
            email: email,
            firstName: profile.name?.givenName || profile.displayName?.split(' ')[0] || "Facebook",
            lastName: profile.name?.familyName || profile.displayName?.split(' ').slice(1).join(' ') || "User",
            profileImage: profile.photos?.[0]?.value || `https://graph.facebook.com/${profile.id}/picture?type=large`
          });
          
          const tempUser = {
            isOAuthUser: true,
            isNewUser: true,
            tempId,
            provider: "facebook",
            email: email,
            firstName: profile.name?.givenName || profile.displayName?.split(' ')[0] || "Facebook",
            lastName: profile.name?.familyName || profile.displayName?.split(' ').slice(1).join(' ') || "User",
            profileImage: profile.photos?.[0]?.value || `https://graph.facebook.com/${profile.id}/picture?type=large`
          };
          console.log("🔵 Returning Facebook temp user:", tempUser);
          return done(null, tempUser);
        } else {
          console.log("🔵 Existing Facebook user found:", user.email);
          const existingUser = { ...user, isOAuthUser: true, isNewUser: false };
          console.log("🔵 Returning existing Facebook user:", existingUser);
          return done(null, existingUser);
        }
      } catch (error) {
        console.error("🔴 Facebook OAuth error:", error);
        return done(error, false);
      }
    }));
  } else {
    console.log("🔴 Facebook OAuth not configured - missing FACEBOOK_APP_ID and FACEBOOK_APP_SECRET");
    console.log("🔴 To enable Facebook OAuth, set these environment variables:");
    console.log("🔴 - FACEBOOK_APP_ID");
    console.log("🔴 - FACEBOOK_APP_SECRET");
  }

  // Serialize user for session
  passport.serializeUser((user: any, done) => {
    console.log("🔵 Serializing user:", user.email || user.tempId || user.id);
    console.log("🔵 User object being serialized:", JSON.stringify(user, null, 2));
    
    // Store the entire user object for OAuth users
    if (user.isOAuthUser) {
      console.log("🔵 Serializing OAuth user (storing full object)");
      done(null, JSON.stringify(user));
    } else {
      console.log("🔵 Serializing regular user (storing ID only)");
      done(null, user.id);
    }
  });

  // Deserialize user from session
  passport.deserializeUser(async (userData: any, done) => {
    try {
      console.log("🔵 Deserializing user - input:", userData);
      console.log("🔵 Deserializing user - type:", typeof userData);
      
      // Handle OAuth user objects (serialized as JSON strings)
      if (typeof userData === 'string' && userData.startsWith('{')) {
        try {
          const user = JSON.parse(userData);
          console.log("🔵 Parsed OAuth user from session:", user);
          if (user.isOAuthUser) {
            console.log("🔵 ✅ Deserializing OAuth user successfully");
            done(null, user);
            return;
          }
        } catch (parseError) {
          console.error("🔴 JSON parse error:", parseError);
          done(parseError, null);
          return;
        }
      }
      
      // Handle regular user IDs (try to load from storage)
      if (typeof userData === 'string' || typeof userData === 'number') {
        try {
          const user = await storage.getUser(Number(userData));
          if (user) {
            console.log("🔵 ✅ Deserializing regular user successfully:", user.email);
            done(null, user);
            return;
          }
        } catch (error) {
          console.error("🔴 Error loading user from storage:", error);
        }
      }
      
      console.log("🔴 Unable to deserialize user");
      done(null, null);
    } catch (error) {
      console.error("🔴 Deserialization error:", error);
      done(error, null);
    }
  });
}

// Middleware to check if user is authenticated
export function requireAuth(req: any, res: any, next: any) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Authentication required" });
}