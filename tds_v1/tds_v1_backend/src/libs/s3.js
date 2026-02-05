import AWS from 'aws-sdk';

AWS.config.update({ region: process.env.AWS_REGION || 'ap-south-1' });

const s3 = new AWS.S3({ apiVersion: '2006-03-01' });

export const getSignedUrl = params => {
  const { Bucket, Key } = params;
  return new Promise((resolve, reject) => {
    s3.headObject({
      Bucket,
      Key,
    }, err => {
      if (err) {
        return reject(err);
      }
      return s3.getSignedUrl('getObject', params, (error, url) => {
        if (err) {
          return reject(error);
        }
        return resolve(url);
      });
    });
  });
};

export const uploadObject = params => {
  const {
    Bucket, Key, Body, ...otherParams
  } = params;
  return new Promise((resolve, reject) => {
    s3.upload({
      Bucket,
      Key,
      Body,
      ...otherParams,
    }, (err, data) => {
      if (err) {
        return reject(err);
      }
      return resolve(data);
    });
  });
};

export const getObject = ({ Bucket, Key, ...otherParams }) => {
  if (!Bucket || !Key) {
    throw new Error(`Missing mandatory params[Bucket/Key]: ${Bucket} ${Key}`);
  }
  return new Promise((resolve, reject) => {
    s3.getObject({
      Bucket,
      Key,
      ...otherParams,
    }, (err, data) => {
      if (err) {
        return reject(err);
      }
      return resolve(data);
    });
  });
};

export async function getFileStreamFromS3({ Bucket, Key, ...otherParams }) {
  if (!Bucket || !Key) {
    throw new Error(`Missing mandatory params[Bucket/Key]: ${Bucket} ${Key}`);
  }
  return s3.getObject({
    Bucket,
    Key,
    ...otherParams,
  }).createReadStream();
}

export const listObjects = ({ Bucket, ...otherParams }) => {
  if (!Bucket) {
    throw new Error('Missing mandatory param [Bucket]');
  }
  return new Promise((resolve, reject) => {
    s3.listObjects({
      Bucket,
      ...otherParams,
    }, (err, data) => {
      if (err) {
        return reject(err);
      }
      return resolve(data);
    });
  });
};

export default s3;
