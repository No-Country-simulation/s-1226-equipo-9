import { Router } from 'express';

import {
  createHealthRecordHandler,
  deleteHealthRecordHandler,
  getHealthRecordHandler,
  getHealthRecordAttachmentHandler,
  listHealthRecordsHandler,
  updateHealthRecordHandler,
} from './health-records.controller.js';

import { authenticate } from '../../middlewares/authenticate.js';

import {
  uploadMedicalAttachment,
  validateMedicalAttachment,
} from '../../middlewares/uploadCloudinary.js';

import { validateBody } from '../../middlewares/validateBody.js';

import {
  createHealthRecordSchema,
  updateHealthRecordSchema,
  updateHealthRecordFieldsSchema,
} from './health-records.validator.js';

const router = Router({ mergeParams: true });

router.use(authenticate);

router.get('/', listHealthRecordsHandler);

router.post(
  '/',
  uploadMedicalAttachment,
  validateMedicalAttachment,
  validateBody(createHealthRecordSchema),
  createHealthRecordHandler
);

router.get('/:recordId', getHealthRecordHandler);

router.get('/:recordId/attachment', getHealthRecordAttachmentHandler);

router.put(
  '/:recordId',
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

router.delete('/:recordId', deleteHealthRecordHandler);

export default router;
