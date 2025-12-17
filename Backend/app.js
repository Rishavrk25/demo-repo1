import express from 'express';
import router from './routes/productRoutes.js';

const app = express();
import dotenv from 'dotenv';
dotenv.config();



app.use(express.urlencoded({ extended: true })); // To parse URL-encoded request bodies
app.use(express.json()); // To parse JSON request bodies
app.use('/api/v1', router);

export default app;