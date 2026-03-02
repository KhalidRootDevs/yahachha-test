/**
 * Checks if the user can upgrade to a target subscription
 * @param current User's current subscription object
 * @param target Target subscription object
 * @returns true if upgrade allowed, false otherwise
 */
function canUpgrade(current: any, target: any): boolean {
  // If the target price is higher -> upgrade allowed
  if (target.price > current.price) return true

  // If prices are equal but features are better (e.g., proBadge, analytics, connectsGranted)
  if (target.price === current.price) {
    if (Number(target.connectsGranted) > Number(current.connectsGranted) || (target.proBadge && !current.proBadge)) {
      return true
    }
  }

  // Otherwise, it's a downgrade or same tier → not allowed
  return false
}

/**
 * Main function to check if user can buy a new package
 * @param subscriptionData All available subscriptions
 * @param userSubscription User's current subscriptions
 * @param targetId ID of target subscription user wants to buy
 */
export function canBuyPackage(subscriptionData: any[], userSubscription: any[], targetId: string): boolean {
  const targetPackage = subscriptionData.find(s => s.id === targetId)
  if (!targetPackage) return false

  // Find the user's highest package (most expensive)
  const highestCurrent = userSubscription?.map(us => us.subscription).sort((a, b) => b.price - a.price)[0]

  if (!highestCurrent) return true // No package → can buy anything

  return canUpgrade(highestCurrent, targetPackage)
}

// // Example usage:
// const canBuy = canBuyPackage(subscriptionData, userSubscription, "c983e275-4b40-4f8f-98b1-a3e438c82dca");
