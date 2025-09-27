const AWS = require('aws-sdk');
require('dotenv').config();

const s3 = new AWS.S3({
  endpoint: process.env.S3_ENDPOINT,
  accessKeyId: process.env.S3_ACCESS_KEY,
  secretAccessKey: process.env.S3_SECRET_KEY,
  s3ForcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true'
});

async function uploadBuffer(bucket, key, buffer, contentType){
  await s3.putObject({ Bucket: bucket, Key: key, Body: buffer, ContentType: contentType }).promise();
  return `${process.env.S3_ENDPOINT}/${bucket}/${key}`;
}

module.exports = { s3, uploadBuffer };
