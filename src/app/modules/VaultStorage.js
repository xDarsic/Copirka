const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

class VaultStorage {
    constructor(cryptoService) {
        this.crypto = cryptoService;

        this.isPortable = process.env.COPIRKA_PORTABLE !== undefined ? process.env.COPIRKA_PORTABLE === '1' : nw.App.manifest.portable === true;

        let baseDataDir = nw.App.dataPath;
        if (this.isPortable) {
            try {
                baseDataDir = path.join(path.dirname(process.execPath), 'appdata');
                fs.mkdirSync(baseDataDir, { recursive: true });
            } catch (e) {
                baseDataDir = nw.App.dataPath;
            }
        }

        this.baseDir = path.join(baseDataDir, 'copirka_vault');
        this.profilesDir = path.join(this.baseDir, 'profiles');
        this.machineKeyPath = path.join(this.baseDir, 'machine.key');

        this.ensureDirs();
        this.machinePepper = this.loadOrCreateMachinePepper();
    }

    ensureDirs() {
        if (!fs.existsSync(this.baseDir)) {
            fs.mkdirSync(this.baseDir, { recursive: true });
        }
        if (!fs.existsSync(this.profilesDir)) {
            fs.mkdirSync(this.profilesDir, { recursive: true });
        }
    }

    loadOrCreateMachinePepper() {
        if (fs.existsSync(this.machineKeyPath)) {
            return fs.readFileSync(this.machineKeyPath, 'utf8').trim();
        }
        const newPepper = crypto.randomBytes(32).toString('hex');
        fs.writeFileSync(this.machineKeyPath, newPepper, 'utf8');
        return newPepper;
    }

    throwCode(code, details = '') {
        const err = new Error(code);
        err.code = code;
        err.details = details;
        throw err;
    }

    getProfilePath(profileId) {
        const safeId = String(profileId).replace(/[^a-zA-Z0-9_-]/g, '');
        return path.join(this.profilesDir, `${safeId}.sqlite`);
    }

    initSchema(db) {
        db.exec(`
      CREATE TABLE IF NOT EXISTS meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        service_enc TEXT NOT NULL,
        login_enc TEXT NOT NULL,
        password_enc TEXT NOT NULL,
        note_enc TEXT NOT NULL,
        has_note INTEGER NOT NULL DEFAULT 0,
        sort_order INTEGER NOT NULL DEFAULT 0,
        deleted_at INTEGER DEFAULT NULL
      );
    `);
    }

    setMeta(db, key, value) {
        const stmt = db.prepare('INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)');
        stmt.run(key, String(value));
    }

    getMeta(db, key, fallback = null) {
        const stmt = db.prepare('SELECT value FROM meta WHERE key = ?');
        const row = stmt.get(key);
        return row ? row.value : fallback;
    }

    listProfiles() {
        this.ensureDirs();
        const files = fs.readdirSync(this.profilesDir).filter((f) => f.endsWith('.sqlite'));
        const result = [];

        for (const file of files) {
            const id = path.basename(file, '.sqlite');
            const fullPath = path.join(this.profilesDir, file);
            let db;
            try {
                db = new DatabaseSync(fullPath);
                const signature = this.getMeta(db, 'app_signature');
                if (signature !== 'COPIRKA_V2') continue;

                result.push({
                    id,
                    name: this.getMeta(db, 'profile_name', id),
                    useDpapi: this.getMeta(db, 'use_dpapi', '0') === '1',
                    failedAttempts: Number(this.getMeta(db, 'failed_attempts', '0')),
                    lockUntil: Number(this.getMeta(db, 'lock_until', '0')),
                    createdAt: Number(this.getMeta(db, 'created_at', '0'))
                });
            } catch (err) {
                console.error(`Error reading profile metadata ${file}:`, err);
            } finally {
                if (db) db.close();
            }
        }

        return result.sort((a, b) => a.createdAt - b.createdAt);
    }

