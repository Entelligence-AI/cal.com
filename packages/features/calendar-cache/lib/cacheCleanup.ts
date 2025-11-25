import logger from "@calcom/lib/logger";
import prisma from "@calcom/prisma";

const log = logger.getSubLogger({ prefix: ["CacheCleanup"] });

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const CLEANUP_THRESHOLD_DAYS = 7;

/**
 * Removes expired cache entries older than the threshold
 * @param thresholdDays - Number of days after expiry to keep entries
 * @returns Number of deleted entries
 */
export async function cleanupExpiredCache(thresholdDays: number = CLEANUP_THRESHOLD_DAYS): Promise<number> {
  const thresholdDate = new Date(Date.now() - thresholdDays * MS_PER_DAY);
  
  try {
    const result = await prisma.calendarCache.deleteMany({
      where: {
        expiresAt: {
          lt: thresholdDate,
        },
      },
    });

    log.info(`Cleaned up ${result.count} expired cache entries`);
    return result.count;
  } catch (error) {
    log.error("Failed to cleanup expired cache", error);
    throw error;
  }
}

/**
 * Removes duplicate cache entries for the same credential and key
 * Keeps only the most recent entry
 */
export async function deduplicateCacheEntries(): Promise<number> {
  try {
    const duplicates = await prisma.calendarCache.groupBy({
      by: ["credentialId", "key"],
      having: {
        credentialId: {
          _count: {
            gt: 1,
          },
        },
      },
    });

    let deletedCount = 0;

    for (const duplicate of duplicates) {
      const entries = await prisma.calendarCache.findMany({
        where: {
          credentialId: duplicate.credentialId,
          key: duplicate.key,
        },
        orderBy: {
          expiresAt: "desc",
        },
      });

      if (entries.length > 1) {
        const idsToDelete = entries.slice(1).map((entry) => entry.id);
        
        const result = await prisma.calendarCache.deleteMany({
          where: {
            id: {
              in: idsToDelete,
            },
          },
        });

        deletedCount += result.count;
      }
    }

    log.info(`Deduplicated ${deletedCount} cache entries`);
    return deletedCount;
  } catch (error) {
    log.error("Failed to deduplicate cache entries", error);
    throw error;
  }
}

/**
 * Performs comprehensive cache maintenance
 */
export async function performCacheMaintenance(): Promise<{ cleaned: number; deduplicated: number }> {
  log.info("Starting cache maintenance");
  
  const cleaned = await cleanupExpiredCache();
  const deduplicated = await deduplicateCacheEntries();

  log.info("Cache maintenance completed", { cleaned, deduplicated });
  
  return { cleaned, deduplicated };
}
