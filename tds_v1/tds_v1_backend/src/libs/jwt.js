import jwt from 'jsonwebtoken';
import CONFIG from 'configs';
import HttpError from './errors';

async function createToken(claims) {
  return jwt.sign(claims, CONFIG.auth.jwtToken, {
    expiresIn: '10 years',
  });
}

async function getClaims(token) {
  try {
    return jwt.verify(token, CONFIG.auth.jwtToken, {
      ignoreExpiration: true,
    });
  }
  catch (e) {
    throw new HttpError(e, 401, 'Unauthorized');
  }
}

const JWT = {
  createToken,
  getClaims,
};

export default JWT;
