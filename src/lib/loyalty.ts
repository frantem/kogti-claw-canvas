// Rules of the KOGTI loyalty card: 10 stamps per round,
// the 5th visit gives 10% off and the 10th gives 20% off that visit.
export const STAMPS_PER_ROUND = 10;
export const REWARDS: Record<number, number> = { 5: 10, 10: 20 };
/** How long after the stamp the guest's screen shows the discount as valid. */
export const REWARD_VISIBLE_HOURS = 12;

export interface LoyaltyProgress {
  /** Stamps in the current round, 0–10. */
  position: number;
  /** Discount in percent earned by the latest visit, 0 when none. */
  discount: number;
  /** Visits left until the next discount, and its size. */
  nextRewardIn: number;
  nextDiscount: number;
  /** 1-based number of the current round. */
  round: number;
}

export function loyaltyProgress(totalVisits: number): LoyaltyProgress {
  const total = Math.max(0, Math.floor(totalVisits));
  const position = total === 0 ? 0 : ((total - 1) % STAMPS_PER_ROUND) + 1;
  const round = total === 0 ? 1 : Math.floor((total - 1) / STAMPS_PER_ROUND) + 1;
  const discount = REWARDS[position] ?? 0;
  // After the 10th stamp the next visit starts a new round.
  const base = position === STAMPS_PER_ROUND ? 0 : position;
  const nextAt = base < 5 ? 5 : 10;
  return { position, discount, nextRewardIn: nextAt - base, nextDiscount: REWARDS[nextAt], round };
}

/** True while the discount from the latest visit should be shown as valid today. */
export function isRewardActive(totalVisits: number, lastVisitAt: string | null, now = Date.now()): boolean {
  if (!lastVisitAt || loyaltyProgress(totalVisits).discount === 0) return false;
  return now - new Date(lastVisitAt).getTime() < REWARD_VISIBLE_HOURS * 3600_000;
}

/** Digits only, with Belarusian short forms (80…, 9 digits) expanded to 375…. Null when not a phone. */
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("80")) digits = `375${digits.slice(2)}`;
  else if (digits.length === 9) digits = `375${digits}`;
  return /^\d{10,15}$/.test(digits) ? digits : null;
}

export function formatPhone(digits: string): string {
  const by = digits.match(/^375(\d{2})(\d{3})(\d{2})(\d{2})$/);
  return by ? `+375 ${by[1]} ${by[2]}-${by[3]}-${by[4]}` : `+${digits}`;
}

const plural = (n: number, one: string, few: string, many: string) => {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
};
export const visitsWord = (n: number) => plural(n, "визит", "визита", "визитов");

export const DEVICE_KEY = "kogti_card_device";
/** How many visits this phone has already shown, so a visit added by the administrator is celebrated too. */
export const SEEN_KEY = "kogti_card_seen";
