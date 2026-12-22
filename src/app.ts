import express from 'express';
import { postRouter } from './post/post.routes';
const app = express();
import cors from 'cors';

import { toNodeHandler } from 'better-auth/node';
import { auth } from './lib/auth';
import { commentsRouter } from './comment/comment.routes';
import errorHandler from './middleware/globalErrorHandler';

app.use(
  cors({
    origin: process.env.APP_URL || 'http://localhost:4000',
    credentials: true,
  }),
);
app.use(express.json());

app.all('/api/auth/*splat', toNodeHandler(auth));

app.get('/', (req, res) => {
  res.send('Hello Shariful islam, Your server is working perfectly');
});

app.use('/post', postRouter);
app.use('/comments', commentsRouter);

app.use(errorHandler);
export default app;
