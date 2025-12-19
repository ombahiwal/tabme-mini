// Nodejs encryption with CTR
// Encryption - Decryption Functions compatible with legacy createCipher

const crypto = require('crypto');
const algorithm = 'aes-256-ctr';
const password = 'TabMeUkEncryptionKEY';

const getKeyMaterial = () => {
  if (getKeyMaterial.cache) {
    return getKeyMaterial.cache;
  }

  const passwordBuffer = Buffer.from(password, 'utf8');
  const keyLength = 32; // aes-256
  const ivLength = 16;
  const buffers = [];
  let previous = Buffer.alloc(0);

  while (Buffer.concat(buffers).length < keyLength + ivLength) {
    const hash = crypto.createHash('md5');
    hash.update(previous);
    hash.update(passwordBuffer);
    previous = hash.digest();
    buffers.push(previous);
  }

  const material = Buffer.concat(buffers);
  const derived = {
    key: material.slice(0, keyLength),
    iv: material.slice(keyLength, keyLength + ivLength),
  };

  getKeyMaterial.cache = derived;
  return derived;
};

exports.encrypt = (text) => {
  const { key, iv } = getKeyMaterial();
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let crypted = cipher.update(text, 'utf8', 'hex');
  crypted += cipher.final('hex');
  return crypted;
};

exports.decrypt = (text) => {
  const { key, iv } = getKeyMaterial();
  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  let dec = decipher.update(text, 'hex', 'utf8');
  dec += decipher.final('utf8');
  return dec;
};

