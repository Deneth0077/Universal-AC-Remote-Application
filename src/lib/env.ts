import crypto from "crypto";

export function getMongoUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI environment variable is not defined. Please configure it in Vercel or .env.local."
    );
  }
  return uri;
}

function deriveSecretFromEnv(purpose: string): Buffer {
  const seed = process.env.MONGODB_URI || "dev-only-local-fallback-seed";
  return crypto.createHash("sha256").update(`${purpose}:${seed}`).digest();
}

export function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 16) {
    return new TextEncoder().encode(secret);
  }
  return new Uint8Array(deriveSecretFromEnv("uac-jwt"));
}

export function getEncryptionKey(): Buffer {
  const hex = process.env.ENCRYPTION_KEY;
  if (hex && /^[0-9a-fA-F]{64}$/.test(hex)) {
    return Buffer.from(hex, "hex");
  }
  return deriveSecretFromEnv("uac-aes-key");
}

export function getAppUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}
