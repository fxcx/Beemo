import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { findUserForLogin, getMemberships } from "@/lib/reputation/data";
import { verifyPassword } from "@/lib/password";
import { credentialsSchema } from "@/lib/reputation/validation";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await findUserForLogin(parsed.data.email);
        if (!user || !(await verifyPassword(parsed.data.password, user.password_hash))) return null;
        if (!(await getMemberships(user.id)).length) return null;

        return { id: user.id, email: user.email, name: user.full_name };
      },
    }),
  ],
  pages: { signIn: "/reputacion/login" },
  session: { strategy: "jwt" },
  callbacks: {
    session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
