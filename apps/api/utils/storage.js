const fs = require('fs');
const path = require('path');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { Upload } = require('@aws-sdk/lib-storage');
const { fromIni } = require('@aws-sdk/credential-providers');

const toBool = (value) => String(value).toLowerCase() === 'true';
const shouldUseS3 = toBool(process.env.FEATURE_S3) && !!process.env.S3_BUCKET_NAME && (!!process.env.AWS_AKI && !!process.env.AWS_SAK || !!process.env.AWS_SHARED_CREDENTIALS_FILE);
const LOCAL_UPLOAD_DIR = path.resolve(process.env.LOCAL_UPLOAD_DIR || path.join(__dirname, '..', '.data', 'uploads'));
const LOCAL_PUBLIC_PREFIX = process.env.LOCAL_PUBLIC_PREFIX || '/static/uploads';

if (!shouldUseS3) {
  fs.mkdirSync(LOCAL_UPLOAD_DIR, { recursive: true });
}

const getS3Client = () => {
  if (!shouldUseS3) {
    return null;
  }
  const region = process.env.AWS_REGION || 'eu-central-1';
  if (!global.__TABME_S3_CLIENT__) {
    const hasProfile = Boolean(process.env.AWS_SHARED_CREDENTIALS_FILE && process.env.AWS_PROFILE);
    const credentials = hasProfile
      ? fromIni({ profile: process.env.AWS_PROFILE })
      : {
          accessKeyId: process.env.AWS_AKI,
          secretAccessKey: process.env.AWS_SAK
        };
    global.__TABME_S3_CLIENT__ = new S3Client({
      region,
      credentials
    });
  }
  return global.__TABME_S3_CLIENT__;
};

async function storeFileFromPath(filePath, key) {
  if (shouldUseS3) {
    const client = getS3Client();
    const fileStream = fs.createReadStream(filePath);
    const upload = new Upload({
      client,
      params: {
        Bucket: process.env.S3_BUCKET_NAME,
        Key: key,
        Body: fileStream
      }
    });
    await upload.done();
    return { location: `s3://${process.env.S3_BUCKET_NAME}/${key}` };
  }

  const destination = path.join(LOCAL_UPLOAD_DIR, key);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(filePath, destination);
  return { location: `${LOCAL_PUBLIC_PREFIX}/${key}`.replace(/\\/g, '/') };
}

async function storeBuffer(buffer, key, contentType = 'application/octet-stream') {
  if (shouldUseS3) {
    const client = getS3Client();
    const command = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: contentType
    });
    await client.send(command);
    return { location: `s3://${process.env.S3_BUCKET_NAME}/${key}` };
  }

  const destination = path.join(LOCAL_UPLOAD_DIR, key);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, buffer);
  return { location: `${LOCAL_PUBLIC_PREFIX}/${key}`.replace(/\\/g, '/') };
}

function prepareLocalDestination(key) {
  const destinationPath = path.join(LOCAL_UPLOAD_DIR, key);
  fs.mkdirSync(path.dirname(destinationPath), { recursive: true });
  return {
    dir: path.dirname(destinationPath),
    filename: path.basename(destinationPath)
  };
}

function publicPathForKey(key) {
  if (shouldUseS3) {
    return `https://${process.env.S3_BUCKET_NAME}.s3.amazonaws.com/${key}`;
  }
  return `${LOCAL_PUBLIC_PREFIX}/${key}`;
}

module.exports = {
  shouldUseS3,
  LOCAL_UPLOAD_DIR,
  storeFileFromPath,
  storeBuffer,
  prepareLocalDestination,
  publicPathForKey,
  getS3Client
};
