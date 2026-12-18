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
  const commentData = await prisma.comment.findFirst({
    where: {
      id,
    },
  });
  if (!commentData) {
    throw new Error('Data is not Found!');
  }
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
  if (!result) {
    throw new Error('Data is not Found!');
  }
  console.log('SERVICE :', authorId, result);

  return result;
};

const deleteComment = async (user: any, id: string) => {
  const commentData = await prisma.comment.findFirst({
    where: {
      id: id,
      authorId: user.id,
    },

    select: {
      id: true,
    },
  });
  if (!commentData) {
    throw new Error('Data is not Found!');
  }
  const result = await prisma.comment.delete({
    where: {
      id: commentData.id,
    },
  });
  return result;
};

const updateComment = async (
  data: { content?: string; status?: CommentStatus; authorId: string },
  id: string,
) => {
  const commentData = await prisma.comment.findFirst({
    where: {
      id: id,
      authorId: data?.authorId,
    },
  });
  if (!commentData) {
    throw new Error('Data is not Found!');
  }

  return await prisma.comment.update({
    where: {
      id: id,
    },
    data: {
      content: data.content,
      status: data.status,
    },
  });
};
const moderateComment = async (id: string, data: { status: CommentStatus }) => {
  const commentData = await prisma.comment.findUniqueOrThrow({
    where: {
      id,
    },
    select: {
      id: true,
      status: true,
    },
  });

  if (commentData.status === `${data.status}`) {
    throw new Error(
      `Your provided status: ${data.status} is already up to date`,
    );
  }
  const result = await prisma.comment.update({
    where: {
      id,
    },
    data,
  });
  return result;
};
export const commentService = {
  createComment,
  getCommentById,
  getCommentByAuthorId,
  deleteComment,
  updateComment,
  moderateComment,
};
