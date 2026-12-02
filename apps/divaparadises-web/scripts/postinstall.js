// scripts/postinstall.js
/* eslint-disable @typescript-eslint/no-require-imports */
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Run npm install with --no-optional for @prisma/client
try {
  execSync('npm install @prisma/client --no-optional', { stdio: 'inherit' });

} catch {

}

// Remove @prisma/debug from package-lock.json if it exists
const packageLockPath = path.join(__dirname, '../package-lock.json');
if (fs.existsSync(packageLockPath)) {
  const packageLockContent = fs.readFileSync(packageLockPath, 'utf8');
  const updatedContent = packageLockContent.replace(/\"@prisma\/debug\"\s*:\s*\"[^\"\s]+\"\s*,?/g, '');
  fs.writeFileSync(packageLockPath, updatedContent);

} else {

}