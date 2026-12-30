const crypto = require("node:crypto");

function encryptionKey() {
  const configured = process.env.DATA_ENCRYPTION_KEY || process.env.JWT_SECRET || "";
  if (configured.length < 32) throw new Error("Set DATA_ENCRYPTION_KEY or a JWT_SECRET with at least 32 characters.");
  return crypto.createHash("sha256").update(`student-record-data:v1:${configured}`).digest();
}

function encryptText(value) {
  if (typeof value !== "string" || !value || value.startsWith("enc:v1:")) return value;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return `enc:v1:${iv.toString("base64url")}:${cipher.getAuthTag().toString("base64url")}:${ciphertext.toString("base64url")}`;
}

function decryptText(value) {
  if (typeof value !== "string" || !value.startsWith("enc:v1:")) return value;
  const [, version, ivPart, tagPart, ciphertextPart] = value.split(":");
  if (version !== "v1" || !ivPart || !tagPart || !ciphertextPart) throw new Error("Encrypted data has an unsupported format.");
  const decipher = crypto.createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(ivPart, "base64url"));
  decipher.setAuthTag(Buffer.from(tagPart, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(ciphertextPart, "base64url")), decipher.final()]).toString("utf8");
}

module.exports = { encryptText, decryptText };
