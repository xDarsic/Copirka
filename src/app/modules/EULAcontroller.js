const fs = require('fs');
const path = require('path');

class EULAcontroller {
  constructor(lang) {
    this.EULA = this.generateEULA(lang);
  }

generateEULA(lang) {
    const fileName = `EULA_${lang}.txt`;

    const candidates = [
        path.join(process.cwd(), 'app', 'locales', fileName),
        path.join(__dirname, '..', 'locales', fileName),
    ];

    const filePath = candidates.find(p => fs.existsSync(p)) || candidates[0];

    if (fs.existsSync(filePath)) {
        return fs.readFileSync(filePath, 'utf8');
    }
    return 'The app’s critical files are corrupt - Can not find EULA file.';
}

  getEULA() {
    return this.EULA;
  }
}

export default EULAcontroller;
