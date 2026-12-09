/* global process */
import { MongoClient } from 'mongodb';

const DEFAULT_DB_NAME = 'portfolio';

function getMongoUri() {
  return process.env.MONGODB_URI || process.env.MONGODB_URL || '';
}

function resolveDatabaseName(uri) {
  try {
    const parsed = new URL(uri);
    const dbFromPath = parsed.pathname.replace(/^\/+/, '').split('/')[0];
    return dbFromPath || process.env.MONGODB_DB_NAME || DEFAULT_DB_NAME;
  } catch {
    return process.env.MONGODB_DB_NAME || DEFAULT_DB_NAME;
  }
}

export async function getMongoDb() {
  const uri = getMongoUri();
  if (!uri) {
    return null;
  }

  try {
    if (!globalThis.__portfolioMongoClientPromise) {
      const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
        maxPoolSize: 5
      });
      globalThis.__portfolioMongoClientPromise = client.connect().catch(error => {
        globalThis.__portfolioMongoClientPromise = null;
        throw error;
      });
    }

    const client = await globalThis.__portfolioMongoClientPromise;
    return client.db(resolveDatabaseName(uri));
  } catch (error) {
    console.warn('[mongodb] Connection unavailable, using fallback:', error?.message || error);
    return null;
  }
}
