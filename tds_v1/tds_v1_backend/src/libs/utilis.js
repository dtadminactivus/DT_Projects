import HttpError from 'libs/errors';
import fetch from 'node-fetch';
import CONFIG from 'configs';
import { cloneDeep, isArray } from 'lodash';

export function range(size, offset = 0) {
  return [...Array(size)
    .keys()].map(x => x + offset);
}

export function promisify(fn) {
  return (...args) => new Promise((resolve, reject) => {
    fn(...args, (err, data) => {
      if (err) {
        return reject(err);
      }
      resolve(data);
    });
  });
}

export const getBufferFromUrl = async (url, type = 'arrayBuffer', headers = {}) => {
  try {
    const data = await fetch(url, {
      headers,
    });
    switch (type) {
      case 'arrayBuffer':
        return data.buffer();
      case 'stream':
        return data.body;
      default:
        return data.arrayBuffer();
    }
  }
  catch (e) {
    throw new HttpError(e, 500, 'Failed to get buffer from URL');
  }
};

export function generateOTP() {
  const otpLength = Number(CONFIG.otp.length);
  let digits = '0123456789';
  let OTP = '';
  for (let i = 0; i < otpLength; i++) {
    OTP += digits[Math.floor(Math.random() * 10)];
  }
  return OTP;
}

export function generateTeamCode(length) {
  let result           = [];
  let characters       = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let charactersLength = characters.length;
  for (let i = 0; i < length; i++) {
    result.push(characters.charAt(Math.floor(Math.random() * charactersLength)));
  }
  return result.join('');
}

export function splitNearlyEqualChunks(array, parts) {
  let result = [];
  if (isArray(array) && array.length) {
    const target = cloneDeep(array);
    for (let i = parts; i > 0; i--) {
      result.push(target.splice(0, Math.ceil(target.length / i)));
    }
  }
  return result;
}
