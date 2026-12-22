import { CommentStatus, Post, PostStatus } from '../../generated/prisma/client';
import { SortOrder } from '../../generated/prisma/internal/prismaNamespace';
import { PostWhereInput } from '../../generated/prisma/models';
import { prisma } from '../lib/prisma';

type PostType = {
  content?: string;
  title: string;
  tags?: string[];
  isFeatured?: boolean;
};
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

const getAllPost = async ({
  search,
  tags,
  isFeatured,
  status,
  authorId,
  page,
  limit,
  skip,
  sortOrder,
  sortBy,
}: {
  search: string | undefined;
  tags: string[] | [];
  isFeatured: Boolean | undefined;
  status: PostStatus | undefined;
  authorId: string | undefined;
  page: number;
  limit: number;
  skip: number;
  sortOrder: string | undefined;
  sortBy: string | undefined;
}) => {
  const andConditions: PostWhereInput[] = [];
  if (search) {
    andConditions.push({
      OR: [
        {
          title: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          content: {
            contains: search,
            mode: 'insensitive',
          },
        },

        {
          tags: {
            has: search,
          },
        },
      ],
    });
  }
  if (tags.length > 0) {
    andConditions.push({
      tags: {
        hasEvery: tags as string[],
      },
    });
  }
  if (typeof isFeatured === 'boolean') {
    andConditions.push({
      isFeatured,
    });
  }
  if (status) {
    andConditions.push({ status });
  }
  if (authorId) {
    andConditions.push({ authorId });
  }
  const result = await prisma.post.findMany({
    take: limit,
    skip,
    where: {
      AND: andConditions,
    },
    include: {
      _count: {
        select: { comments: true },
      },
    },
    orderBy:
      sortBy && sortOrder
        ? {
            [sortBy]: sortOrder,
          }
        : { createdAt: 'desc' },
  });
  const total = await prisma.post.count({
    where: {
      AND: andConditions,
    },
  });

  const totalPage = Math.ceil(total / limit);
  return { result, pagination: { total, page, totalPage, limit, skip } };
};

const getSinglePost = async (id: string) => {
  const result = await prisma.$transaction(async (tx) => {
    await tx.post.update({
      where: {
        id: id,
      },

      data: {
        views: {
          increment: 1,
        },
      },
    });

    const postData = await tx.post.findUnique({
      where: {
        id: id,
      },
      include: {
        comments: {
          where: {
            parentId: null,
            status: CommentStatus.APPROVED,
          },
          orderBy: { createdAt: 'desc' },
          include: {
            replies: {
              where: {
                status: CommentStatus.APPROVED,
              },
              orderBy: { createdAt: 'asc' },
              include: {
                replies: {
                  where: {
                    status: CommentStatus.APPROVED,
                  },
                  orderBy: { createdAt: 'asc' },
                },
              },
            },
          },
        },
        _count: {
          select: { comments: true },
        },
      },
    });
    return postData;
  });
  return result;
};

const getMyPost = async (authorId: string) => {
  await prisma.user.findFirstOrThrow({
    where: {
      authorId,
      status: 'ACTIVE',
    },
    select: {
      id: true,
    },
  });

  const result = await prisma.post.findMany({
    where: {
      authorId: authorId,
    },
    include: {
      comments: {
        where: {
          parentId: null,
          status: CommentStatus.APPROVED,
        },
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          replies: {
            where: {
              status: CommentStatus.APPROVED,
            },
            orderBy: {
              createdAt: 'asc',
            },
            include: {
              replies: {
                where: {
                  status: CommentStatus.APPROVED,
                },
                orderBy: {
                  createdAt: 'asc',
                },
              },
            },
          },
        },
      },
      _count: {
        select: {
          comments: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
  if (result?.length === 0) {
    throw new Error('Post is not Found!');
  }

  const total = await prisma.post.count({
    where: {
      authorId,
    },
  });
  return { result, total };
};

const updatePost = async (
  payload: PostType,
  id: string,
  authorId: string,
  isAdmin: boolean,
) => {
  const postData = await prisma.post.findFirstOrThrow({
    where: {
      id,
    },
    select: {
      id: true,
      authorId: true,
    },
  });

  if (!isAdmin && postData.authorId !== authorId) {
    throw new Error('You are not authorized');
  }
  if (!isAdmin) {
    delete payload.isFeatured;
  }

  const result = await prisma.post.update({
    where: {
      id,
    },
    data: payload,
  });

  return result;
};

const deletePost = async (id: string, authorId: string, isAdmin: boolean) => {
  const postData = await prisma.post.findFirstOrThrow({
    where: {
      id,
    },
    select: {
      authorId: true,
    },
  });

  if (!isAdmin && postData.authorId !== authorId) {
    throw new Error('You are not authorized');
  }

  const result = await prisma.post.delete({
    where: {
      id,
    },
  });

  return result;
};

const statsPost = async (isAdmin: boolean) => {
  if (!isAdmin) {
    throw new Error('You are not authorized');
  }
  return await prisma.$transaction(async (tx) => {
    const [
      totalPost,
      draftPost,
      totalAchievedPost,
      totalPublishedPost,
      totalComment,
      commentStatus,
      totalUser,
      admin,
      totalUserCount,
      totalViews,
    ] = await Promise.all([
      await tx.post.count({}),
      await tx.post.count({
        where: {
          status: PostStatus.PUBLISHED,
        },
      }),

      await tx.post.count({
        where: {
          status: PostStatus.DRAFT,
        },
      }),
      await tx.post.count({
        where: {
          status: PostStatus.ARCHIVED,
        },
      }),
      await tx.comment.count({}),
      await tx.comment.count({
        where: {
          status: CommentStatus.APPROVED,
        },
      }),
      await tx.user.count({}),
      await tx.user.count({ where: { role: 'ADMIN' } }),
      await tx.user.count({ where: { role: 'USER' } }),
      await tx.post.aggregate({
        _sum: { views: true },
      }),
    ]);

    return {
      totalPost,
      draftPost,
      totalAchievedPost,
      totalPublishedPost,
      totalComment,
      commentStatus,
      totalUser,
      admin,
      totalUserCount,
      totalViews: totalViews._sum.views,
    };
  });
};
export const postService = {
  createPost,
  getAllPost,
  getSinglePost,
  getMyPost,
  updatePost,
  deletePost,
  statsPost,
};
