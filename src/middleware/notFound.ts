import { Request, Response } from 'express';

export const notFound = async (req: Request, res: Response) => {
  res.status(404).json({
    message: 'Route not Found!',
    path: req.originalUrl,
    date: Date(),
  });
};
