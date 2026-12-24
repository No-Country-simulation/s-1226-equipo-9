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
  cleanupFileOnError,
  normalizeMultipartBody,
  uploadHealthRecordAttachment,
} from '../../middlewares/uploadAttachment.js';
import { validateBody } from '../../middlewares/validateBody.js';
import {
  createHealthRecordSchema,
  updateHealthRecordSchema,
} from './health-records.validator.js';

const router = Router({ mergeParams: true });

router.use(authenticate);

// GET /api/v1/pets/:petId/health-records?type=VACCINE
router.get('/', listHealthRecordsHandler);

// POST /api/v1/pets/:petId/health-records
router.post(
  '/',
  requirePetAccess('petId'),
  uploadHealthRecordAttachment,
  normalizeMultipartBody,
  validateBody(createHealthRecordSchema),
  createHealthRecordHandler
);

// GET /api/v1/pets/:petId/health-records/:recordId/attachment
router.get('/:recordId/attachment', getHealthRecordAttachmentHandler);

// GET /api/v1/pets/:petId/health-records/:recordId
router.get('/:recordId', getHealthRecordHandler);

// PUT /api/v1/pets/:petId/health-records/:recordId
router.put(
  '/:recordId',
  requireHealthRecordAccess('petId', 'recordId'),
  uploadHealthRecordAttachment,
  normalizeMultipartBody,
  validateBody(updateHealthRecordSchema),
  updateHealthRecordHandler
);

// DELETE /api/v1/pets/:petId/health-records/:recordId
router.delete('/:recordId', deleteHealthRecordHandler);

// Limpia el archivo temporal de multer ante cualquier error en validación o servicio
router.use(cleanupFileOnError);

export default router;
