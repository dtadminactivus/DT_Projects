import { OAuth2Client } from 'google-auth-library';
import CONFIG from 'configs';
import HttpError from './errors';

async function getUserDetails(token) {
  let gauthId = CONFIG.GAUTH.CLIENT_ID;

  const client = new OAuth2Client(gauthId);

  try {
    const ticket = await client.verifyIdToken({
      idToken  : token,
      audience : gauthId,
    });
    const payload = ticket.getPayload();
    return payload;
  }
  catch (e) {
    throw new HttpError(e, 401, 'Invalid Token');
  }
}

const Gauth = {
  getUserDetails,
};

export default Gauth;
