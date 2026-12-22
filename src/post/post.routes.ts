import express, { NextFunction, Request, Response } from 'express';
import { postController } from './post.controllers';
import { authMiddleware, UserRole } from '../middleware/authMiddleware';

const router = express.Router();

router.post(
  '/',
  authMiddleware(UserRole.USER, UserRole.ADMIN),
  postController.createPost,
);
router.get(
  '/',
  authMiddleware(UserRole.USER, UserRole.ADMIN),
  postController.getAllPost,
);

router.get('/stats/', authMiddleware(UserRole.ADMIN), postController.statsPost);

router.get(
  '/my-post',
  authMiddleware(UserRole.USER, UserRole.ADMIN),
  postController.getMyPost,
);
router.get(
  '/:id',
  authMiddleware(UserRole.USER, UserRole.ADMIN),
  postController.getSinglePost,
);

router.patch(
  '/update/:id',
  authMiddleware(UserRole.USER, UserRole.ADMIN),
  postController.updatePost,
);

router.delete(
  '/delete/:id',
  authMiddleware(UserRole.USER, UserRole.ADMIN),
  postController.deletePost,
);

router.delete(
  '/delete/:id',
  authMiddleware(UserRole.USER, UserRole.ADMIN),
  postController.deletePost,
);

export const postRouter = router;