    createProfile(name, masterPassword, useDpapi = false) {
        const id = `prof_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
        const filePath = this.getProfilePath(id);
        const salt = this.crypto.generateSalt(16);
        const key = this.crypto.deriveKey(masterPassword, salt, this.machinePepper);
        const verifier = this.crypto.createVerifier(key);

        const db = new DatabaseSync(filePath);
        try {
            this.initSchema(db);
            this.setMeta(db, 'app_signature', 'COPIRKA_V2');
            this.setMeta(db, 'version', '2.0');
            this.setMeta(db, 'profile_name', name.trim());
            this.setMeta(db, 'salt', salt);
            this.setMeta(db, 'verifier', verifier);
            this.setMeta(db, 'use_dpapi', useDpapi ? '1' : '0');
            this.setMeta(db, 'failed_attempts', '0');
            this.setMeta(db, 'lock_until', '0');
            this.setMeta(db, 'created_at', Date.now());
        } finally {
            db.close();
        }

        return { id, key };
    }

    unlockProfile(profileId, masterPassword) {
        const filePath = this.getProfilePath(profileId);
        if (!fs.existsSync(filePath)) {
            this.throwCode('PROFILE_NOT_FOUND');
        }

        const db = new DatabaseSync(filePath);
        try {
            const lockUntil = Number(this.getMeta(db, 'lock_until', '0'));
            if (lockUntil > Date.now()) {
                const err = new Error('PROFILE_LOCKED');
                err.code = 'PROFILE_LOCKED';
                err.lockUntil = lockUntil;
                throw err;
            }

            const salt = this.getMeta(db, 'salt');
            const verifier = this.getMeta(db, 'verifier');
            const key = this.crypto.deriveKey(masterPassword, salt, this.machinePepper);

            if (!this.crypto.verifyKey(verifier, key)) {
                this.crypto.wipeKey(key);
                const attempts = Number(this.getMeta(db, 'failed_attempts', '0')) + 1;
                this.setMeta(db, 'failed_attempts', attempts);

                if (attempts >= 3) {
                    const penaltyMinutes = Math.min(15, (attempts - 2) * 2);
                    const nextLock = Date.now() + penaltyMinutes * 60 * 1000;
                    this.setMeta(db, 'lock_until', nextLock);
                }

                const err = new Error('INVALID_PASSWORD');
                err.code = 'INVALID_PASSWORD';
                err.attempts = attempts;
                throw err;
            }

            this.setMeta(db, 'failed_attempts', '0');
            this.setMeta(db, 'lock_until', '0');
            this.purgeExpiredTrash(db);

            return key;
        } finally {
            db.close();
        }
    }

    purgeExpiredTrash(db) {
        const twoDaysMs = 2 * 24 * 60 * 60 * 1000;
        const threshold = Date.now() - twoDaysMs;
        db.prepare('DELETE FROM entries WHERE deleted_at IS NOT NULL AND deleted_at < ?').run(threshold);
    }

    getEntries(profileId, key) {
        const db = new DatabaseSync(this.getProfilePath(profileId));
        try {
            const rows = db.prepare(`
        SELECT id, service_enc, login_enc, password_enc, note_enc, has_note, sort_order
        FROM entries
        WHERE deleted_at IS NULL
        ORDER BY sort_order ASC, id ASC
      `).all();

            return rows.map((row) => ({
                id: row.id,
                service: this.crypto.decrypt(row.service_enc, key),
                login: this.crypto.decrypt(row.login_enc, key),
                password: this.crypto.decrypt(row.password_enc, key),
                note: row.has_note ? this.crypto.decrypt(row.note_enc, key) : '',
                hasNote: row.has_note === 1,
                sortOrder: row.sort_order
            }));
        } finally {
            db.close();
        }
    }

    getTrashEntries(profileId, key) {
        const db = new DatabaseSync(this.getProfilePath(profileId));
        try {
            this.purgeExpiredTrash(db);
            const rows = db.prepare(`
        SELECT id, service_enc, deleted_at
        FROM entries
        WHERE deleted_at IS NOT NULL
        ORDER BY deleted_at DESC
      `).all();

            return rows.map((row) => ({
                id: row.id,
                service: this.crypto.decrypt(row.service_enc, key),
                deletedAt: row.deleted_at
            }));
        } finally {
            db.close();
        }
    }

    addEntry(profileId, key, { service, login, password, note = '' }) {
        const db = new DatabaseSync(this.getProfilePath(profileId));
        try {
            const maxRow = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM entries').get();
            const nextOrder = (maxRow?.maxOrder || 0) + 1;
            const cleanNote = String(note || '').trim();

            db.prepare(`
        INSERT INTO entries (service_enc, login_enc, password_enc, note_enc, has_note, sort_order)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
                this.crypto.encrypt(service, key),
                this.crypto.encrypt(login, key),
                this.crypto.encrypt(password, key),
                this.crypto.encrypt(cleanNote, key),
                cleanNote.length > 0 ? 1 : 0,
                nextOrder
            );
        } finally {
            db.close();
        }
    }

    updateEntry(profileId, key, entryId, { service, login, password, note = '' }) {
        const db = new DatabaseSync(this.getProfilePath(profileId));
        try {
            const cleanNote = String(note || '').trim();
            db.prepare(`
        UPDATE entries
        SET service_enc = ?, login_enc = ?, password_enc = ?, note_enc = ?, has_note = ?
        WHERE id = ?
      `).run(
                this.crypto.encrypt(service, key),
                this.crypto.encrypt(login, key),
                this.crypto.encrypt(password, key),
                this.crypto.encrypt(cleanNote, key),
                cleanNote.length > 0 ? 1 : 0,
                entryId
            );
        } finally {
            db.close();
        }
    }

    softDeleteEntry(profileId, entryId) {
        const db = new DatabaseSync(this.getProfilePath(profileId));
        try {
            db.prepare('UPDATE entries SET deleted_at = ? WHERE id = ?').run(Date.now(), entryId);
        } finally {
            db.close();
        }
    }

    restoreEntry(profileId, entryId) {
        const db = new DatabaseSync(this.getProfilePath(profileId));
        try {
            db.prepare('UPDATE entries SET deleted_at = NULL WHERE id = ?').run(entryId);
        } finally {
            db.close();
        }
    }

    purgeEntry(profileId, entryId) {
        const db = new DatabaseSync(this.getProfilePath(profileId));
        try {
            db.prepare('DELETE FROM entries WHERE id = ?').run(entryId);
        } finally {
            db.close();
        }
    }

    updateOrder(profileId, orderedIds) {
        const db = new DatabaseSync(this.getProfilePath(profileId));
        try {
            db.exec('BEGIN');
            const stmt = db.prepare('UPDATE entries SET sort_order = ? WHERE id = ?');
            orderedIds.forEach((id, idx) => {
                stmt.run(idx + 1, id);
            });
            db.exec('COMMIT');
        } catch (e) {
            db.exec('ROLLBACK');
            throw e;
        } finally {
            db.close();
        }
    }

    changeMasterPassword(profileId, oldPassword, newPassword) {
        const oldKey = this.unlockProfile(profileId, oldPassword);
        const db = new DatabaseSync(this.getProfilePath(profileId));
        try {
            const rows = db.prepare('SELECT * FROM entries').all();
            const decryptedRows = rows.map((r) => ({
                id: r.id,
                service: this.crypto.decrypt(r.service_enc, oldKey),
                login: this.crypto.decrypt(r.login_enc, oldKey),
                password: this.crypto.decrypt(r.password_enc, oldKey),
                note: this.crypto.decrypt(r.note_enc, oldKey)
            }));
            const newSalt = this.crypto.generateSalt(16);
            const newKey = this.crypto.deriveKey(newPassword, newSalt, this.machinePepper);
            const newVerifier = this.crypto.createVerifier(newKey);
            db.exec('BEGIN');
            this.setMeta(db, 'salt', newSalt);
            this.setMeta(db, 'verifier', newVerifier);
            const upd = db.prepare('UPDATE entries SET service_enc = ?, login_enc = ?, password_enc = ?, note_enc = ? WHERE id = ?');
            for (const item of decryptedRows) {
                upd.run(
                    this.crypto.encrypt(item.service, newKey),
                    this.crypto.encrypt(item.login, newKey),
                    this.crypto.encrypt(item.password, newKey),
                    this.crypto.encrypt(item.note, newKey),
                    item.id
                );
            }
            db.exec('COMMIT');
            this.crypto.wipeKey(oldKey);
            return newKey;
        } catch (err) {
            try { db.exec('ROLLBACK'); } catch (_) { }
            this.crypto.wipeKey(oldKey);
            throw err;
        } finally {
            db.close();
        }
    }

    deleteProfile(profileId) {
        const filePath = this.getProfilePath(profileId);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    }

    exportProfile(profileId, masterPassword, targetFilePath) {
        const localKey = this.unlockProfile(profileId, masterPassword);
        const db = new DatabaseSync(this.getProfilePath(profileId));
        try {
            const profileName = this.getMeta(db, 'profile_name', 'Exported Profile');
            const rows = db.prepare('SELECT * FROM entries WHERE deleted_at IS NULL ORDER BY sort_order ASC').all();
            const exportSalt = this.crypto.generateSalt(16);
            const exportKey = this.crypto.deriveKey(masterPassword, exportSalt, '');
            const exportVerifier = this.crypto.createVerifier(exportKey);
            const encryptedEntries = rows.map((r) => {
                const service = this.crypto.decrypt(r.service_enc, localKey);
                const login = this.crypto.decrypt(r.login_enc, localKey);
                const password = this.crypto.decrypt(r.password_enc, localKey);
                const note = r.has_note ? this.crypto.decrypt(r.note_enc, localKey) : '';
                return {
                    service_enc: this.crypto.encrypt(service, exportKey),
                    login_enc: this.crypto.encrypt(login, exportKey),
                    password_enc: this.crypto.encrypt(password, exportKey),
                    note_enc: this.crypto.encrypt(note, exportKey),
                    has_note: r.has_note,
                    sort_order: r.sort_order
                };
            });
            const payload = {
                profileName,
                salt: exportSalt,
                verifier: exportVerifier,
                entries: encryptedEntries
            };
            const payloadString = JSON.stringify(payload);
            const checksum = this.crypto.computeHash(payloadString);
            const version = nw.App.manifest?.version || '2.1.0'
            const exportPackage = {
                _warning: [
                    'RU: ВНИМАНИЕ! Любое изменение этого файла приведёт к полной потере данных для приложения Copirka2.',
                    'EN: WARNING! Any modification of this file will result in complete data loss for Copirka2.',
                    'ZH: 警告！对此文件的任何修改都将导致 Copirka2 的数据完全丢失。',
                    'ES: ¡ADVERTENCIA! Cualquier modificación de este archivo provocará la pérdida total de datos para Copirka2.',
                    'HI: चेतावनी! इस फ़ाइल में कोई भी बदलाव Copirka2 के लिए डेटा की पूर्ण हानि का कारण बनेगा।',
                    'AR: تحذير! أي تعديل على هذا الملف سيؤدي إلى فقدان البيانات بالكامل لتطبيق Copirka2.',
                    'PT: AVISO! Qualquer modificação neste arquivo resultará na perda total de dados para o Copirka2.',
                    'DE: WARNUNG! Jede Änderung an dieser Datei führt zum vollständigen Datenverlust für Copirka2.',
                    'FR: AVERTISSEMENT ! Toute modification de ce fichier entraînera une perte totale des données pour Copirka2.',
                    'JA: 警告！このファイルを変更すると、Copirka2 のデータが完全に失われます。'
                ],
                signature: 'COPIRKA_EXPORT_V2',
                appVersion: version,
                exportedAt: new Date().toISOString(),
                checksum,
                payload
            };
            fs.writeFileSync(targetFilePath, JSON.stringify(exportPackage, null, 2), 'utf8');
            this.crypto.wipeKey(exportKey);
        } finally {
            this.crypto.wipeKey(localKey);
            db.close();
        }
    }

    getProfileById(profileId) {
        const filePath = this.getProfilePath(profileId);
        if (!fs.existsSync(filePath)) return null;

        const db = new DatabaseSync(filePath);
        try {
            return {
                id: profileId,
                name: this.getMeta(db, 'profile_name', profileId),
                useDpapi: this.getMeta(db, 'use_dpapi', '0') === '1',
                failedAttempts: Number(this.getMeta(db, 'failed_attempts', '0')),
                lockUntil: Number(this.getMeta(db, 'lock_until', '0')),
                createdAt: Number(this.getMeta(db, 'created_at', '0'))
            };
        } finally {
            db.close();
        }
    }

    peekImportFile(sourceFilePath) {
        let raw;
        try {
            raw = JSON.parse(fs.readFileSync(sourceFilePath, 'utf8'));
        } catch (e) {
            this.throwCode('FILE_CORRUPTED');
        }

        if (raw.signature !== 'COPIRKA_EXPORT_V2' || !raw.payload || !raw.checksum) {
            this.throwCode('BAD_SIGNATURE');
        }

        const actualChecksum = this.crypto.computeHash(JSON.stringify(raw.payload));
        if (actualChecksum !== raw.checksum) {
            this.throwCode('CHECKSUM_MISMATCH');
        }

        return {
            profileName: raw.payload.profileName || 'Imported',
            raw
        };
    }

    suggestProfileName(baseName) {
        const clean = String(baseName || '').trim() || 'Imported';
        const taken = new Set(this.listProfiles().map((p) => p.name.toLowerCase()));
        if (!taken.has(clean.toLowerCase())) return clean;
        for (let n = 2; ; n++) {
            const candidate = `${clean} (${n})`;
            if (!taken.has(candidate.toLowerCase())) return candidate;
        }
    }

    importProfile(sourceFilePath, masterPassword, { customName = null, useDpapi = false } = {}) {
        //const { profileName, raw } = this.peekImportFile(sourceFilePath);
        if (this.isPortable) useDpapi = false;
        const { profileName, raw } = this.peekImportFile(sourceFilePath);
        const finalName = (customName || profileName).trim();

        const exists = this.listProfiles().some(
            (p) => p.name.toLowerCase() === finalName.toLowerCase()
        );
        if (exists) {
            this.throwCode('DUPLICATE_PROFILE_NAME', finalName);
        }

        const { salt, verifier, entries } = raw.payload;
        const exportKey = this.crypto.deriveKey(masterPassword, salt, '');

        if (!this.crypto.verifyKey(verifier, exportKey)) {
            this.crypto.wipeKey(exportKey);
            this.throwCode('INVALID_PASSWORD');
        }

        try {
            const plainEntries = entries.map((e) => ({
                service: this.crypto.decrypt(e.service_enc, exportKey),
                login: this.crypto.decrypt(e.login_enc, exportKey),
                password: this.crypto.decrypt(e.password_enc, exportKey),
                note: e.has_note ? this.crypto.decrypt(e.note_enc, exportKey) : ''
            }));

            const { id, key: localKey } = this.createProfile(finalName, masterPassword, useDpapi);
            for (const item of plainEntries) {
                this.addEntry(id, localKey, item);
            }
            return { id, key: localKey, name: finalName, useDpapi };

        } finally {
            this.crypto.wipeKey(exportKey);
        }
    }
}
export default VaultStorage;