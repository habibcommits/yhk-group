import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var _yhkMongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis._yhkMongooseCache ?? {
  conn: null,
  promise: null,
};

if (!globalThis._yhkMongooseCache) {
  globalThis._yhkMongooseCache = cached;
}

function getMongoUri(): string {
  const raw = process.env.MONGODB_URI?.trim() || "";
  return raw
    .replace(/^["']|["']$/g, "")
    .replace(/^MONGODB_URI\s*=\s*/i, "")
    .trim();
}

export function isMongoConfigured(): boolean {
  return Boolean(getMongoUri());
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 8000,
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    throw err;
  }
}
