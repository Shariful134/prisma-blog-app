import { Request, Response } from 'express';

import { commentService } from './comment.service';

const createComment = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(400).json({
        error: 'Unauthorized',
      });
    }
    req.body.authorId = user.id;
    const result = await commentService.createComment(req.body);
    res.status(201).json({
      message: 'Comment created successfully',
      data: result,
    });
  } catch (err) {
    console.error(err);

    res.status(400).json({
      error: 'Comment creation failed',
      details: err instanceof Error ? err.message : err,
    });
  }
};

// const getAllPost = async (req: Request, res: Response) => {
//   try {
//     const { search } = req.query;
//     const isFeatured = req.query.isFeatured
//       ? req.query.isFeatured === 'true'
//         ? true
//         : req.query.isFeatured === 'false'
//           ? false
//           : undefined
//       : undefined;
//     //const tags = req.query.tags ? (req.query.tags as string).split(',') : [];
//     const tags =
//       typeof req.query.tags === 'string'
//         ? req.query.tags.split(',').map((tag) => tag.trim())
//         : [];
//     const searchString = typeof search === 'string' ? search : undefined;
//     const status = req.query.status as PostStatus;
//     const authorId = req.query.authorId as string | undefined;

//     const { page, limit, skip, sortOrder, sortBy } = paginationSorting(
//       req.query,
//     );

//     const result = await postService.getAllPost({
//       search: searchString,
//       tags,
//       isFeatured,
//       status,
//       authorId,
//       page,
//       limit,
//       skip,
//       sortOrder,
//       sortBy,
//     });

//     // let total;
//     // let remain;
//     // if (result.length) {
//     //   total = result.length;
//     // }
//     // if (result.length) {
//     //   remain = Math.max(Number(total) - (skip + result.length), 0);
//     // }
//     res.status(201).json({
//       message: 'Post Get successfully',
//       pagination: result.pagination,
//       data: result.result,
//     });
//   } catch (err) {
//     res.status(400).json({
//       error: 'Posts Get failed',
//       details: err,
//     });
//   }
// };
const getCommentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await commentService.getCommentById(id as string);
    res.status(201).json({
      message: 'Comment Get successfully',
      data: result,
    });
  } catch (err: any) {
    console.log('Error: ', err);
    res.status(400).json({
      error: 'Comment Get failed',
      details: err instanceof Error ? err.message : err,
      err,
    });
  }
};

const getCommentByAuthorId = async (req: Request, res: Response) => {
  try {
    const { authorId } = req.params;

    const result = await commentService.getCommentByAuthorId(
      authorId as string,
    );
    console.log('COMETS GET RESLT :', authorId, result);

    res.status(201).json({
      message: 'Comment Get successfully',
      data: result,
    });
  } catch (err) {
    res.status(400).json({
      error: 'Comment Get failed',
      details: err instanceof Error ? err.message : err,
      err,
    });
  }
};

const deleteComment = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    const { id } = req.params;

    const result = await commentService.deleteComment(user, id as string);

    res.status(201).json({
      message: 'Comment Deleted successfully',
      data: result,
    });
  } catch (err) {
    res.status(400).json({
      error: 'Comment Delete failed',
      details: err instanceof Error ? err.message : err,
      err,
    });
  }
};

const updateComment = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    const { id } = req.params;
    if (!user) {
      return res.status(400).json({
        error: 'Unauthorized',
      });
    }
    req.body.authorId = user.id;
    const result = await commentService.updateComment(req.body, id as string);
    res.status(201).json({
      message: 'Comment Updated successfully',
      data: result,
    });
  } catch (err) {
    console.error(err);

    res.status(400).json({
      error: 'Comment Updated failed',
      details: err instanceof Error ? err.message : err,
    });
  }
};

const moderateComment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await commentService.moderateComment(id as string, req.body);
    res.status(201).json({
      message: 'Comment Updated successfully',
      data: result,
    });
  } catch (err) {
    console.error(err);

    res.status(400).json({
      error: 'Comment Updated failed',
      details: err instanceof Error ? err.message : err,
    });
  }
};

export const commentController = {
  createComment,
  getCommentById,
  getCommentByAuthorId,
  deleteComment,
  updateComment,
  moderateComment,
};
