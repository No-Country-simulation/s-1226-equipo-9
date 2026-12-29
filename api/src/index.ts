import express from 'express';
import http from 'http';
import app from './app';
import { env } from './config/env';

const port = parseInt(env.PORT, 10) || 3000;

const server = http.createServer(app);

server.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});


