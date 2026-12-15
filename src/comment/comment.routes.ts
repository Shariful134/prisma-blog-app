import express, { Router } from 'express';
import { authMiddleware, UserRole } from '../middleware/authMiddleware';
import { commentController } from './comment.controller';

const router = express.Router();

router.post(
  '/',
  authMiddleware(UserRole.USER),
  commentController.createComment,
);
export const commentsRouter: Router = router;
