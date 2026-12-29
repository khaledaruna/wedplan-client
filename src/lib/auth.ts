import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { APIError } from "better-auth/api";
import { MongoClient, type Db } from "mongodb";
import { jwt } from "better-auth/plugins";
const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("Missing MONGODB_URI environment variable.");
}

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

const clientPromise =
  global._mongoClientPromise ??
  (global._mongoClientPromise = new MongoClient(uri).connect());

async function getDb(): Promise<Db> {
  const client = await clientPromise;
  return client.db(process.env.DB_NAME || "wedplan");
}

const db = await getDb();

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  advanced: {
    defaultCookieAttributes: {
      path: "/",
    },
  },

  database: mongodbAdapter(db),

  user: {
    additionalFields: {
      role: {
        type: ["customer", "vendor", "admin"],
        required: false,
        defaultValue: "customer",
        input: true,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const requestedRole = user.role ?? "customer";

          if (
            requestedRole !== "customer" &&
            requestedRole !== "vendor"
          ) {
            throw new APIError("FORBIDDEN", {
              message: "You are not allowed to register with this role.",
            });
          }

          return {
            data: {
              ...user,
              role: requestedRole,
            },
          };
        },
      },

      update: {
        before: async (data) => {
          if (data.role !== undefined) {
            throw new APIError("FORBIDDEN", {
              message: "Changing your account role is not allowed.",
            });
          }

          return { data };
        },
      },
    },
  },

  emailAndPassword: {
    enabled: true,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      prompt: "select_account",
    },
  },

  plugins: [
  jwt({
    jwt: {
      definePayload: ({ user }) => ({
        id: user.id,
        email: user.email,
        role: user.role,
      }),
    },
  }),
  nextCookies(),
],
});