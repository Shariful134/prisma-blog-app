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
  // authMiddleware(UserRole.USER),
  commentController.getCommentById,
);

router.get(
  '/author/:authorId',
  // authMiddleware(UserRole.USER),
  commentController.getCommentByAuthorId,
);

router.delete(
  '/delete/:id',
  authMiddleware(UserRole.USER),
  commentController.deleteComment,
);

router.patch(
  '/update/:id',
  authMiddleware(UserRole.USER),
  commentController.updateComment,
);

router.patch(
  '/updateStatus/:id',
  authMiddleware(UserRole.ADMIN),
  commentController.moderateComment,
);

export const commentsRouter: Router = router;
