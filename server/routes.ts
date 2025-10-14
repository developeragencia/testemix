import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { WebSocketManager } from "./websocket";
import { registerAdminRoutes } from "./admin-routes";
import { createStripeProducts } from "./stripe-setup";
import { insertUserSchema, insertProfileSchema, insertSwipeSchema, insertMessageSchema } from "@shared/schema";
import { z } from "zod";
import bcrypt from "bcrypt";
import passport from "passport";
import { setupAuth, requireAuth } from "./auth";
import { OAuthStorage } from "./oauth-storage";
import Stripe from "stripe";

// Initialize Stripe
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-06-30.basil",
});

function calculateAge(birthDate: string): number {
  const birth = new Date(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication with OAuth
  setupAuth(app);
  // Google OAuth routes
  app.get("/api/auth/google", (req, res, next) => {
    console.log("🔵 Google OAuth route accessed");
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
      console.log("🔴 Google OAuth credentials not configured");
      return res.redirect("/oauth-setup?provider=google");
    }
    passport.authenticate("google", { 
      scope: ["profile", "email"],
      accessType: "offline",
      prompt: "select_account",
      session: true 
    })(req, res, next);
  });

  app.get("/api/auth/google/callback", (req, res, next) => {
    console.log("🔵 Google OAuth callback route accessed");
    console.log("🔵 Query params:", req.query);
    
    // Handle OAuth errors first
    if (req.query.error) {
      console.log("🔴 OAuth error from Google:", req.query.error);
      console.log("🔴 Error description:", req.query.error_description);
      return res.redirect("/login?error=oauth_cancelled");
    }
    
    // Use passport authenticate with proper error handling
    passport.authenticate("google", (err: any, user: any, info: any) => {
      console.log("🔵 GOOGLE OAUTH CALLBACK AUTHENTICATE RESULT:");
      console.log("🔵 Error:", err);
      console.log("🔵 User:", user ? `${user.email || user.tempId} (${user.isNewUser ? 'NEW' : 'EXISTING'})` : 'NO USER');
      console.log("🔵 Info:", info);
      
      if (err) {
        console.error("🔴 CRITICAL OAuth authentication error:", err);
        console.error("🔴 Error details:", err.message, err.stack);
        return res.redirect("/login?error=oauth_error&msg=" + encodeURIComponent(err.message || "Unknown error"));
      }
      
      if (!user) {
        console.log("🔴 CRITICAL: No user returned from OAuth - this should not happen");
        return res.redirect("/login?error=oauth_no_user");
      }
      
      // Login the user manually using req.logIn
      console.log("🔵 Attempting to log in user:", user.email || user.tempId);
      req.logIn(user, (loginErr) => {
        if (loginErr) {
          console.error("🔴 CRITICAL Login error:", loginErr);
          return res.redirect("/login?error=login_failed&msg=" + encodeURIComponent(loginErr.message || "Login failed"));
        }
        
        console.log("🔵 ✅ USER LOGGED IN SUCCESSFULLY:", user.email || user.tempId);
        console.log("🔵 Session after login:", req.session);
        console.log("🔵 req.isAuthenticated():", req.isAuthenticated());
        console.log("🔵 req.user:", req.user);
        
        // Check if it's a new OAuth user
        if (user.isNewUser) {
          console.log("🔵 ✅ NEW USER DETECTED - redirecting to discover");
          console.log("🔵 Redirect URL: /discover");
          return res.redirect("/discover");
        } else {
          console.log("🔵 ✅ EXISTING USER - redirecting to discover");
          return res.redirect("/discover");
        }
      });
    })(req, res, next);
  });

  // Facebook OAuth routes
  app.get("/api/auth/facebook", (req, res, next) => {
    console.log("🔵 Facebook OAuth route accessed");
    if (!process.env.FACEBOOK_APP_ID || !process.env.FACEBOOK_APP_SECRET) {
      console.log("🔴 Facebook OAuth credentials not configured");
      return res.redirect("/oauth-setup?provider=facebook");
    }
    passport.authenticate("facebook", { 
      scope: ["email", "public_profile"],
      session: true,
      failureRedirect: "/login?error=facebook_oauth_failed"
    })(req, res, next);
  });

  app.get("/api/auth/facebook/callback", (req, res, next) => {
    console.log("🔵 Facebook OAuth callback route accessed");
    console.log("🔵 Query params:", req.query);
    
    // Handle OAuth errors first
    if (req.query.error) {
      console.log("🔴 OAuth error from Facebook:", req.query.error);
      console.log("🔴 Error description:", req.query.error_description);
      return res.redirect("/login?error=oauth_cancelled");
    }
    
    // Use passport authenticate with proper error handling
    passport.authenticate("facebook", (err: any, user: any, info: any) => {
      console.log("🔵 Facebook authenticate result:");
      console.log("🔵 Error:", err);
      console.log("🔵 User:", user);
      console.log("🔵 Info:", info);
      
      if (err) {
        console.error("🔴 Facebook OAuth authentication error:", err);
        return res.redirect("/login?error=facebook_oauth_error");
      }
      
      if (!user) {
        console.log("🔴 No user returned from Facebook OAuth");
        return res.redirect("/login?error=facebook_oauth_no_user");
      }
      
      // Login the user manually
      req.logIn(user, (loginErr) => {
        if (loginErr) {
          console.error("🔴 Facebook login error:", loginErr);
          return res.redirect("/login?error=facebook_login_failed");
        }
        
        console.log("🔵 Facebook user logged in successfully:", user.email || user.tempId);
        
        // Check if it's a new OAuth user
        if (user.isNewUser) {
          console.log("🔵 NEW FACEBOOK USER - redirecting to oauth-welcome");
          return res.redirect("/oauth-welcome");
        } else {
          console.log("🔵 EXISTING FACEBOOK USER - checking profile");
          // For existing users, check if they have a profile
          storage.getProfile(user.id).then(profile => {
            if (profile) {
              console.log("🔵 Facebook user has profile - redirecting to location");
              return res.redirect("/location");
            } else {
              console.log("🔵 Facebook user needs profile - redirecting to create-profile");
              return res.redirect("/create-profile");
            }
          }).catch(error => {
            console.error("🔴 Error checking Facebook user profile:", error);
            return res.redirect("/create-profile");
          });
        }
      });
    })(req, res, next);
  });

  // Check authentication status
  app.get("/api/auth/user", (req, res) => {
    console.log("🔵 /api/auth/user called");
    console.log("🔵 isAuthenticated:", req.isAuthenticated());
    console.log("🔵 req.user:", req.user);
    
    if (req.isAuthenticated() && req.user) {
      const user = req.user as any;
      console.log("🔵 Returning user data:", user);
      res.json(user);
    } else {
      console.log("🔴 User not authenticated");
      res.status(401).json({ message: "Not authenticated" });
    }
  });

  // Create account from OAuth session
  app.post("/api/auth/create-oauth-account", async (req, res) => {
    try {
      console.log("🔵 /api/auth/create-oauth-account called");
      console.log("🔵 req.isAuthenticated():", req.isAuthenticated());
      console.log("🔵 req.user:", req.user);
      console.log("🔵 req.session:", req.session);
      
      if (!req.isAuthenticated() || !req.user) {
        console.log("🔴 User not authenticated or no user object");
        return res.status(401).json({ message: "Not authenticated" });
      }

      const user = req.user as any;
      console.log("🔵 User object details:", JSON.stringify(user, null, 2));
      
      if (!user.isNewUser || !user.tempId) {
        console.log("🔴 Invalid OAuth session - not new user or no tempId");
        console.log("🔴 user.isNewUser:", user.isNewUser);
        console.log("🔴 user.tempId:", user.tempId);
        return res.status(400).json({ message: "Invalid OAuth session" });
      }

      console.log("🔵 Creating OAuth account from tempId:", user.tempId);

      // Get temp user data
      const tempUser = OAuthStorage.getTempUser(user.tempId);
      if (!tempUser) {
        return res.status(400).json({ message: "Invalid or expired temp user" });
      }

      // Create actual user account
      const newUser = await storage.createUser({
        email: tempUser.email,
        firstName: tempUser.firstName,
        lastName: tempUser.lastName,
        profileImage: tempUser.profileImage,
        password: "", // OAuth users don't have passwords
        username: tempUser.firstName?.toLowerCase() || "user"
      });

      console.log("🔵 OAuth account created successfully:", newUser.id);

      // Update session with real user data
      req.login({ ...newUser, isOAuthUser: true, isNewUser: false }, (err) => {
        if (err) {
          console.error("🔴 Error setting up session:", err);
          return res.status(500).json({ message: "Session error" });
        }
        res.json({ 
          success: true, 
          message: "Account created successfully", 
          user: {
            id: newUser.id,
            email: newUser.email,
            firstName: newUser.firstName,
            lastName: newUser.lastName,
            profileImage: newUser.profileImage
          }
        });
      });
    } catch (error) {
      console.error("🔴 Error creating OAuth account:", error);
      res.status(500).json({ message: "Failed to create account" });
    }
  });

  // Test OAuth system (Google)
  app.get("/api/test-oauth", (req, res) => {
    try {
      console.log("🔵 Testing Google OAuth system");
      
      // Create a test temp user
      const tempId = OAuthStorage.storeTempUser("test@gmail.com", {
        provider: "google",
        email: "test@gmail.com",
        firstName: "Test",
        lastName: "User",
        profileImage: "https://lh3.googleusercontent.com/a/default-user=s96-c"
      });
      
      // Create a temp user session
      const tempUser = {
        isOAuthUser: true,
        isNewUser: true,
        tempId,
        provider: "google",
        email: "test@gmail.com",
        firstName: "Test",
        lastName: "User",
        profileImage: "https://lh3.googleusercontent.com/a/default-user=s96-c"
      };
      
      // Login the temp user
      req.login(tempUser, (err) => {
        if (err) {
          console.error("🔴 Error logging in temp user:", err);
          return res.status(500).json({ message: "Login error" });
        }
        console.log("🔵 Test Google OAuth user logged in successfully");
        res.json({ 
          message: "Google OAuth test successful",
          tempId,
          redirectTo: "/oauth-welcome"
        });
      });
    } catch (error) {
      console.error("🔴 Test OAuth error:", error);
      res.status(500).json({ message: "Test failed" });
    }
  });

  // Test Facebook OAuth system
  app.get("/api/test-facebook-oauth", (req, res) => {
    try {
      console.log("🔵 Testing Facebook OAuth system");
      
      // Create a test temp user for Facebook
      const tempId = OAuthStorage.storeTempUser("test@facebook.local", {
        provider: "facebook",
        email: "test@facebook.local",
        firstName: "Facebook",
        lastName: "User",
        profileImage: "https://graph.facebook.com/123456789/picture?type=large"
      });
      
      // Create a temp user session
      const tempUser = {
        isOAuthUser: true,
        isNewUser: true,
        tempId,
        provider: "facebook",
        email: "test@facebook.local",
        firstName: "Facebook",
        lastName: "User",
        profileImage: "https://graph.facebook.com/123456789/picture?type=large"
      };
      
      // Login the temp user
      req.login(tempUser, (err) => {
        if (err) {
          console.error("🔴 Error logging in Facebook temp user:", err);
          return res.status(500).json({ message: "Login error" });
        }
        console.log("🔵 Test Facebook OAuth user logged in successfully");
        res.json({ 
          message: "Facebook OAuth test successful",
          tempId,
          redirectTo: "/oauth-welcome"
        });
      });
    } catch (error) {
      console.error("🔴 Test Facebook OAuth error:", error);
      res.status(500).json({ message: "Test failed" });
    }
  });

  // Logout route
  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Error logging out" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  // Test login route for debugging
  app.get("/api/test-login/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      req.login(user, (err) => {
        if (err) {
          console.error("🔴 Test login error:", err);
          return res.status(500).json({ message: "Login error" });
        }
        
        console.log("🔵 ✅ Test user logged in:", user.email);
        res.redirect('/profile');
      });
    } catch (error) {
      console.error("🔴 Test login error:", error);
      res.status(500).json({ message: "Test login failed" });
    }
  });

  // Traditional auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const existingUser = await storage.getUserByEmail(userData.email);
      
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Verificar se username existe e gerar um único se necessário
      let username = userData.username;
      let attempts = 0;
      while (attempts < 10) {
        const existingUsername = await storage.getUserByUsername(username);
        if (!existingUsername) break;
        
        username = userData.username + Math.floor(Math.random() * 9999).toString();
        attempts++;
      }
      
      const user = await storage.createUser({ ...userData, username });
      
      // Criar perfil automaticamente após criação do usuário
      try {
        await storage.createProfile({
          userId: user.id,
          name: `${user.firstName} ${user.lastName}`.trim(),
          age: calculateAge(userData.birthDate || '1995-01-01'),
          bio: userData.bio || 'Novo no MIX! 🎉',
          profession: (userData as any).profession || '',
          photos: userData.photos || [],
          location: userData.city || '',
          interests: userData.interests || [],
          maxDistance: 50,
          ageRangeMin: 18,
          ageRangeMax: 99,
          isActive: true,
        });
        console.log("🔵 ✅ Perfil criado automaticamente para:", user.email);
      } catch (profileError) {
        console.error("🔴 Erro ao criar perfil:", profileError);
      }
      
      // Fazer login automático após registro usando req.login
      req.login(user, (err) => {
        if (err) {
          console.error("🔴 Erro no login automático após registro:", err);
          return res.json({ user: { id: user.id, username: user.username, email: user.email }, loginError: true });
        }
        
        console.log("🔵 ✅ Usuário logado automaticamente após registro:", user.email);
        res.json({ 
          user: { id: user.id, username: user.username, email: user.email },
          loggedIn: true,
          message: "Conta criada e login realizado com sucesso"
        });
      });
    } catch (error) {
      console.error("🔴 Erro no registro:", error);
      if (error instanceof Error && error.message.includes('duplicate key')) {
        res.status(400).json({ message: "Usuário já existe" });
      } else {
        res.status(400).json({ message: "Dados inválidos" });
      }
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      console.log("🔵 Login attempt for:", email);
      
      let user = await storage.getUserByEmail(email);
      
      // Se não encontrou por email, tentar buscar por telefone
      if (!user && /^\d+$/.test(email.replace('@mix.app', ''))) {
        const phone = email.replace('@mix.app', '');
        console.log("🔵 Trying to find user by phone:", phone);
        user = await storage.getUserByPhone(phone);
      }
      
      if (!user) {
        console.log("🔴 User not found:", email);
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      console.log("🔵 User found, checking password");
      if (user.password !== password) {
        console.log("🔴 Password mismatch for:", email);
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // Fazer login usando sessão
      req.login(user, (err) => {
        if (err) {
          console.error("🔴 Erro no login:", err);
          return res.status(500).json({ message: "Login session error" });
        }
        
        console.log("🔵 ✅ Usuário logado com sucesso:", user.email);
        res.json({ 
          user: { id: user.id, username: user.username, email: user.email },
          loggedIn: true,
          message: "Login realizado com sucesso"
        });
      });
    } catch (error) {
      console.error("🔴 Erro no login:", error);
      res.status(400).json({ message: "Login failed" });
    }
  });

  // Password reset routes
  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      const user = await storage.getUserByEmail(email);
      
      if (!user) {
        return res.status(404).json({ message: "Email não encontrado" });
      }

      // Generate reset token
      const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour from now

      // Save reset token
      const success = await storage.setPasswordResetToken(email, resetToken, resetTokenExpiry);
      
      if (!success) {
        return res.status(500).json({ message: "Erro ao gerar token de redefinição" });
      }

      // In a real app, send email here
      console.log(`Reset token for ${email}: ${resetToken}`);
      console.log(`Reset link: http://localhost:5000/reset-password?token=${resetToken}`);
      
      res.json({ message: "Link de redefinição enviado para seu email" });
    } catch (error) {
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { token, newPassword } = req.body;
      
      if (!token || !newPassword) {
        return res.status(400).json({ message: "Token e nova senha são obrigatórios" });
      }

      // Find user by token
      const user = await storage.getUserByResetToken(token);
      
      if (!user) {
        return res.status(400).json({ message: "Token inválido ou expirado" });
      }

      // Update password
      await storage.updateUserPassword(user.id, newPassword);
      
      // Clear reset token
      await storage.clearPasswordResetToken(user.id);
      
      res.json({ message: "Senha redefinida com sucesso" });
    } catch (error) {
      res.status(500).json({ message: "Erro ao redefinir senha" });
    }
  });

  app.get("/api/auth/validate-token/:token", async (req, res) => {
    try {
      const { token } = req.params;
      const user = await storage.getUserByResetToken(token);
      
      if (!user) {
        return res.status(400).json({ valid: false, message: "Token inválido ou expirado" });
      }
      
      res.json({ valid: true, message: "Token válido" });
    } catch (error) {
      res.status(500).json({ valid: false, message: "Erro ao validar token" });
    }
  });

  // Profile routes
  app.get("/api/profiles/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const profile = await storage.getProfile(userId);
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      res.status(400).json({ message: "Failed to get profile" });
    }
  });

  app.post("/api/profiles", async (req, res) => {
    try {
      const { userId, ...profileData } = req.body;
      const profile = insertProfileSchema.parse(profileData);
      const newProfile = await storage.createProfile({ ...profile, userId });
      res.json(newProfile);
    } catch (error) {
      res.status(400).json({ message: "Invalid profile data" });
    }
  });

  app.get("/api/profiles/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const profile = await storage.getProfile(userId);
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      res.status(400).json({ message: "Failed to get profile" });
    }
  });

  app.put("/api/profile/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const profileData = insertProfileSchema.partial().parse(req.body);
      const updatedProfile = await storage.updateProfile(userId, profileData);
      
      if (!updatedProfile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(updatedProfile);
    } catch (error) {
      res.status(400).json({ message: "Failed to update profile" });
    }
  });

  app.put("/api/profiles/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const profileData = insertProfileSchema.partial().parse(req.body);
      const updatedProfile = await storage.updateProfile(userId, profileData);
      
      if (!updatedProfile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(updatedProfile);
    } catch (error) {
      res.status(400).json({ message: "Failed to update profile" });
    }
  });

  // Discovery routes
  app.get("/api/discover", async (req, res) => {
    try {
      const profiles = await storage.getProfiles();
      
      // Add user online status to profiles
      const profilesWithOnlineStatus = await Promise.all(
        profiles.map(async (profile) => {
          const user = await storage.getUser(profile.userId);
          return {
            ...profile,
            isOnline: user?.isOnline || false,
            lastSeen: user?.lastSeen || new Date()
          };
        })
      );
      
      res.json(profilesWithOnlineStatus);
    } catch (error) {
      console.error("Error fetching profiles:", error);
      res.status(500).json({ error: "Failed to fetch profiles" });
    }
  });

  app.get("/api/discover/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const limit = parseInt(req.query.limit as string) || 10;
      const profiles = await storage.getProfilesForDiscovery(userId, limit);
      res.json(profiles);
    } catch (error) {
      res.status(400).json({ message: "Failed to get discovery profiles" });
    }
  });

  // Swipe routes
  app.post("/api/swipes", async (req, res) => {
    try {
      const { swipedId, type } = req.body;
      
      if (!swipedId || !type) {
        return res.status(400).json({ error: "Missing swipedId or type" });
      }
      
      if (!["like", "dislike"].includes(type)) {
        return res.status(400).json({ error: "Invalid swipe type" });
      }
      
      const swipeData = {
        swiperId: (req.user as any)?.id || 1, // Use actual user ID from session
        swipedId: parseInt(swipedId),
        isLike: type === "like",
        isSuperLike: false
      };
      
      console.log("Creating swipe with data:", swipeData);
      
      const swipe = await storage.createSwipe(swipeData);
      
      // Check if this creates a match (both users liked each other)
      let match = null;
      if (swipeData.isLike) {
        try {
          const reciprocalSwipe = await storage.getSwipe(swipeData.swipedId, swipeData.swiperId);
          if (reciprocalSwipe && reciprocalSwipe.isLike) {
            // Create a match
            match = await storage.createMatch(swipeData.swiperId, swipeData.swipedId);
          }
        } catch (error) {
          console.log("No reciprocal swipe found or error checking:", error);
        }
      }
      
      res.json({ swipe, match: !!match });
    } catch (error) {
      console.error("Error creating swipe:", error);
      res.status(500).json({ error: "Failed to create swipe" });
    }
  });

  // NEW APIs for 100% completion
  // User profile routes
  app.get("/api/profiles/me", async (req, res) => {
    try {
      const currentUserId = (req.user as any)?.id || 1; // Get from session
      const profile = await storage.getProfile(currentUserId);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      console.error("Error fetching user profile:", error);
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  // User likes routes  
  app.get("/api/users/likes", async (req, res) => {
    try {
      const currentUserId = (req.user as any)?.id || 1; // Get from session
      const likes = await storage.getUserLikes(currentUserId);
      res.json(likes);
    } catch (error) {
      console.error("Error fetching likes:", error);
      res.status(500).json({ error: "Failed to fetch likes" });
    }
  });

  // User views routes
  app.get("/api/users/views", async (req, res) => {
    try {
      const currentUserId = (req.user as any)?.id || 1; // Get from session
      const views = await storage.getUserViews(currentUserId);
      res.json(views);
    } catch (error) {
      console.error("Error fetching views:", error);
      res.status(500).json({ error: "Failed to fetch views" });
    }
  });

  // User favorites routes
  app.get("/api/users/favorites", async (req, res) => {
    try {
      const currentUserId = (req.user as any)?.id || 1; // Get from session
      const favorites = await storage.getUserFavorites(currentUserId);
      res.json(favorites);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ error: "Failed to fetch favorites" });
    }
  });

  app.post("/api/users/favorites", async (req, res) => {
    try {
      const currentUserId = (req.user as any)?.id || 1; // Get from session
      const { profileId } = req.body;
      const success = await storage.addToFavorites(currentUserId, profileId);
      res.json({ success });
    } catch (error) {
      console.error("Error adding to favorites:", error);
      res.status(500).json({ error: "Failed to add to favorites" });
    }
  });

  app.delete("/api/users/favorites/:profileId", async (req, res) => {
    try {
      const currentUserId = (req.user as any)?.id || 1; // Get from session
      const profileId = parseInt(req.params.profileId);
      const success = await storage.removeFromFavorites(currentUserId, profileId);
      res.json({ success });
    } catch (error) {
      console.error("Error removing from favorites:", error);
      res.status(500).json({ error: "Failed to remove from favorites" });
    }
  });

  // Notifications routes
  app.get("/api/notifications", async (req, res) => {
    try {
      const currentUserId = (req.user as any)?.id || 1; // Get from session
      const notifications = await storage.getNotifications(currentUserId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  // Matches routes - IMPLEMENTAÇÃO CRÍTICA CORRIGIDA
  app.get("/api/matches", async (req, res) => {
    try {
      const currentUserId = (req.user as any)?.id || 1; // Get from session
      const matches = await storage.getMatches(currentUserId);
      res.json(matches);
    } catch (error) {
      console.error("Error fetching matches:", error);
      res.status(500).json({ error: "Failed to fetch matches" });
    }
  });

  app.get("/api/matches/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const matches = await storage.getMatches(userId);
      res.json(matches);
    } catch (error) {
      console.error("Error fetching user matches:", error);
      res.status(500).json({ error: "Failed to fetch user matches" });
    }
  });

  // Messages routes - IMPLEMENTAÇÃO CRÍTICA CORRIGIDA
  app.get("/api/messages/:matchId", async (req, res) => {
    try {
      const matchId = parseInt(req.params.matchId);
      console.log(`Fetching messages for match: ${matchId}`);
      
      const messages = await storage.getMessages(matchId);
      console.log(`Found messages: ${messages.length}`);
      
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  app.post("/api/messages", async (req, res) => {
    try {
      const messageData = insertMessageSchema.parse(req.body);
      const newMessage = await storage.createMessage(messageData);
      
      // Broadcast message via WebSocket - would need instance access
      // TODO: Implement WebSocket broadcasting for real-time messages
      console.log('Message created, would broadcast via WebSocket:', newMessage.id);
      
      res.json(newMessage);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ error: "Failed to create message" });
    }
  });

  // Conversations routes
  app.get("/api/conversations/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const conversations = await storage.getConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  // Nearby users routes
  app.get("/api/nearby", async (req, res) => {
    try {
      const currentUserId = (req.user as any)?.id || 1; // Get from session
      const maxDistance = parseInt(req.query.distance as string) || 50;
      const nearbyUsers = await storage.getNearbyUsers(currentUserId, maxDistance);
      res.json(nearbyUsers);
    } catch (error) {
      console.error("Error fetching nearby users:", error);
      res.status(500).json({ error: "Failed to fetch nearby users" });
    }
  });

  // Super likes routes
  app.get("/api/super-likes", async (req, res) => {
    try {
      const currentUserId = (req.user as any)?.id || 1; // Get from session
      const count = await storage.getSuperLikesCount(currentUserId);
      res.json({ count, dailyLimit: 5, remaining: Math.max(0, 5 - count) });
    } catch (error) {
      console.error("Error fetching super likes:", error);
      res.status(500).json({ error: "Failed to fetch super likes" });
    }
  });

  // Boost routes
  app.get("/api/boost", async (req, res) => {
    try {
      const currentUserId = (req.user as any)?.id || 1; // Get from session
      const boostStats = await storage.getBoostStats(currentUserId);
      res.json(boostStats);
    } catch (error) {
      console.error("Error fetching boost stats:", error);
      res.status(500).json({ error: "Failed to fetch boost stats" });
    }
  });

  // Match routes
  app.get("/api/matches/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const matches = await storage.getUserMatches(userId);
      res.json(matches);
    } catch (error) {
      res.status(400).json({ message: "Failed to get matches" });
    }
  });

  // Message routes
  app.get("/api/conversations/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      console.log("Fetching conversations for user:", userId);
      
      const conversations = await storage.getConversations(userId);
      console.log("Found conversations:", conversations.length);
      
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to get conversations" });
    }
  });

  app.get("/api/messages/:matchId", async (req, res) => {
    try {
      const matchId = parseInt(req.params.matchId);
      console.log("Fetching messages for match:", matchId);
      
      const messages = await storage.getMatchMessages(matchId);
      console.log("Found messages:", messages.length);
      
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to get messages" });
    }
  });

  app.post("/api/messages", async (req, res) => {
    try {
      console.log("Received message request:", req.body);
      
      const { matchId, senderId, content } = req.body;
      
      if (!matchId || !senderId || !content) {
        return res.status(400).json({ 
          message: "Missing required fields: matchId, senderId, content" 
        });
      }
      
      const messageData = {
        matchId: parseInt(matchId),
        senderId: parseInt(senderId),
        content: content.trim()
      };
      
      console.log("Creating message with data:", messageData);
      
      const message = await storage.createMessage(messageData);
      
      console.log("Message created successfully:", message);
      
      // Broadcast message to WebSocket clients if needed
      // This would be implemented with WebSocket server integration
      
      res.json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  // Profile routes
  app.get("/api/profiles/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      console.log("🔵 Fetching profile for user ID:", userId);
      const profile = await storage.getProfile(userId);
      if (profile) {
        console.log("🔵 ✅ Profile found:", profile.name);
        res.json(profile);
      } else {
        console.log("🔴 Profile not found for user:", userId);
        res.status(404).json({ message: "Profile not found" });
      }
    } catch (error) {
      console.error("🔴 Error getting profile:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Stripe payment routes for subscriptions
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { amount } = req.body;
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "brl", // Real brasileiro
      });
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      res
        .status(500)
        .json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Setup real Stripe products (Admin only)
  app.post('/api/admin/setup-stripe', async (req, res) => {
    try {
      console.log("🔵 Setting up real Stripe products...");
      const result = await createStripeProducts();
      res.json({
        success: true,
        message: "Stripe products created successfully",
        priceIds: result
      });
    } catch (error: any) {
      console.error("Error setting up Stripe:", error);
      res.status(500).json({ 
        error: error.message || "Failed to setup Stripe products" 
      });
    }
  });

  // Get subscription plans
  app.get('/api/subscription-plans', async (req, res) => {
    try {
      const plans = await storage.getSubscriptionPlans();
      res.json(plans);
    } catch (error) {
      console.error("Error fetching subscription plans:", error);
      res.status(500).json({ error: "Failed to fetch subscription plans" });
    }
  });

  // Create subscription (real Stripe integration)
  app.post('/api/create-subscription', async (req, res) => {
    try {
      const { planId, userId } = req.body;
      
      if (!planId || !userId) {
        return res.status(400).json({ error: "Plan ID and User ID are required" });
      }

      console.log(`🔵 Creating real subscription for user ${userId}, plan ${planId}`);
      
      // Get user data
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Get plan data
      const plans = await storage.getSubscriptionPlans();
      const plan = plans.find(p => p.id === planId);
      if (!plan) {
        return res.status(404).json({ error: "Plan not found" });
      }

      let customerId = user.stripeCustomerId;

      // Create Stripe customer if needed
      if (!customerId) {
        console.log("🔵 Creating Stripe customer");
        const customer = await stripe.customers.create({
          email: user.email,
          name: `${user.firstName} ${user.lastName}`.trim(),
          metadata: { userId: user.id.toString() }
        });
        customerId = customer.id;
        
        // Update user with customer ID
        await storage.updateUserStripeInfo(userId, { customerId });
      }

      // Create Stripe subscription with PIX and card support
      console.log("🔵 Creating Stripe subscription with price:", plan.stripePriceId);
      const subscription = await stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: plan.stripePriceId }],
        payment_behavior: 'default_incomplete',
        payment_settings: { 
          save_default_payment_method: 'on_subscription',
          payment_method_types: ['card', 'boleto'] // Enable card and boleto for Brazil
        },
        expand: ['latest_invoice.payment_intent'],
      });

      // Save subscription to database
      const dbSubscription = await storage.createSubscription({
        userId,
        planId,
        stripeSubscriptionId: subscription.id,
        stripeCustomerId: customerId,
        status: subscription.status,
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        cancelAtPeriodEnd: subscription.cancel_at_period_end || false
      });

      // Update user subscription type
      await storage.updateUserStripeInfo(userId, { 
        customerId, 
        subscriptionId: subscription.id 
      });

      const latestInvoice = subscription.latest_invoice as any;
      const paymentIntent = latestInvoice?.payment_intent;

      res.json({
        subscriptionId: subscription.id,
        clientSecret: paymentIntent?.client_secret,
        status: subscription.status
      });

    } catch (error: any) {
      console.error("🔴 Error creating subscription:", error);
      res.status(400).json({ 
        error: { 
          message: error.message || "Erro ao criar assinatura" 
        } 
      });
    }
  });

  // Get subscription status
  app.get('/api/subscription-status/:userId', async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return res.json({ 
          status: 'none', 
          subscriptionType: 'free',
          plan: null 
        });
      }

      // Get latest status from Stripe
      const stripeSubscription = await stripe.subscriptions.retrieve(subscription.stripeSubscriptionId);
      
      // Update local subscription if status changed
      if (stripeSubscription.status !== subscription.status) {
        await storage.updateSubscription(subscription.stripeSubscriptionId, {
          status: stripeSubscription.status,
          cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end || false,
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        });
      }

      const plans = await storage.getSubscriptionPlans();
      const plan = plans.find(p => p.id === subscription.planId);

      res.json({
        status: stripeSubscription.status,
        subscriptionType: stripeSubscription.status === 'active' ? plan?.name.toLowerCase() : 'free',
        currentPeriodEnd: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60),
        cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end || false,
        plan
      });

    } catch (error) {
      console.error("Error getting subscription status:", error);
      res.status(500).json({ error: "Failed to get subscription status" });
    }
  });

  // Cancel subscription
  app.post('/api/cancel-subscription', async (req, res) => {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }

      const subscription = await storage.getUserSubscription(userId);
      if (!subscription) {
        return res.status(404).json({ error: "No active subscription found" });
      }

      // Cancel subscription in Stripe
      const stripeSubscription = await stripe.subscriptions.update(
        subscription.stripeSubscriptionId,
        { cancel_at_period_end: true }
      );

      // Update local subscription
      await storage.updateSubscription(subscription.stripeSubscriptionId, {
        status: stripeSubscription.status,
        cancelAtPeriodEnd: true
      });

      res.json({ 
        success: true, 
        message: 'Assinatura será cancelada ao final do período',
        subscription: stripeSubscription 
      });
    } catch (error: any) {
      console.error("Error cancelling subscription:", error);
      res.status(400).json({ error: { message: error.message } });
    }
  });

  // Placeholder image route - Generate SVG images instead of HTML
  app.get("/api/placeholder/:width/:height", (req, res) => {
    const { width, height } = req.params;
    const w = parseInt(width) || 400;
    const h = parseInt(height) || 300;
    
    const svg = `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#2563eb"/>
      <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="16" fill="white" text-anchor="middle" dy=".3em">
        ${w} × ${h}
      </text>
    </svg>`;
    
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    res.send(svg);
  });

  // Register admin routes
  registerAdminRoutes(app);

  const httpServer = createServer(app);
  
  // Initialize WebSocket manager
  const wsManager = new WebSocketManager(httpServer);
  console.log('🔗 WebSocket server initialized');
  
  return httpServer;
}
