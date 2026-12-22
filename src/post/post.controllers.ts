import { Request, Response } from 'express';
import { postService } from './post.services';
import { PostStatus } from '../../generated/prisma/enums';
import paginationSorting from '../helpers/paginationSorting';
import { UserRole } from '../middleware/authMiddleware';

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
    // const user = req.user;
    // console.log('User Data: ,', user);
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

    const { page, limit, skip, sortOrder, sortBy } = paginationSorting(
      req.query,
    );

    const result = await postService.getAllPost({
      search: searchString,
      tags,
      isFeatured,
      status,
      authorId,
      page,
      limit,
      skip,
      sortOrder,
      sortBy,
    });

    res.status(201).json({
      message: 'Post Get successfully',
      pagination: result.pagination,
      data: result.result,
    });
  } catch (err) {
    res.status(400).json({
      error: 'Posts Get failed',
      details: err instanceof Error ? err.message : err,
    });
  }
};
const getSinglePost = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await postService.getSinglePost(id as string);
    res.status(201).json({
      message: 'Post Get successfully',
      data: result,
    });
  } catch (err) {
    res.status(400).json({
      error: 'Post Get failed',
      details: err instanceof Error ? err.message : err,
    });
  }
};

const getMyPost = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    req.body = req.user;

    const result = await postService.getMyPost(user?.id as string);
    res.status(201).json({
      message: 'Post Get successfully',
      data: result,
    });
  } catch (err) {
    res.status(400).json({
      error: 'Post Get failed',
      details: err instanceof Error ? err.message : err,
    });
  }
};

const updatePost = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = req.user;
    const isAdmin = user?.role === UserRole.ADMIN;
    // console.log('payload: ', id, req.body, user?.id as string);

    const result = await postService.updatePost(
      req.body,
      id as string,
      user?.id as string,
      isAdmin as boolean,
    );
    res.status(201).json({
      message: 'Updated Post successfully',
      data: result,
    });
  } catch (err) {
    res.status(400).json({
      error: 'Post Updated failed',
      details: err instanceof Error ? err.message : err,
    });
  }
};

const deletePost = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = req.user;
    console.log('User Data: ,', user);
    const isAdmin = user?.role === UserRole.ADMIN;

    const result = await postService.deletePost(
      id as string,
      user?.id as string,
      isAdmin as boolean,
    );
    res.status(201).json({
      message: 'Deleted Post successfully',
      data: result,
    });
  } catch (err) {
    res.status(400).json({
      error: 'Post Deleted failed',
      details: err instanceof Error ? err.message : err,
    });
  }
};

const statsPost = async (req: Request, res: Response) => {
  try {
    // const { id } = req.params;
    const user = req.user;
    // console.log('User Data: ,', user);
    const isAdmin = user?.role === UserRole.ADMIN;

    const result = await postService.statsPost(isAdmin);
    res.status(201).json({
      message: 'Statistic Post successfully',
      data: result,
    });
  } catch (err) {
    res.status(400).json({
      error: 'Post Statistic failed',
      details: err instanceof Error ? err.message : err,
    });
  }
};

export const postController = {
  createPost,
  getAllPost,
  getSinglePost,
  getMyPost,
  updatePost,
  deletePost,
  statsPost,
};
