import HttpError from 'libs/errors';
import JWT from 'libs/jwt';
import { AreaAdmin } from 'mongoModels';
import { isValidObjectId } from 'mongoose';

export function areaAdminAuth() {
  return async (ctx, next) => {
    const token = ctx.get('Authorization');
    const unAuthorizedError = new HttpError('Unauthorized App Access', 401, 'unauthorized');
    let user;

    if (!token || token.length < 0) throw unAuthorizedError;

    const claims = await JWT.getClaims(token);

    if (!claims.id) throw unAuthorizedError;

    if (!isValidObjectId(claims.id)) throw unAuthorizedError;

    user = await AreaAdmin.findOne({ _id: claims.id });

    if (!user) throw unAuthorizedError;

    ctx.state.areaAdminId = claims.id;

    await next();
  };
}
