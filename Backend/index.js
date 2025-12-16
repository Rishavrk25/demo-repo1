import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRouter from './routes/authRouter.js';
import paymentRoutes from './routes/paymentRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import addressRoutes from './routes/addressRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import productsRouter from './routes/productsRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import './models/dbConnection.js';
import AddressModel from './models/addressModel.js';
import WishlistModel from './models/wishlistModel.js';
import OrderModel from './models/orderModel.js';

dotenv.config();
if (!process.env.RAZORPAY_API_KEY || !process.env.RAZORPAY_SECRET_KEY) {
  dotenv.config({ path: './config/config.env' });
}

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.get('/', (req, res) => {
  res.send('Hello, World!');
});

app.use('/auth', authRouter);
app.use('/payments', paymentRoutes);
app.use('/orders', orderRoutes);
app.use('/wishlist', wishlistRoutes);
app.use('/addresses', addressRoutes);
app.use('/admin', adminRoutes);
app.use('/cart', cartRoutes);
app.use('/products', productsRouter);
app.use('/contact', contactRoutes);
app.use('/upload', uploadRoutes);

app.get('/users/data', async (req, res) => {
  try {
    const email = req.query.email;
    if (!email) return res.status(400).json({ error: 'Missing email' });
    const addresses = await AddressModel.find({ email }).sort({ createdAt: -1 });
    const wishlistDoc = await WishlistModel.findOne({ email });
    const orders = await OrderModel.find({ email }).sort({ createdAt: -1 });
    return res.json({
      savedAddresses: addresses,
      wishlist: wishlistDoc?.items || [],
      orderHistory: orders,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
