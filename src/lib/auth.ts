import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { authConfig } from "@/lib/auth.config";
import { ensureAccount, ensureDefaultCategories } from "@/lib/account";
import { prisma } from "@/lib/prisma";

async function bootstrapAdmin(email: string, password: string) {
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({ data: { email, passwordHash } });
  await ensureAccount();
  await ensureDefaultCategories();
  return user;
}

async function syncGoogleUser(email: string) {
  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    user = await prisma.user.create({ data: { email } });
  }
  await ensureAccount();
  await ensureDefaultCategories();
  return user;
}

function getAllowedGoogleEmail(): string | undefined {
  return process.env.ALLOWED_GOOGLE_EMAIL ?? process.env.ADMIN_EMAIL;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            authorization: {
              params: {
                prompt: "consent",
                access_type: "offline",
                response_type: "code",
                scope: [
                  "openid",
                  "email",
                  "profile",
                  "https://www.googleapis.com/auth/gmail.send",
                ].join(" "),
              },
            },
          }),
        ]
      : []),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = credentials.email as string;
        const password = credentials.password as string;

        const userCount = await prisma.user.count();
        if (userCount === 0) {
          const adminEmail = process.env.ADMIN_EMAIL;
          const adminPassword = process.env.ADMIN_PASSWORD;
          if (
            adminEmail &&
            adminPassword &&
            email === adminEmail &&
            password === adminPassword
          ) {
            const user = await bootstrapAdmin(adminEmail, adminPassword);
            return { id: user.id, email: user.email };
          }
          return null;
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.passwordHash) {
          return null;
        }

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
          return null;
        }

        await ensureAccount();
        await ensureDefaultCategories();

        return {
          id: user.id,
          email: user.email,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        const allowedEmail = getAllowedGoogleEmail();
        if (!user.email) {
          return false;
        }
        if (allowedEmail && user.email !== allowedEmail) {
          return false;
        }
        await syncGoogleUser(user.email);
        if (account.refresh_token) {
          await prisma.user.update({
            where: { email: user.email },
            data: { gmailRefreshToken: account.refresh_token },
          });
        }
        return true;
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (account?.provider === "google" && user?.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: user.email },
        });
        if (dbUser) {
          token.id = dbUser.id;
          token.email = dbUser.email;
        }
      } else if (user) {
        token.id = user.id;
        if (user.email) token.email = user.email;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
      }
      if (session.user && token.email) {
        session.user.email = token.email as string;
      }
      return session;
    },
  },
});
