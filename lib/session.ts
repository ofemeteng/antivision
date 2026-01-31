import { cookies } from 'next/headers';
import { prisma } from './prisma';

const USER_COOKIE_NAME = 'antivision_user_id';

export async function getCurrentUserId(): Promise<string> {
  const cookieStore = await cookies();
  let userId = cookieStore.get(USER_COOKIE_NAME)?.value;

  if (!userId) {
    // Create new user
    const user = await prisma.user.create({
      data: {},
    });
    userId = user.id;
    
    // Set cookie
    cookieStore.set(USER_COOKIE_NAME, userId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365, // 1 year
    });
  }

  return userId;
}