import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { getDb } from "../db";
import { users } from "../db/schema";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        const user = await getDb().query.users.findFirst({
          where: eq(users.username, credentials.username as string),
        });

        if (!user || !user.passwordHash) {
          return null;
        }

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.passwordHash
        );

        if (!isValid) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.username,
        };
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async session({ session }) {
      if (session.user?.email) {
        const profile = await getDb().query.users.findFirst({
          where: eq(users.username, session.user.email),
          columns: { id: true, avatarUrl: true },
        });
        if (profile) session.user.id = profile.id;
        // Include the photo in the session response, not in the JWT cookie.
        session.user.image = profile?.avatarUrl ?? null;
      }
      return session;
    },
    async jwt({ token, trigger }) {
      if (trigger === "update" && token.email) {
        const profile = await getDb().query.users.findFirst({
          where: eq(users.username, token.email),
          columns: { name: true },
        });
        if (profile) token.name = profile.name;
      }
      return token;
    },
  },
});
