import { Router } from 'express';

import {
  createHealthRecordHandler,
  deleteHealthRecordHandler,
  getHealthRecordHandler,
  listHealthRecordsHandler,
  updateHealthRecordHandler,
} from './health-records.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import {
  normalizeMultipartBody,
  uploadHealthRecordAttachment,
} from '../../middlewares/uploadAttachment.js';
import { validateBody } from '../../middlewares/validateBody.js';
import {
  createHealthRecordSchema,
  updateHealthRecordSchema,
} from './health-records.validator.js';
import { validateUuidParams } from '../../middlewares/validateParams.js';

const router = Router({ mergeParams: true });

router.use(authenticate);
router.use(validateUuidParams('petId'));

// GET /api/v1/pets/:petId/health-records?type=VACCINE
router.get('/', listHealthRecordsHandler);

// POST /api/v1/pets/:petId/health-records
router.post(
  '/',
  uploadHealthRecordAttachment,
  normalizeMultipartBody,
  validateBody(createHealthRecordSchema),
  createHealthRecordHandler
);

// GET /api/v1/pets/:petId/health-records/:recordId
router.get(
  '/:recordId',
  validateUuidParams('recordId'),
  getHealthRecordHandler
);

// PUT /api/v1/pets/:petId/health-records/:recordId
router.put(
  '/:recordId',
  validateUuidParams('recordId'),
  uploadHealthRecordAttachment,
  normalizeMultipartBody,
  validateBody(updateHealthRecordSchema),
  updateHealthRecordHandler
);

// DELETE /api/v1/pets/:petId/health-records/:recordId
router.delete(
  '/:recordId',
  validateUuidParams('recordId'),
  deleteHealthRecordHandler
);

export default router;
