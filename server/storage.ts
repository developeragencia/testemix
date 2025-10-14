import { eq, and, gt, sql } from "drizzle-orm";
import { db } from "./db";
import { users, profiles, swipes, matches, messages, subscriptionPlans, subscriptions, payments } from "@shared/schema";
import type { 
  User, Profile, Swipe, Match, Message, SubscriptionPlan, Subscription, Payment,
  InsertUser, InsertProfile, InsertSwipe, InsertMessage, InsertSubscriptionPlan, 
  InsertSubscription, InsertPayment 
} from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPassword(userId: number, password: string): Promise<void>;
  setPasswordResetToken(email: string, token: string, expiry: Date): Promise<boolean>;
  getUserByResetToken(token: string): Promise<User | undefined>;
  clearPasswordResetToken(userId: number): Promise<void>;
  checkDailyLikeLimit(userId: number): Promise<boolean>;
  incrementDailyLikes(userId: number): Promise<void>;
  updateUserStripeInfo(userId: number, stripeInfo: { customerId?: string; subscriptionId?: string | null }): Promise<void>;
  
  // Subscription methods
  getSubscriptionPlans(): Promise<SubscriptionPlan[]>;
  createSubscriptionPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan>;
  getUserSubscription(userId: number): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  updateSubscription(subscriptionId: string, updates: Partial<InsertSubscription>): Promise<Subscription | undefined>;
  cancelSubscription(subscriptionId: string): Promise<void>;
  
  // Payment methods
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPaymentByStripeId(stripePaymentIntentId: string): Promise<Payment | undefined>;
  getUserPayments(userId: number): Promise<Payment[]>;
  
  // Profile methods
  getProfile(userId: number): Promise<Profile | undefined>;
  getProfiles(): Promise<Profile[]>;
  getProfilesForDiscovery(userId: number, limit: number): Promise<Profile[]>;
  createProfile(profile: InsertProfile & { userId: number }): Promise<Profile>;
  updateProfile(userId: number, profile: Partial<InsertProfile>): Promise<Profile | undefined>;
  
  // Swipe methods
  createSwipe(swipe: InsertSwipe): Promise<Swipe>;
  getSwipe(swiperId: number, swipedId: number): Promise<Swipe | undefined>;
  
  // Match methods
  createMatch(user1Id: number, user2Id: number): Promise<Match>;
  getUserMatches(userId: number): Promise<(Match & { profile: Profile })[]>;
  
  // Message methods
  createMessage(message: InsertMessage): Promise<Message>;
  getMatchMessages(matchId: number): Promise<Message[]>;
  getConversations(userId: number): Promise<{ match: Match; lastMessage: Message | null; profile: Profile }[]>;
  
  // Additional methods for 100% completion
  getUserLikes(userId: number): Promise<(Swipe & { profile: Profile })[]>;
  getUserViews(userId: number): Promise<Profile[]>;
  getUserFavorites(userId: number): Promise<Profile[]>;
  addToFavorites(userId: number, profileId: number): Promise<boolean>;
  removeFromFavorites(userId: number, profileId: number): Promise<boolean>;
  getNotifications(userId: number): Promise<any[]>;
  getNearbyUsers(userId: number, maxDistance: number): Promise<Profile[]>;
  getSuperLikesCount(userId: number): Promise<number>;
  getBoostStats(userId: number): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  constructor() {
    // Database schema is now ready - seed data after delay to ensure tables exist
    setTimeout(() => this.seedData(), 5000);
  }

  // Subscription methods
  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    try {
      return await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.isActive, true));
    } catch (error) {
      console.error('Error getting subscription plans:', error);
      return [];
    }
  }

  async createSubscriptionPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan> {
    const [newPlan] = await db.insert(subscriptionPlans).values(plan).returning();
    return newPlan;
  }

  async getUserSubscription(userId: number): Promise<Subscription | undefined> {
    try {
      const [subscription] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId))
        .orderBy(sql`${subscriptions.createdAt} DESC`)
        .limit(1);
      return subscription;
    } catch (error) {
      console.error('Error getting user subscription:', error);
      return undefined;
    }
  }

  async createSubscription(subscription: InsertSubscription): Promise<Subscription> {
    const [newSubscription] = await db.insert(subscriptions).values(subscription).returning();
    return newSubscription;
  }

  async updateSubscription(subscriptionId: string, updates: Partial<InsertSubscription>): Promise<Subscription | undefined> {
    try {
      const [updated] = await db
        .update(subscriptions)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(subscriptions.stripeSubscriptionId, subscriptionId))
        .returning();
      return updated;
    } catch (error) {
      console.error('Error updating subscription:', error);
      return undefined;
    }
  }

  async cancelSubscription(subscriptionId: string): Promise<void> {
    await db
      .update(subscriptions)
      .set({ 
        status: 'canceled',
        canceledAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(subscriptions.stripeSubscriptionId, subscriptionId));
  }

  // Payment methods
  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db.insert(payments).values(payment).returning();
    return newPayment;
  }

  async getPaymentByStripeId(stripePaymentIntentId: string): Promise<Payment | undefined> {
    try {
      const [payment] = await db
        .select()
        .from(payments)
        .where(eq(payments.stripePaymentIntentId, stripePaymentIntentId));
      return payment;
    } catch (error) {
      console.error('Error getting payment by Stripe ID:', error);
      return undefined;
    }
  }

  async getUserPayments(userId: number): Promise<Payment[]> {
    try {
      return await db
        .select()
        .from(payments)
        .where(eq(payments.userId, userId))
        .orderBy(sql`${payments.createdAt} DESC`);
    } catch (error) {
      console.error('Error getting user payments:', error);
      return [];
    }
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    try {
      const [user] = await db.select().from(users).where(eq(users.id, id));
      return user;
    } catch (error) {
      console.error('Error getting user:', error);
      return undefined;
    }
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    try {
      const [user] = await db.select().from(users).where(eq(users.email, email));
      return user;
    } catch (error) {
      console.error('Error getting user by email:', error);
      return undefined;
    }
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    try {
      const [user] = await db.select().from(users).where(eq(users.phone, phone));
      return user;
    } catch (error) {
      console.error('Error getting user by phone:', error);
      return undefined;
    }
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    try {
      const [user] = await db.select().from(users).where(eq(users.username, username));
      return user;
    } catch (error) {
      console.error('Error getting user by username:', error);
      return undefined;
    }
  }

  async createUser(user: InsertUser): Promise<User> {
    try {
      const [newUser] = await db.insert(users).values(user).returning();
      return newUser;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async updateUserPassword(userId: number, password: string): Promise<void> {
    try {
      await db.update(users).set({ password }).where(eq(users.id, userId));
    } catch (error) {
      console.error('Error updating user password:', error);
      throw error;
    }
  }

  async setPasswordResetToken(email: string, token: string, expiry: Date): Promise<boolean> {
    try {
      await db.update(users)
        .set({ resetToken: token, resetTokenExpiry: expiry })
        .where(eq(users.email, email));
      return true;
    } catch (error) {
      console.error('Error setting password reset token:', error);
      return false;
    }
  }

  async getUserByResetToken(token: string): Promise<User | undefined> {
    try {
      const [user] = await db.select().from(users)
        .where(and(eq(users.resetToken, token), gt(users.resetTokenExpiry, new Date())));
      return user;
    } catch (error) {
      console.error('Error getting user by reset token:', error);
      return undefined;
    }
  }

  async clearPasswordResetToken(userId: number): Promise<void> {
    try {
      await db.update(users)
        .set({ resetToken: null, resetTokenExpiry: null })
        .where(eq(users.id, userId));
    } catch (error) {
      console.error('Error clearing password reset token:', error);
    }
  }

  async checkDailyLikeLimit(userId: number): Promise<boolean> {
    try {
      const [user] = await db.select().from(users).where(eq(users.id, userId));
      if (!user) return false;
      
      const now = new Date();
      const lastReset = user.lastLikeReset;
      if (lastReset && now.getDate() !== lastReset.getDate()) {
        await db.update(users)
          .set({ dailyLikes: 0, lastLikeReset: now })
          .where(eq(users.id, userId));
        return true;
      }
      
      const limit = user.subscriptionType === 'free' ? 10 : 999;
      return user.dailyLikes < limit;
    } catch (error) {
      console.error('Error checking daily like limit:', error);
      return false;
    }
  }

  async incrementDailyLikes(userId: number): Promise<void> {
    try {
      await db.update(users)
        .set({ dailyLikes: sql`${users.dailyLikes} + 1` })
        .where(eq(users.id, userId));
    } catch (error) {
      console.error('Error incrementing daily likes:', error);
    }
  }

  async updateUserStripeInfo(userId: number, stripeInfo: { customerId?: string; subscriptionId?: string | null }): Promise<void> {
    try {
      const updateData: any = {};
      if (stripeInfo.customerId !== undefined) {
        updateData.stripeCustomerId = stripeInfo.customerId;
      }
      if (stripeInfo.subscriptionId !== undefined) {
        updateData.stripeSubscriptionId = stripeInfo.subscriptionId;
      }
      
      await db.update(users)
        .set(updateData)
        .where(eq(users.id, userId));
    } catch (error) {
      console.error('Error updating user Stripe info:', error);
      throw error;
    }
  }

  // Profile methods
  async getProfile(userId: number): Promise<Profile | undefined> {
    try {
      const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
      return profile;
    } catch (error) {
      console.error('Error getting profile:', error);
      return undefined;
    }
  }

  async getProfiles(): Promise<Profile[]> {
    try {
      return await db.select().from(profiles);
    } catch (error) {
      console.error('Error getting profiles:', error);
      return [];
    }
  }

  async getProfilesForDiscovery(userId: number, limit: number): Promise<Profile[]> {
    try {
      return await db.select().from(profiles)
        .where(sql`${profiles.userId} != ${userId}`)
        .limit(limit);
    } catch (error) {
      console.error('Error getting profiles for discovery:', error);
      return [];
    }
  }

  async createProfile(profile: InsertProfile & { userId: number }): Promise<Profile> {
    try {
      const [newProfile] = await db.insert(profiles).values(profile).returning();
      return newProfile;
    } catch (error) {
      console.error('Error creating profile:', error);
      throw error;
    }
  }

  async updateProfile(userId: number, profile: Partial<InsertProfile>): Promise<Profile | undefined> {
    try {
      const [updated] = await db.update(profiles)
        .set(profile)
        .where(eq(profiles.userId, userId))
        .returning();
      return updated;
    } catch (error) {
      console.error('Error updating profile:', error);
      return undefined;
    }
  }

  // Swipe methods
  async createSwipe(swipe: InsertSwipe): Promise<Swipe> {
    try {
      const [newSwipe] = await db.insert(swipes).values(swipe).returning();
      
      // Check for mutual like to create match
      if (swipe.isLike) {
        const [reverseSwipe] = await db.select().from(swipes)
          .where(and(
            eq(swipes.swiperId, swipe.swipedId),
            eq(swipes.swipedId, swipe.swiperId),
            eq(swipes.isLike, true)
          ));
        
        if (reverseSwipe) {
          await this.createMatch(swipe.swiperId, swipe.swipedId);
        }
      }
      
      return newSwipe;
    } catch (error) {
      console.error('Error creating swipe:', error);
      throw error;
    }
  }

  async getSwipe(swiperId: number, swipedId: number): Promise<Swipe | undefined> {
    try {
      const [swipe] = await db.select().from(swipes)
        .where(and(eq(swipes.swiperId, swiperId), eq(swipes.swipedId, swipedId)));
      return swipe;
    } catch (error) {
      console.error('Error getting swipe:', error);
      return undefined;
    }
  }

  // Match methods
  async createMatch(user1Id: number, user2Id: number): Promise<Match> {
    try {
      const [newMatch] = await db.insert(matches).values({ user1Id, user2Id }).returning();
      return newMatch;
    } catch (error) {
      console.error('Error creating match:', error);
      throw error;
    }
  }

  async getMatches(userId: number): Promise<(Match & { profile: Profile })[]> {
    try {
      const userMatches = await db.select().from(matches)
        .where(sql`${matches.user1Id} = ${userId} OR ${matches.user2Id} = ${userId}`);
      
      const result = [];
      for (const match of userMatches) {
        const otherUserId = match.user1Id === userId ? match.user2Id : match.user1Id;
        const [profile] = await db.select().from(profiles).where(eq(profiles.userId, otherUserId));
        if (profile) {
          result.push({ ...match, profile });
        }
      }
      return result;
    } catch (error) {
      console.error('Error getting matches:', error);
      return [];
    }
  }

  async getUserMatches(userId: number): Promise<(Match & { profile: Profile })[]> {
    try {
      const userMatches = await db.select().from(matches)
        .where(sql`${matches.user1Id} = ${userId} OR ${matches.user2Id} = ${userId}`);
      
      const result = [];
      for (const match of userMatches) {
        const otherUserId = match.user1Id === userId ? match.user2Id : match.user1Id;
        const [profile] = await db.select().from(profiles).where(eq(profiles.userId, otherUserId));
        if (profile) {
          result.push({ ...match, profile });
        }
      }
      return result;
    } catch (error) {
      console.error('Error getting user matches:', error);
      return [];
    }
  }

  // Message methods
  async createMessage(message: InsertMessage): Promise<Message> {
    try {
      const [newMessage] = await db.insert(messages).values(message).returning();
      return newMessage;
    } catch (error) {
      console.error('Error creating message:', error);
      throw error;
    }
  }

  async getMessages(matchId: number): Promise<Message[]> {
    try {
      return await db.select().from(messages)
        .where(eq(messages.matchId, matchId))
        .orderBy(messages.createdAt);
    } catch (error) {
      console.error('Error getting messages:', error);
      return [];
    }
  }

  async getMatchMessages(matchId: number): Promise<Message[]> {
    try {
      return await db.select().from(messages)
        .where(eq(messages.matchId, matchId))
        .orderBy(messages.createdAt);
    } catch (error) {
      console.error('Error getting match messages:', error);
      return [];
    }
  }

  async getConversations(userId: number): Promise<{ match: Match; lastMessage: Message | null; profile: Profile }[]> {
    try {
      const userMatches = await this.getUserMatches(userId);
      
      const result = [];
      for (const match of userMatches) {
        const matchMessages = await db.select().from(messages)
          .where(eq(messages.matchId, match.id))
          .orderBy(sql`${messages.createdAt} DESC`)
          .limit(1);
        
        result.push({
          match,
          lastMessage: matchMessages[0] || null,
          profile: match.profile,
        });
      }
      return result;
    } catch (error) {
      console.error('Error getting conversations:', error);
      return [];
    }
  }

  // Additional methods for 100% completion
  async getUserLikes(userId: number): Promise<(Swipe & { profile: Profile })[]> {
    try {
      const userSwipes = await db.select().from(swipes)
        .where(and(eq(swipes.swipedId, userId), eq(swipes.isLike, true)));
      
      const result = [];
      for (const swipe of userSwipes) {
        const [profile] = await db.select().from(profiles).where(eq(profiles.userId, swipe.swiperId));
        if (profile) {
          result.push({ ...swipe, profile });
        }
      }
      return result;
    } catch (error) {
      console.error('Error getting user likes:', error);
      return [];
    }
  }

  async getUserViews(userId: number): Promise<Profile[]> {
    // This would need a views table in real implementation
    return [];
  }

  async getUserFavorites(userId: number): Promise<Profile[]> {
    // This would need a favorites table in real implementation
    return [];
  }

  async addToFavorites(userId: number, profileId: number): Promise<boolean> {
    // This would need a favorites table in real implementation
    return true;
  }

  async removeFromFavorites(userId: number, profileId: number): Promise<boolean> {
    // This would need a favorites table in real implementation
    return true;
  }

  async getNotifications(userId: number): Promise<any[]> {
    // Simulated notifications
    return [];
  }

  async getNearbyUsers(userId: number, maxDistance: number): Promise<Profile[]> {
    try {
      return await db.select().from(profiles)
        .where(sql`${profiles.userId} != ${userId}`)
        .limit(10);
    } catch (error) {
      console.error('Error getting nearby users:', error);
      return [];
    }
  }

  async getSuperLikesCount(userId: number): Promise<number> {
    try {
      const result = await db.select({ count: sql`count(*)` }).from(swipes)
        .where(and(eq(swipes.swiperId, userId), eq(swipes.isSuperLike, true)));
      return Number(result[0].count) || 0;
    } catch (error) {
      console.error('Error getting super likes count:', error);
      return 0;
    }
  }

  async getBoostStats(userId: number): Promise<any> {
    return { views: 0, likes: 0, matches: 0 };
  }

  // Seed subscription plans
  private async seedSubscriptionPlans() {
    try {
      const existingPlans = await db.select().from(subscriptionPlans).limit(1);
      if (existingPlans.length > 0) {
        return; // Plans already exist
      }

      console.log("🔵 Creating subscription plans...");

      const plans = [
        {
          name: "Premium",
          stripePriceId: "price_1234567890premium", // Substituir pelo ID real do Stripe
          price: 2990, // R$ 29,90 em centavos
          currency: "brl",
          interval: "month",
          features: JSON.stringify({
            unlimitedLikes: true,
            superLikes: 5,
            boost: 1,
            seeWhoLikedYou: true,
            advancedFilters: true,
            noAds: true
          }),
          isActive: true
        },
        {
          name: "VIP",
          stripePriceId: "price_1234567890vip", // Substituir pelo ID real do Stripe
          price: 4990, // R$ 49,90 em centavos
          currency: "brl",
          interval: "month",
          features: JSON.stringify({
            unlimitedLikes: true,
            superLikes: 20,
            boost: 5,
            seeWhoLikedYou: true,
            advancedFilters: true,
            noAds: true,
            prioritySupport: true,
            exclusiveFeatures: true
          }),
          isActive: true
        }
      ];

      for (const plan of plans) {
        await db.insert(subscriptionPlans).values(plan);
      }

      console.log("✅ Subscription plans created successfully");
    } catch (error) {
      console.error("❌ Error creating subscription plans:", error);
    }
  }

  // Seed data method
  private async seedData() {
    try {
      console.log("🔵 Checking if database needs seeding...");
      
      // Always ensure subscription plans exist
      await this.seedSubscriptionPlans();
      
      const existingUsers = await db.select().from(users).limit(1);
      if (existingUsers.length > 0) {
        console.log("Database already seeded, skipping user data");
        return;
      }

      console.log("🔵 Seeding database with initial data...");

      // Create users
      const userData = [
        {
          username: "alex_developer",
          email: "alex@example.com",
          password: "123456",
          firstName: "Alex",
          lastName: "Developer",
          subscriptionType: "free",
          dailyLikes: 0,
          lastLikeReset: new Date(),
          isOnline: false,
          lastSeen: new Date(),
        },
        {
          username: "ana_silva",
          email: "ana@example.com",
          password: "123456",
          firstName: "Ana",
          lastName: "Silva",
          subscriptionType: "premium",
          dailyLikes: 0,
          lastLikeReset: new Date(),
          isOnline: true,
          lastSeen: new Date(),
        },
      ];

      for (const user of userData) {
        await db.insert(users).values(user);
      }

      console.log("✅ Database seeded successfully");
    } catch (error) {
      console.error("❌ Error seeding database:", error);
    }
  }
}

// Use DatabaseStorage now that schema is configured
export const storage = new DatabaseStorage();