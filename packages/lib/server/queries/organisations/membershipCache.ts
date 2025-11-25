import type { MembershipRole } from "@calcom/prisma/enums";

/**
 * In-memory cache for organization membership queries
 * This helps reduce database load for frequently accessed membership data
 */

interface MembershipCacheEntry {
  userId: number;
  teamId: number;
  role: MembershipRole;
  timestamp: number;
}

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const membershipCache = new Map<string, MembershipCacheEntry>();

/**
 * Generates cache key for membership lookup
 */
function getCacheKey(userId: number, teamId: number): string {
  return `${userId}:${teamId}`;
}

/**
 * Checks if cache entry is still valid
 */
function isCacheValid(entry: MembershipCacheEntry): boolean {
  return Date.now() - entry.timestamp <= CACHE_TTL_MS;
}

/**
 * Gets cached membership data if available and valid
 */
export function getCachedMembership(userId: number, teamId: number): MembershipCacheEntry | null {
  const key = getCacheKey(userId, teamId);
  const entry = membershipCache.get(key);

  if (!entry) {
    return null;
  }

  if (!isCacheValid(entry)) {
    membershipCache.delete(key);
    return null;
  }

  return entry;
}

/**
 * Caches membership data
 */
export function setCachedMembership(
  userId: number,
  teamId: number,
  role: MembershipRole
): void {
  const key = getCacheKey(userId, teamId);
  membershipCache.set(key, {
    userId,
    teamId,
    role,
    timestamp: Date.now(),
  });
}

/**
 * Invalidates cached membership for a user-team pair
 */
export function invalidateMembershipCache(userId: number, teamId: number): void {
  const key = getCacheKey(userId, teamId);
  membershipCache.delete(key);
}

/**
 * Clears all expired cache entries
 */
export function cleanupExpiredCache(): number {
  let removedCount = 0;
  
  for (const [key, entry] of membershipCache.entries()) {
    if (!isCacheValid(entry)) {
      membershipCache.delete(key);
      removedCount++;
    }
  }

  return removedCount;
}

/**
 * Gets current cache statistics
 */
export function getCacheStats() {
  return {
    size: membershipCache.size,
    ttlMs: CACHE_TTL_MS,
  };
}
