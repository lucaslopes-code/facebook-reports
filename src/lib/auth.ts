import { NextAuthOptions } from 'next-auth';
import FacebookProvider from 'next-auth/providers/facebook';

export const authOptions: NextAuthOptions = {
  providers: [
    FacebookProvider({
      clientId: process.env.FACEBOOK_CLIENT_ID!,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: 'email,ads_read,ads_management,business_management,read_insights',
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      // Salva o access token do Facebook no JWT
      if (account) {
        token.accessToken = account.access_token;
        token.tokenType = account.token_type;
        token.expiresAt = account.expires_at;
      }
      return token;
    },
    async session({ session, token }) {
      // Disponibiliza o access token na sessão
      session.accessToken = token.accessToken as string;
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
};
