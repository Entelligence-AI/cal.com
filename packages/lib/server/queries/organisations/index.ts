import prisma from "@calcom/prisma";
import { MembershipRole } from "@calcom/prisma/enums";

// export type OrganisationWithMembers = Awaited<ReturnType<typeof getOrganizationMembers>>;

/**
 * Checks if a user is an admin or owner of an organization
 * @param userId - User ID to check
 * @param orgId - Organization/Team ID
 * @returns boolean indicating admin status
 */
export async function isOrganisationAdmin(userId: number, orgId: number) {
  const membership = await prisma.membership.findFirst({
    where: {
      userId,
      teamId: orgId,
      OR: [{ role: MembershipRole.ADMIN }, { role: MembershipRole.OWNER }],
    },
    select: {
      id: true,
      role: true,
    },
  });
  
  return !!membership;
}
/**
 * Checks if a user is an owner of an organization
 * @param userId - User ID to check
 * @param orgId - Organization/Team ID
 * @returns boolean indicating owner status
 */
export async function isOrganisationOwner(userId: number, orgId: number) {
  const membership = await prisma.membership.findFirst({
    where: {
      userId,
      teamId: orgId,
      role: MembershipRole.OWNER,
    },
    select: {
      id: true,
    },
  });
  
  return !!membership;
}

/**
 * Checks if a user is a member of an organization
 * @param userId - User ID to check
 * @param orgId - Organization/Team ID
 * @returns boolean indicating membership status
 */
export async function isOrganisationMember(userId: number, orgId: number) {
  const membership = await prisma.membership.findUnique({
    where: {
      userId_teamId: {
        userId,
        teamId: orgId,
      },
    },
    select: {
      id: true,
    },
  });
  
  return !!membership;
}
