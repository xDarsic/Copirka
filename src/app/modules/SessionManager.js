const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

class SessionManager {
  constructor(cryptoService, vaultStorage, uiController, i18n) {

    this.isWindows = process.platform === 'win32';
    this.isPortable = vaultStorage.isPortable;

    this.crypto = cryptoService;
    this.storage = vaultStorage;
    this.ui = uiController;
    this.i18n = i18n;

    this.activeProfileId = null;
    this.activeProfileName = '';
    this.activeKey = null;
    this.activeUseDpapi = false;

    this.TOKEN_TTL_MS = 3 * 60 * 1000;
    this.IDLE_LOGOUT_MS = 5 * 60 * 1000;
    this.CLIPBOARD_TTL_MS = 15 * 1000;

    this.tokenExpiresAt = 0;
    this.idleTimer = null;
    this.idlePaused = false;
    this.idleResumeTimer = null;
    this.tokenWatchTimer = null;
    this.clipboardTimer = null;
    this.lastCopiedSecret = null;
  }

  startSession(profileId, profileName, keyBuffer, useDpapi = false) {
    this.endSession();

    this.activeProfileId = profileId;
    this.activeProfileName = profileName;
    this.activeKey = keyBuffer;
    this.activeUseDpapi = Boolean(useDpapi);

    this.touch();
    this.startWatchers();
  }

  touch() {
    if (!this.activeProfileId) return;
    this.tokenExpiresAt = Date.now() + this.TOKEN_TTL_MS;

    clearTimeout(this.idleTimer);
    this.idleTimer = null;

    // While the idle timer is paused (modal / native dialog on screen) we keep
    // refreshing the token but do not arm the auto-logout countdown.
    if (this.idlePaused) return;

    this.idleTimer = setTimeout(() => {
      if (this.onAutoLogout) this.onAutoLogout();
    }, this.IDLE_LOGOUT_MS);
  }

  /**
   * Stop the idle auto-logout countdown. Used while a blocking UI is on screen
   * (password modal, native file dialog) so the user is not thrown back to the
   * welcome screen mid-action.
   *
   * @param {number} [maxPauseMs=0] Safety cap: auto-resume after this many ms
   *   even if resumeIdle() was never called (e.g. a cancelled native dialog
   *   whose "change" event never fires). 0 = no cap.
   */
  pauseIdle(maxPauseMs = 0) {
    this.idlePaused = true;
    clearTimeout(this.idleTimer);
    this.idleTimer = null;
    clearTimeout(this.idleResumeTimer);
    this.idleResumeTimer = null;

    if (maxPauseMs > 0) {
      this.idleResumeTimer = setTimeout(() => this.resumeIdle(), maxPauseMs);
    }
  }

  resumeIdle() {
    clearTimeout(this.idleResumeTimer);
    this.idleResumeTimer = null;
    if (!this.idlePaused) return;
    this.idlePaused = false;
    this.touch();
  }

  startWatchers() {
    clearInterval(this.tokenWatchTimer);
    this.tokenWatchTimer = setInterval(() => {
      if (this.activeProfileId && Date.now() > this.tokenExpiresAt) {
        this.ui.hideAllReveals();
      }
    }, 1000);
  }

  endSession() {
    clearTimeout(this.idleTimer);
    this.idleTimer = null;
    clearTimeout(this.idleResumeTimer);
    this.idleResumeTimer = null;
    this.idlePaused = false;
    clearInterval(this.tokenWatchTimer);

    if (this.activeKey) {
      this.crypto.wipeKey(this.activeKey);
      this.activeKey = null;
    }

    this.activeProfileId = null;
    this.activeProfileName = '';
    this.activeUseDpapi = false;
    this.tokenExpiresAt = 0;
    this.ui.hideAllReveals();
  }

