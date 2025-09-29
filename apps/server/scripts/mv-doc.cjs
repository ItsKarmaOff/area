/* eslint-disable @typescript-eslint/no-var-requires */
const fs = require('fs-extra');
const path = require('path');

const srcDir = path.resolve(__dirname, '../src/swagger');
const destDir = path.resolve(__dirname, '../dist/swagger');

fs.copy(srcDir, destDir)
  .then(() => {
    console.log('Documentation copied successfully!');
  })
  .catch((err) => {
    console.error('Error copying documentation:', err);
  });
