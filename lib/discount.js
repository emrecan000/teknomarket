export function evaluateDiscount(discountCode, cartTotal) {
  const now = new Date();
  if (!discountCode.active) {
    return { valid: false, message: "this code is no longer active" };
  }
  if (now < new Date(discountCode.validFrom) || now > new Date(discountCode.validUntil)) {
    return { valid: false, message: "this code has expired" };
  }
  if (discountCode.type === "percentage") {
    const amount = cartTotal * (discountCode.value / 100);
    return { valid: true, amount, message: `${discountCode.value}% off applied` };
  }
  if (discountCode.type === "fixed") {
    const amount = Math.min(discountCode.value, cartTotal); 
    return { valid: true, amount, message: `$${discountCode.value} off applied` };
  }
  if (discountCode.type === "threshold") {
    if (cartTotal < discountCode.minCartTotal) {
      return {
        valid: false,
        message: `requires a cart total of at least $${discountCode.minCartTotal}`,
      };
    }
    return { valid: true, amount: discountCode.value, message: `$${discountCode.value} off applied` };
  }
  return { valid: false, message: "unknown discount type" };
}