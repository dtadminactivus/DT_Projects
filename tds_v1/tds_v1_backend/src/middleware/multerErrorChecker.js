import HttpError from 'libs/errors';

export default function MulterErrorChecker() {
  return async (_ctx, next) => {
    try {
      await next();
    }
    catch (err) {
      if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        throw new HttpError(err, 400, `Unexpected file found with name ${err.field}`);
      }

      if (err.code === 'LIMIT_FILE_SIZE') {
        throw new HttpError(err, 400, 'File to large');
      }

      throw new HttpError(err, 500, 'Failed to upload files');
    }
  };
}
