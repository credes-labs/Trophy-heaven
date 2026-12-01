import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { updateShippingOptionsWorkflow } from "@medusajs/medusa/core-flows"

/** Matches the storefront promise "Free shipping on orders above ₹5,000". */
export const FREE_SHIPPING_MIN_INR = 5000
/** Standard Shipping below the free threshold; same as seed.ts. */
const STANDARD_INR = 99

/**
 * Makes Standard Shipping free in India once the cart's item total reaches ₹5,000,
 * by adding a ₹0 price with an `item_total >= 5000` rule beside the flat ₹99 one
 * (Medusa picks the price whose rules match most specifically). Also restores the flat
 * price if it is missing: an earlier version of this script dropped it, and carts below
 * ₹5,000 could not choose Standard Shipping. Idempotent.
 *
 *   npx medusa exec ./src/scripts/free-shipping.ts
 */
export default async function freeShipping({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const regionModule = container.resolve(Modules.REGION)

  const [india] = await regionModule.listRegions({ name: "India" })
  if (!india) {
    logger.warn("free-shipping: no India region; nothing to do")
    return
  }

  const { data: options } = await query.graph({
    entity: "shipping_option",
    fields: ["id", "name", "prices.id", "prices.amount", "prices.currency_code", "prices.price_rules.*"],
    filters: { name: "Standard Shipping" },
  })
  const standard = options[0] as
    | {
        id: string
        prices?: Array<{
          id: string
          amount: number
          currency_code: string
          price_rules?: Array<{ attribute: string; operator?: string; value: string }>
        }>
      }
    | undefined
  if (!standard) {
    logger.warn("free-shipping: no Standard Shipping option; nothing to do")
    return
  }

  const prices = standard.prices ?? []
  const hasRule = (p: (typeof prices)[number], attribute: string) =>
    Boolean(p.price_rules?.some((r) => r.attribute === attribute))
  const hasFree = prices.some((p) => hasRule(p, "item_total"))
  const hasFlat = prices.some((p) => p.currency_code === "inr" && !hasRule(p, "item_total"))
  if (hasFree && hasFlat) {
    logger.info("free-shipping: Standard Shipping already has both prices; skipping")
    return
  }

  await updateShippingOptionsWorkflow(container).run({
    input: [
      {
        id: standard.id,
        prices: [
          // Medusa replaces the whole list, so existing prices are repeated in full.
          ...prices.map((p) => {
            const region = p.price_rules?.find((r) => r.attribute === "region_id")
            const rules = (p.price_rules ?? [])
              .filter((r) => r.attribute === "item_total")
              .map((r) => ({
                attribute: "item_total" as const,
                operator: (r.operator ?? "gte") as "gte",
                value: Number(r.value),
              }))
            return {
              id: p.id,
              amount: p.amount,
              ...(region ? { region_id: region.value } : { currency_code: p.currency_code }),
              ...(rules.length ? { rules } : {}),
            }
          }),
          ...(hasFlat
            ? []
            : [
                { currency_code: "inr", amount: STANDARD_INR },
                { region_id: india.id, amount: STANDARD_INR },
              ]),
          ...(hasFree
            ? []
            : [
                {
                  region_id: india.id,
                  amount: 0,
                  rules: [
                    {
                      attribute: "item_total" as const,
                      operator: "gte" as const,
                      value: FREE_SHIPPING_MIN_INR,
                    },
                  ],
                },
              ]),
        ],
      },
    ],
  })
  logger.info(`free-shipping: Standard Shipping is free in India from ₹${FREE_SHIPPING_MIN_INR}`)
}
