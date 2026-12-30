/**
 * Single-owner admin check.
 *
 * Signing in to Supabase is not enough to reach /admin: the signed-in user's
 * id must also match ADMIN_USER_ID (the uuid from Supabase → Authentication →
 * Users). If someone else ever gets an account on the project — a sign-up left
 * open, an invite sent by mistake — they still can't use the dashboard.
 *
 * Fails closed: with ADMIN_USER_ID unset, nobody is treated as the admin.
 * Kept free of server-only imports so middleware can use it too.
 */
export function isAdminUser(user: { id?: string | null } | null | undefined): boolean {
  const adminId = process.env.ADMIN_USER_ID?.trim();
  if (!adminId || !user?.id) return false;
  return user.id === adminId;
}
