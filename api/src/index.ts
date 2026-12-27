import express from 'express';
import http from 'http';
import app from './app';
import { env } from './config/env';

const port = parseInt(process.env.PORT || '3000', 10);

const server = http.createServer(app);

server.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