  storageError(err) {
    if (/unable to authenticate|Unsupported state/i.test(err?.message || '')) {
      return this.i18n.t('err_decrypt_corrupt');
    }
    const code = err?.code;
    if (!code) return err?.message || this.i18n.t('err_wrong_pass');

    if (code === 'PROFILE_LOCKED') {
      const left = Math.ceil(((err.lockUntil || Date.now()) - Date.now()) / 1000);
      return this.i18n.t('err_profile_locked_seconds').replace('{n}', left);
    }
    if (code === 'DUPLICATE_PROFILE_NAME') {
      return this.i18n.t('err_profile_name_taken_import').replace('{name}', err.details || '');
    }

    const map = {
      PROFILE_NOT_FOUND: 'err_profile_not_found',
      INVALID_PASSWORD: 'err_wrong_pass',
      FILE_CORRUPTED: 'err_file_corrupted',
      BAD_SIGNATURE: 'err_bad_signature',
      CHECKSUM_MISMATCH: 'err_checksum_mismatch',
      PROFILE_NOT_FOUND: 'err_profile_not_found',
      INVALID_PASSWORD: 'err_wrong_pass',
      FILE_CORRUPTED: 'err_file_corrupted',
      BAD_SIGNATURE: 'err_bad_signature',
      CHECKSUM_MISMATCH: 'err_checksum_mismatch',
      MISSING_KDF_ARGS: 'err_kdf_missing_args',
      PEPPER_REQUIRED: 'err_pepper_required',
      INVALID_SALT: 'err_invalid_salt',
      DECRYPT_INVALID_FORMAT: 'err_decrypt_corrupt',
      DECRYPT_INVALID_STRUCTURE: 'err_decrypt_corrupt'
    };
    return map[code] ? this.i18n.t(map[code]) : err.message;
  }

  async ensureAuthorized(forceMasterPassword = false, customPromptKey = 'verify_desc') {
    if (!this.activeProfileId || !this.activeKey) return false;

    const isExpired = Date.now() > this.tokenExpiresAt;
    if (!forceMasterPassword && !isExpired) {
      this.touch();
      return true;
    }

    this.ui.hideAllReveals();

    if (!forceMasterPassword && this.activeUseDpapi && this.isDpapiAvailable()) {
      const helloOk = await this.verifyWindowsHello(this.i18n.t('win_hello_prompt'));
      if (helloOk) {
        this.touch();
        return true;
      }
      return false;
    }

    const enteredPass = await this.ui.askPassword(customPromptKey);
    if (!enteredPass) return false;

    try {
      const verifiedKey = this.storage.unlockProfile(this.activeProfileId, enteredPass);
      this.crypto.wipeKey(verifiedKey);
      this.touch();
      return true;
    } catch (err) {
      this.ui.showToast(this.storageError(err));
      return false;
    }
  }

  copySecret(text, toastMessage) {
    const clipboard = nw.Clipboard.get();
    clipboard.set(String(text), 'text');
    this.lastCopiedSecret = String(text);

    if (toastMessage) {
      this.ui.showToast(toastMessage);
    }

    clearTimeout(this.clipboardTimer);
    this.clipboardTimer = setTimeout(() => {
      try {
        if (clipboard.get('text') === this.lastCopiedSecret) {
          clipboard.clear();
        }
      } catch (_) { }
      this.lastCopiedSecret = null;
    }, this.CLIPBOARD_TTL_MS);
  }

  isDpapiAvailable() {
    return this.isWindows && !this.isPortable;
  }

  getDpapiFilePath(profileId) {
    const safeId = String(profileId).replace(/[^a-zA-Z0-9_-]/g, '');
    return path.join(this.storage.profilesDir, `${safeId}.dpapi`);
  }

