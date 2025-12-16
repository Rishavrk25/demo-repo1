import express from 'express';
import { uploadImage, uploadMultipleImages, deleteImage } from '../controllers/uploadController.js';

const router = express.Router();

// Upload single image
router.post('/single', uploadImage);

// Upload multiple images
router.post('/multiple', uploadMultipleImages);

// Delete image
router.delete('/delete', deleteImage);

export default router;
