import Router from 'koa-router';
import multer from '@koa/multer';
import superAdminAuth from 'middleware/superAdminAuth';
import CoreController from './controller';

const coreRouter = new Router();
const upload = multer();

coreRouter.post('/uploadFiles', superAdminAuth(), upload.fields([{ name: 'files', maxCount: 5 }]), CoreController.uploadFiles);

export default coreRouter;
