const crypto = require('crypto');

class CryptoService {
  constructor() {
    this.VERIFIER_PLAINTEXT = 'COPIRKA_2_VALID_KEY';
    this.KEY_LENGTH = 32;

    this.SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };
  }

  generateSalt(bytes = 16) {
    return crypto.randomBytes(bytes).toString('hex');
  }

  deriveKey(masterPassword, saltHex, pepper) {
    if (!masterPassword || !saltHex) {
      const err = new Error('MISSING_KDF_ARGS');
      err.code = 'MISSING_KDF_ARGS';
      throw err;
    }
    if (typeof pepper !== 'string') {
      const err = new Error('PEPPER_REQUIRED');
      err.code = 'PEPPER_REQUIRED';
      throw err;
    }

    const saltBuffer = Buffer.from(saltHex, 'hex');
    if (saltBuffer.length === 0) {
      const err = new Error('INVALID_SALT');
      err.code = 'INVALID_SALT';
      throw err;
    }

    const passwordWithPepper = pepper ? `${masterPassword}:${pepper}` : masterPassword;

    return crypto.scryptSync(passwordWithPepper, saltBuffer, this.KEY_LENGTH, this.SCRYPT_PARAMS);
  }

  encrypt(plainText, keyBuffer) {
    const text = String(plainText ?? '');
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', keyBuffer, iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag().toString('hex');
    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
  }

  decrypt(payloadString, keyBuffer) {
    if (!payloadString || typeof payloadString !== 'string') {
      const err = new Error('DECRYPT_INVALID_FORMAT');
      err.code = 'DECRYPT_INVALID_FORMAT';
      throw err;
    }

    const parts = payloadString.split(':');
    if (parts.length !== 3) {
      const err = new Error('DECRYPT_INVALID_STRUCTURE');
      err.code = 'DECRYPT_INVALID_STRUCTURE';
      throw err;
    }

    const [ivHex, authTagHex, encryptedHex] = parts;
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');

    const decipher = crypto.createDecipheriv('aes-256-gcm', keyBuffer, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }

  createVerifier(keyBuffer) {
    return this.encrypt(this.VERIFIER_PLAINTEXT, keyBuffer);
  }

  verifyKey(verifierString, keyBuffer) {
    try {
      const result = this.decrypt(verifierString, keyBuffer);
      return result === this.VERIFIER_PLAINTEXT;
    } catch (e) {
      return false;
    }
  }

  computeHash(data) {
    return crypto.createHash('sha256').update(String(data)).digest('hex');
  }

  wipeKey(keyBuffer) {
    if (Buffer.isBuffer(keyBuffer)) {
      keyBuffer.fill(0);
    }
  }
}

export default CryptoService;
