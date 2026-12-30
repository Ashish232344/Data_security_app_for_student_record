const crypto = require("node:crypto");
const { encryptText, decryptText } = require("./cryptoBox");

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32Encode(buffer) {
  let bits = 0; let value = 0; let output = "";
  for (const byte of buffer) {
    value = (value << 8) | byte; bits += 8;
    while (bits >= 5) { output += alphabet[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits) output += alphabet[(value << (5 - bits)) & 31];
  return output;
}

function base32Decode(value) {
  let bits = 0; let buffer = 0; const output = [];
  for (const character of String(value || "").toUpperCase().replace(/=+$/g, "")) {
    const index = alphabet.indexOf(character);
    if (index < 0) throw new Error("Invalid authenticator secret.");
    buffer = (buffer << 5) | index; bits += 5;
    if (bits >= 8) { output.push((buffer >>> (bits - 8)) & 255); bits -= 8; }
  }
  return Buffer.from(output);
}

function tokenForCounter(secret, counter) {
  const counterBytes = Buffer.alloc(8);
  counterBytes.writeBigUInt64BE(BigInt(counter));
  const digest = crypto.createHmac("sha1", base32Decode(secret)).update(counterBytes).digest();
  const offset = digest[digest.length - 1] & 15;
  const number = (digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
  return String(number).padStart(6, "0");
}

function verifyTotp(secret, token, now = Date.now()) {
  if (typeof token !== "string" || !/^\d{6}$/.test(token)) return false;
  const step = Math.floor(now / 30_000);
  for (const offset of [-1, 0, 1]) {
    const candidate = tokenForCounter(secret, step + offset);
    if (crypto.timingSafeEqual(Buffer.from(candidate), Buffer.from(token))) return true;
  }
  return false;
}

function createRecoveryCodes() {
  const codes = Array.from({ length: 8 }, () => {
    const value = crypto.randomBytes(6).toString("hex").toUpperCase();
    return `${value.slice(0, 4)}-${value.slice(4, 8)}-${value.slice(8)}`;
  });
  return { codes, hashes: codes.map(hashRecoveryCode) };
}

function hashRecoveryCode(code) {
  return crypto.createHmac("sha256", process.env.JWT_SECRET || "").update(String(code || "").replace(/[^a-z0-9]/gi, "").toUpperCase()).digest("hex");
}

function consumeRecoveryCode(stored, supplied) {
  if (typeof supplied !== "string" || !Array.isArray(stored)) return -1;
  const digest = Buffer.from(hashRecoveryCode(supplied), "hex");
  return stored.findIndex(item => {
    if (typeof item !== "string" || !/^[a-f0-9]{64}$/i.test(item)) return false;
    return crypto.timingSafeEqual(Buffer.from(item, "hex"), digest);
  });
}

function newSecret() { return base32Encode(crypto.randomBytes(20)); }
function encryptSecret(secret) { return encryptText(secret); }
function decryptSecret(secret) { return decryptText(secret); }
function otpAuthUri(secret, accountName) {
  const label = encodeURIComponent(`Student Record:${accountName}`);
  return `otpauth://totp/${label}?secret=${secret}&issuer=Student%20Record&algorithm=SHA1&digits=6&period=30`;
}

module.exports = { newSecret, encryptSecret, decryptSecret, verifyTotp, createRecoveryCodes, consumeRecoveryCode, otpAuthUri };