  verifyWindowsHello(promptText = 'Copirka verification') {
    if (!this.isWindows) return Promise.resolve(false);

    return new Promise((resolve) => {
      const safePrompt = String(promptText).replace(/'/g, "''");
      const psScript = `
        $winHelper = @"
        using System;
        using System.Runtime.InteropServices;
        public class WinFocus {
          [DllImport("user32.dll", CharSet = CharSet.Unicode)]
          public static extern IntPtr FindWindow(string lpClassName, string lpWindowName);
          [DllImport("user32.dll")]
          public static extern bool SetForegroundWindow(IntPtr hWnd);
          [DllImport("user32.dll")]
          public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);

          public static void BringSecurityDialogToFront() {
            IntPtr hWnd = FindWindow("Credential Dialog Xaml Host", null);
            if (hWnd != IntPtr.Zero) {
              ShowWindow(hWnd, 9);
              SetForegroundWindow(hWnd);
            }
          }
        }
"@
        Add-Type -TypeDefinition $winHelper -Language CSharp;
        Add-Type -AssemblyName System.Runtime.WindowsRuntime;

        $asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters().ParameterType.Name -eq 'IAsyncOperation\`1' });
        Function Await($WinRtTask, $ResultType) {
          $asTask = $asTaskGeneric.MakeGenericMethod($ResultType);
          $netTask = $asTask.Invoke($null, @($WinRtTask));
          while (-not $netTask.AsyncWaitHandle.WaitOne(150)) {
            [WinFocus]::BringSecurityDialogToFront();
          }
          $netTask.Result;
        }

        [Windows.Security.Credentials.UI.UserConsentVerifier,Windows.Security.Credentials.UI,ContentType=WindowsRuntime] | Out-Null;
        $avail = Await ([Windows.Security.Credentials.UI.UserConsentVerifier]::CheckAvailabilityAsync()) ([Windows.Security.Credentials.UI.UserConsentVerifierAvailability]);
        if ($avail -ne 'Available') {
          Write-Output 'UNAVAILABLE';
          exit 0;
        }

        $res = Await ([Windows.Security.Credentials.UI.UserConsentVerifier]::RequestVerificationAsync('${safePrompt}')) ([Windows.Security.Credentials.UI.UserConsentVerificationResult]);
        Write-Output $res;
      `;

      execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psScript], { timeout: 60000 }, (err, stdout) => {
        if (err) return resolve(false);
        const out = String(stdout || '').trim();
        resolve(out === 'Verified');
      });
    });
  }

  saveDpapiSecret(profileId, masterPassword) {
    if (!this.isDpapiAvailable()) return Promise.resolve(false);

    return new Promise((resolve) => {
      const targetPath = this.getDpapiFilePath(profileId);
      const b64Pass = Buffer.from(masterPassword, 'utf8').toString('base64');

      const psScript = `
        Add-Type -AssemblyName System.Security;
        $bytes = [Convert]::FromBase64String('${b64Pass}');
        $protected = [System.Security.Cryptography.ProtectedData]::Protect($bytes, $null, [System.Security.Cryptography.DataProtectionScope]::CurrentUser);
        [IO.File]::WriteAllText('${targetPath.replace(/'/g, "''")}', [Convert]::ToBase64String($protected));
      `;

      execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psScript], (err) => {
        resolve(!err);
      });
    });
  }

  async loadDpapiSecret(profileId) {
    //if (!this.isWindows) return null;
    if (!this.isDpapiAvailable()) return null;

    const targetPath = this.getDpapiFilePath(profileId);
    if (!fs.existsSync(targetPath)) return null;

    const verified = await this.verifyWindowsHello(this.i18n.t('win_hello_prompt'));
    if (!verified) return null;

    return new Promise((resolve) => {
      const psScript = `
        Add-Type -AssemblyName System.Security;
        $b64 = [IO.File]::ReadAllText('${targetPath.replace(/'/g, "''")}');
        $protected = [Convert]::FromBase64String($b64);
        $bytes = [System.Security.Cryptography.ProtectedData]::Unprotect($protected, $null, [System.Security.Cryptography.DataProtectionScope]::CurrentUser);
        [Text.Encoding]::UTF8.GetString($bytes);
      `;

      execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psScript], (err, stdout) => {
        if (err || !stdout) return resolve(null);
        resolve(stdout.replace(/\r?\n$/, ''));
      });
    });
  }

  removeDpapiSecret(profileId) {
    const targetPath = this.getDpapiFilePath(profileId);
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
  }

  async continueAfterImport(importResult) {
    if (!importResult || !importResult.key) return false;

    this.startSession(importResult.id, importResult.name, importResult.key, importResult.useDpapi);

    if (importResult.useDpapi && this.isDpapiAvailable()) {
      await this.saveDpapiSecret(importResult.id, importResult.password);
    }

    return true;
  }
}

export default SessionManager;