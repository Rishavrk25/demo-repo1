import express from 'express';
import router from './routes/productRoutes.js';
import cors from 'cors';
const app = express();
import dotenv from 'dotenv';
dotenv.config();


app.use(cors({
  origin: [
    process.env.FRONTEND_URL
  ],
  credentials: true
}));
app.use(express.urlencoded({ extended: true })); // To parse URL-encoded request bodies
app.use(express.json()); // To parse JSON request bodies
app.use('/api/v1', router);

export default app;