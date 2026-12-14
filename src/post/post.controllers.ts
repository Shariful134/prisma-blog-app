import { Request, Response } from 'express';
import { postService } from './post.services';
import { PostStatus } from '../../generated/prisma/enums';

const createPost = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(400).json({
        error: 'Unauthorized',
      });
    }
    const result = await postService.createPost(req.body, user.id);
    res.status(201).json({
      message: 'Post created successfully',
      data: result,
    });
  } catch (err) {
    console.error(err);

    res.status(400).json({
      error: 'Post creation failed',
      details: err instanceof Error ? err.message : err,
    });
  }
};

const getAllPost = async (req: Request, res: Response) => {
  try {
    const { search } = req.query;
    const isFeatured = req.query.isFeatured
      ? req.query.isFeatured === 'true'
        ? true
        : req.query.isFeatured === 'false'
          ? false
          : undefined
      : undefined;
    //const tags = req.query.tags ? (req.query.tags as string).split(',') : [];
    const tags =
      typeof req.query.tags === 'string'
        ? req.query.tags.split(',').map((tag) => tag.trim())
        : [];
    const searchString = typeof search === 'string' ? search : undefined;
    const status = req.query.status as PostStatus;
    const authorId = req.query.authorId as string | undefined;

    const result = await postService.getAllPost({
      search: searchString,
      tags,
      isFeatured,
      status,
      authorId,
    });

    res.status(201).json({
      message: 'Post Get successfully',
      data: result,
    });
  } catch (err) {
    res.status(400).json({
      error: 'Post Get failed',
      details: err,
    });
  }
};
export const postController = {
  createPost,
  getAllPost,
};
