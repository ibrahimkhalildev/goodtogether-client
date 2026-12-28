import { MongoClient, type Db } from "mongodb";

declare global {
  var __goodtogetherMongoClient: MongoClient | undefined;
}

function getTrimmedMongoUri(): string {
  return (
    process.env.MONGODB_URI?.trim() || process.env.MONGO_URI?.trim() || ""
  );
}

export function isMongoConfigured(): boolean {
  const uri = getTrimmedMongoUri();
  return /^mongodb(\+srv)?:\/\//i.test(uri);
}

export function getMongoClient(): MongoClient {
  if (!isMongoConfigured()) {
    throw new Error(
      "MONGODB_URI is not configured. Add a valid mongodb:// or mongodb+srv:// connection string in .env.",
    );
  }

  if (!globalThis.__goodtogetherMongoClient) {
    globalThis.__goodtogetherMongoClient = new MongoClient(
      getTrimmedMongoUri(),
    );
  }

  return globalThis.__goodtogetherMongoClient;
}

export function getMongoDb(): Db {
  const client = getMongoClient();
  const explicitDbName = process.env.MONGODB_DB_NAME?.trim();
  return explicitDbName ? client.db(explicitDbName) : client.db("goodtogether");
}
