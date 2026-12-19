import NextAuth from 'next-auth';
import { PrismaAdapter } from '@auth/prisma-adapter';
import Google from 'next-auth/providers/google';
import { loadSecret } from './utilities/load-secret';
import { prisma } from './prisma';
import type { Role } from '@/prisma/enums';

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: {
    strategy: 'jwt',
  },
  secret: loadSecret('AUTH_SECRET_FILE') || undefined,
  adapter: PrismaAdapter(prisma),
  providers: [
    Google({
      clientId: process.env['GOOGLE_CLIENT_ID'],
      clientSecret: loadSecret('GOOGLE_SECRET_FILE'),
      authorization: { params: { scope: 'openid email profile' } },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      // Read on every request so a role change or deleted user applies without re-login.
      const dbUser =
        typeof token.id === 'string'
          ? await prisma.user.findUnique({ where: { id: token.id }, select: { role: true } })
          : null;
      token.role = dbUser?.role;
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id as string;
      session.user.role = token.role as Role | undefined;
      return session;
    },
  },
});
