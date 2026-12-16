import express, { Router } from 'express';
import { authMiddleware, UserRole } from '../middleware/authMiddleware';
import { commentController } from './comment.controller';

const router = express.Router();

router.post(
  '/',
  authMiddleware(UserRole.USER),
  commentController.createComment,
);

router.get(
  '/:id',
  authMiddleware(UserRole.USER),
  commentController.getCommentById,
);

router.get(
  '/author/:authorId',
  // authMiddleware(UserRole.USER),
  commentController.getCommentByAuthorId,
);

export const commentsRouter: Router = router;
