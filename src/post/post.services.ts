import { Post } from '../../generated/prisma/client';
import { prisma } from '../lib/prisma';

// Omit is Utility Type
const createPost = async (
  data: Omit<Post, 'id' | 'createdAt' | 'updatedAT' | 'authorId'>,
  userId: string,
) => {
  const result = await prisma.post.create({
    data: {
      ...data,
      authorId: userId,
    },
  });
  return result;
};

const getAllPost = async (payload: { search: string | undefined }) => {
  const result = await prisma.post.findMany({
    where: {
      title: {
        contains: payload.search,
        mode: 'insensitive',
      },
    },
  });
  return result;
};
export const postService = {
  createPost,
  getAllPost,
};
