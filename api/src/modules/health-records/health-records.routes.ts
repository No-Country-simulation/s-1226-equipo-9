import { Router } from 'express';

import {
  createHealthRecordHandler,
  deleteHealthRecordHandler,
  getHealthRecordAttachmentHandler,
  getHealthRecordHandler,
  listHealthRecordsHandler,
  updateHealthRecordHandler,
} from './health-records.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import {
  requireHealthRecordAccess,
  requirePetAccess,
} from '../../middlewares/authorize.js';
import {
  uploadMedicalAttachment,
  validateMedicalAttachment,
} from '../../middlewares/uploadCloudinary.js';
import { validateBody } from '../../middlewares/validateBody.js';
import { validateUuidParams } from '../../middlewares/validateParams.js';
import {
  createHealthRecordSchema,
  updateHealthRecordSchema,
  updateHealthRecordFieldsSchema,
} from './health-records.validator.js';

const router = Router({ mergeParams: true });

router.use(authenticate);
router.use(validateUuidParams('petId'));

router.get('/', listHealthRecordsHandler);

router.post(
  '/',
  requirePetAccess('petId'),
  uploadMedicalAttachment,
  validateMedicalAttachment,
  validateBody(createHealthRecordSchema),
  createHealthRecordHandler
);

router.get(
  '/:recordId/attachment',
  validateUuidParams('recordId'),
  getHealthRecordAttachmentHandler
);

router.get(
  '/:recordId',
  validateUuidParams('recordId'),
  getHealthRecordHandler
);

router.put(
  '/:recordId',
  validateUuidParams('recordId'),
  requireHealthRecordAccess('petId', 'recordId'),
  uploadMedicalAttachment,
  validateMedicalAttachment,
  (req, res, next) => {
    if (req.is('multipart/form-data') && req.body?.attachmentUrl === 'null') {
      req.body.attachmentUrl = null;
    }

    const schema = req.file
      ? updateHealthRecordFieldsSchema
      : updateHealthRecordSchema;

    return validateBody(schema)(req, res, next);
  },
  updateHealthRecordHandler
);

router.delete(
  '/:recordId',
  validateUuidParams('recordId'),
  deleteHealthRecordHandler
);

export default router;
