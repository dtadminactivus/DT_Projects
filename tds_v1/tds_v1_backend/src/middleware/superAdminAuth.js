import HttpError from 'libs/errors';
import JWT from 'libs/jwt';
import {  User } from 'mongoModels';

export default function superAdminAuth() {
  return async (ctx, next) => {
    const token = ctx.get('Authorization');
    const unAuthorizedError = new HttpError('Unauthorized App Access', 401, 'unauthorized');
    let user;

    if (!token || token.length < 0) {
      throw unAuthorizedError;
    }

    const claims = await JWT.getClaims(token);

    if (!claims._id) throw unAuthorizedError;

    user = await User.findOne({ _id: claims._id });

    if (!user) throw unAuthorizedError;

    ctx.state.superAdminId = user._id;

    await next();
  };
}
