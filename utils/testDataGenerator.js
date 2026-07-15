const fs = require('fs');
const path = require('path');

/**
 * A tiny valid 1x1 px PNG, base64-encoded.
 * Used to guarantee the "profile picture" pre-condition
 * (a sample image file available for upload) is always satisfied,
 * without depending on an external asset the user must remember to add.
 */
const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

function ensureSampleProfileImage() {
  const dir = path.join(__dirname, '..', 'test-data');
  const filePath = path.join(dir, 'sample-profile.png');

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, Buffer.from(TINY_PNG_BASE64, 'base64'));
  }
  return filePath;
}

module.exports = { ensureSampleProfileImage };
