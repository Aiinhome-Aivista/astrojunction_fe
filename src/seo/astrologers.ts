/**
 * Verified astrologer profiles and reviews for /marriage-astrologer.
 *
 * Intentionally EMPTY. Nothing may be added here unless it is real and can be
 * substantiated: a profile needs the astrologer's consent and verifiable
 * experience, and a review needs to come from a real customer (with their
 * permission). The page renders these sections only when entries exist and
 * never emits Review/AggregateRating structured data without them.
 */
export interface AstrologerProfile {
  name: string;
  /** Years of professional practice, as confirmed by the astrologer. */
  experienceYears: number;
  languages: string[];
  specialities: string[];
  bio: string;
  /** Per-session price in INR, if the astrologer lists one. */
  priceINR?: number;
}

export interface VerifiedReview {
  author: string;       // first name or initials, with permission
  rating: number;       // 1-5, as given by the customer
  text: string;
  date: string;         // ISO date of the review
}

export const ASTROLOGER_PROFILES: AstrologerProfile[] = [];
export const VERIFIED_REVIEWS: VerifiedReview[] = [];
