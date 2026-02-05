import { HttpResponse } from 'aws-sdk';
import CONFIG from 'configs';
import HttpError from 'libs/errors';
import { uploadObject } from 'libs/s3';
import { v4 as uuid } from 'uuid';

class CoreService {
  static async upload(file) {
    const ext = file.originalname.split('.').pop();
    const path = `${uuid()}.${ext}`;
    try {
      await uploadObject({
        Bucket      : CONFIG.S3.bucket,
        Key         : path,
        Body        : file.buffer,
        contentType : file.mimeType,
        ACL         : 'public-read',
      });

      // https://namme-area.s3.ap-south-1.amazonaws.com/5e325e0e-2546-4b91-999b-638866bc47ae.jpg

      return {
        url: `https://namme-area.s3.ap-south-1.amazonaws.com/${path}`,
      };
    }
    catch (e) {
      throw new HttpError(e, 500, 'Something went wrong');
    }
  }

  static async uploadFiles(files) {
    let urls;
    if (!files) return new HttpResponse('Atleast one file is required', 400);

    try {
      const response = await Promise.all(files.map(file => {
        const ext = file.originalname.split('.').pop();
        const path = `${uuid()}.${ext}`;
        return uploadObject({
          Bucket      : CONFIG.S3.bucket,
          Key         : path,
          Body        : file.buffer,
          contentType : file.mimeType,
          ACL         : 'public-read',
        });
      }));

      urls = response.map(file => (file.Location));
      return { urls };
    }
    catch (e) {
      throw new HttpError(e, 500, 'Something went wrong');
    }
  }
}

export default CoreService;
