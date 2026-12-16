import { CommentStatus } from '../../generated/prisma/enums';
import { prisma } from '../lib/prisma';

export type TComment = {
  content: string;
  authorId: string;
  postId: string;
  parentId?: string;
  commentId?: string;
  status?: CommentStatus;
  id?: string;
};

const createComment = async (payload: TComment) => {
  if (payload.postId) {
    await prisma.post.findUniqueOrThrow({
      where: {
        id: payload.postId,
      },
    });
  }
  if (payload.parentId) {
    await prisma.comment.findUniqueOrThrow({
      where: {
        id: payload.parentId,
      },
    });
  }

  const result = await prisma.comment.create({
    data: payload,
  });

  return result;
};

const getCommentById = async (id: string) => {
  const result = await prisma.comment.findUnique({
    where: {
      id: id,
    },
    include: {
      post: {
        select: {
          id: true,
          title: true,
          views: true,
        },
      },
    },
  });
  return result;
};

const getCommentByAuthorId = async (authorId: string) => {
  const result = await prisma.comment.findMany({
    where: {
      authorId,
    },
    orderBy: { createdAt: 'desc' },
    include: {
      post: {
        select: {
          id: true,
          title: true,
          content: true,
        },
      },
    },
  });

  return result;
};
export const commentService = {
  createComment,
  getCommentById,
  getCommentByAuthorId,
};
