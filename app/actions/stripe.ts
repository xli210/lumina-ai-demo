'use server'

import { stripe } from '../../lib/stripe'
import { PRODUCTS } from '../../lib/products'
import { createClient } from '@/lib/supabase/server'
import { cookies, headers } from 'next/headers'
import { LOCALE_COOKIE, negotiateLocale, stripeLocale } from '@/lib/i18n/locales'
import { firstTouchMetadata, recordFirstTouch } from '@/lib/first-touch-server'
import { invoiceCheckoutParams } from '@/lib/checkout-invoice'
import { FACESTUDIO_V_PRO_LAUNCH_CAMPAIGN, blackFridayOn, facestudioVProLaunchPriceOn } from '@/lib/black-friday'

// `invoice`: the buyer ticked "I need an invoice" (lib/checkout-invoice.ts).
export async function startCheckoutSession(productId: string, invoice = false) {
  console.log('[Stripe] startCheckoutSession called for product:', productId)

  const product = PRODUCTS.find((p) => p.id === productId)
  if (!product) {
    console.error('[Stripe] Product not found:', productId)
    throw new Error(`Product with id "${productId}" not found`)
  }

  console.log('[Stripe] Product found:', product.name, 'price:', product.priceInCents)

  // Free products are claimed through /api/license/claim, not paid for. This is
  // a server action, so the check in the /checkout page does not protect it:
  // anyone can call it directly. Without this guard a $0 session is created and
  // the webhook issues a license that shows up as a payment.
  if (product.priceInCents <= 0) {
    console.error('[Stripe] Refusing checkout for free product:', productId)
    throw new Error(`Product "${productId}" is free and cannot be purchased`)
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Signed in only (owner, 2026-11-29). Middleware already sends a signed-out
  // visitor from /checkout to the login page; this guards the server action,
  // which can be called directly. Without an account the webhook can only guess
  // the owner from the payment email, and on 11/28 that guess failed.
  if (!user) {
    console.error('[Stripe] Refusing signed-out checkout for product:', productId)
    throw new Error('Please sign in to buy this app.')
  }

  console.log('[Stripe] User:', user.id)

  const headersList = await headers()
  const cookieStore = await cookies()
  const origin = headersList.get('origin') || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

  console.log('[Stripe] Origin for return_url:', origin)

  await recordFirstTouch(user.id)
  const firstTouch = await firstTouchMetadata(user.id)
  // V Pro bought at the January launch price ($94.90, 25 Dec to 24 Jan) is tagged so it can be counted.
  const now = Date.now()
  const launchCampaign =
    product.id === 'nano-facestudio-v-pro' && !blackFridayOn(now) && facestudioVProLaunchPriceOn(now)
      ? FACESTUDIO_V_PRO_LAUNCH_CAMPAIGN
      : undefined

  try {
    const session = await stripe.checkout.sessions.create({
      ui_mode: 'embedded',
      locale: stripeLocale(negotiateLocale(cookieStore.get(LOCALE_COOKIE)?.value, headersList.get('accept-language'))),
      return_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: product.name,
              description: product.description,
            },
            unit_amount: product.priceInCents,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      ...(invoice ? invoiceCheckoutParams(product.name, false) : {}),
      metadata: {
        product_id: product.id,
        supabase_user_id: user.id,
        ...firstTouch,
        ...(invoice ? { invoice: '1' } : {}),
        ...(launchCampaign ? { campaign: launchCampaign } : {}),
      },
    })

    console.log('[Stripe] Session created:', session.id, 'status:', session.status)
    return session.client_secret
  } catch (err) {
    console.error('[Stripe] Failed to create checkout session:', err)
    throw err
  }
}
