import Stripe from "stripe";
import { storage } from "./storage";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-06-30.basil",
});

export async function createStripeProducts() {
  console.log("🔵 Creating real Stripe products and prices...");
  
  try {
    // Create Premium Product
    const premiumProduct = await stripe.products.create({
      name: 'MIX Premium',
      description: 'Plano Premium do MIX Dating App - Likes ilimitados, Super Likes e mais!',
      metadata: {
        app: 'mix-dating',
        plan: 'premium'
      }
    });

    const premiumPrice = await stripe.prices.create({
      product: premiumProduct.id,
      unit_amount: 2990, // R$ 29,90 em centavos
      currency: 'brl',
      recurring: {
        interval: 'month',
      },
      metadata: {
        plan: 'premium'
      }
    });

    // Create VIP Product
    const vipProduct = await stripe.products.create({
      name: 'MIX VIP',
      description: 'Plano VIP do MIX Dating App - Todos os recursos Premium + Suporte prioritário e recursos exclusivos!',
      metadata: {
        app: 'mix-dating',
        plan: 'vip'
      }
    });

    const vipPrice = await stripe.prices.create({
      product: vipProduct.id,
      unit_amount: 4990, // R$ 49,90 em centavos
      currency: 'brl',
      recurring: {
        interval: 'month',
      },
      metadata: {
        plan: 'vip'
      }
    });

    console.log("✅ Stripe products created successfully:");
    console.log(`Premium Price ID: ${premiumPrice.id}`);
    console.log(`VIP Price ID: ${vipPrice.id}`);

    // Update database with real price IDs
    await updateDatabasePriceIds(premiumPrice.id, vipPrice.id);

    return {
      premiumPriceId: premiumPrice.id,
      vipPriceId: vipPrice.id
    };

  } catch (error) {
    console.error("❌ Error creating Stripe products:", error);
    throw error;
  }
}

async function updateDatabasePriceIds(premiumPriceId: string, vipPriceId: string) {
  try {
    console.log("🔵 Updating database with real Price IDs...");
    
    // Get current plans
    const plans = await storage.getSubscriptionPlans();
    
    for (const plan of plans) {
      if (plan.name === 'Premium') {
        // Update Premium plan with real price ID
        const updatedPlan = await storage.createSubscriptionPlan({
          name: plan.name,
          stripePriceId: premiumPriceId,
          price: plan.price,
          currency: plan.currency,
          interval: plan.interval,
          features: JSON.stringify(plan.features),
          isActive: true
        });
        console.log(`✅ Updated Premium plan with price ID: ${premiumPriceId}`);
      } else if (plan.name === 'VIP') {
        // Update VIP plan with real price ID
        const updatedPlan = await storage.createSubscriptionPlan({
          name: plan.name,
          stripePriceId: vipPriceId,
          price: plan.price,
          currency: plan.currency,
          interval: plan.interval,
          features: JSON.stringify(plan.features),
          isActive: true
        });
        console.log(`✅ Updated VIP plan with price ID: ${vipPriceId}`);
      }
    }

    console.log("✅ Database updated with real Price IDs");
  } catch (error) {
    console.error("❌ Error updating database:", error);
    throw error;
  }
}