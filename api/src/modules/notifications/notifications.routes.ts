import { Router } from 'express';

import { authenticate } from '../../middlewares/authenticate.js';
import { validateUuidParams } from '../../middlewares/validateParams.js';
import * as notificationsController from './notifications.controller.js';

const notificationsRouter = Router();

notificationsRouter.use(authenticate);

notificationsRouter.get('/', notificationsController.getNotifications);

notificationsRouter.get(
  '/unread-count',
  notificationsController.getUnreadCount
);

notificationsRouter.put(
  '/read-all',
  notificationsController.markAllNotificationsAsRead
);

notificationsRouter.put(
  '/:id/read',
  validateUuidParams('id'),
  notificationsController.markNotificationAsRead
);

export default notificationsRouter;
