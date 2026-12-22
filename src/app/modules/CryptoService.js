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

  generatePassword(length = 20) {
    // Похожие символы (l, I, O, 0, 1) исключены — их путают при ручном вводе.
    const lower = 'abcdefghijkmnopqrstuvwxyz';
    const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const digits = '23456789';
    const special = '!@#$%^&*()-_=+[]{}<>?~';

    // Отбраковка: берём байты, пока не попадём в диапазон, кратный размеру
    // набора. Иначе остаток от деления делает начало алфавита вероятнее.
    const randomIndex = (setLength) => {
      const limit = Math.floor(256 / setLength) * setLength;
      let byte;
      do {
        byte = crypto.randomBytes(1)[0];
      } while (byte >= limit);
      return byte % setLength;
    };

    const pickFrom = (set) => set[randomIndex(set.length)];

    // По одному символу из каждого набора — гарантия всех типов.
    const chars = [lower, upper, digits, special].map(pickFrom);
    const all = lower + upper + digits + special;
    while (chars.length < length) chars.push(pickFrom(all));

    // Перемешивание Фишера—Йетса на криптослучайных числах,
    // иначе первые символы всегда предсказуемо из «своих» наборов.
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randomIndex(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
  }
}

export default CryptoService;
