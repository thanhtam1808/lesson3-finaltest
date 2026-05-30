import { Router } from 'express';
import { getTeacherPositions, createTeacherPosition } from '../controllers/teacherPosition.controller.js';

const router = Router();

router.get('/', getTeacherPositions);
router.post('/', createTeacherPosition);

export default router;
