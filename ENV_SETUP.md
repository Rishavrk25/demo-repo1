# Environment Variables Setup Guide

This document explains how to configure environment variables for both the frontend and backend of your E-commerce application.

## Overview

The application now uses environment variables to manage API URLs and sensitive configuration data. This allows you to easily switch between development and production environments.

## Frontend Setup (Vite + React)

### Location
- **Environment File**: `Frontend/.env`
- **Example File**: `Frontend/.env.example`

### Configuration

1. **Create your `.env` file** in the `Frontend` directory:
   ```bash
   cd Frontend
   cp .env.example .env
   ```

2. **Edit the `.env` file** with your configuration:
   ```env
   # For local development
   VITE_API_URL=http://localhost:8080

   # For production (update with your deployed backend URL)
   # VITE_API_URL=https://priyankas-collection.onrender.com
   ```

### Important Notes for Frontend

- **Vite Prefix**: All environment variables in Vite must be prefixed with `VITE_` to be exposed to the client-side code.
- **Restart Required**: After changing `.env` files, you must restart the development server for changes to take effect.
- **Build Time**: Environment variables are embedded at build time, so rebuild your app when deploying to production.

### How It Works

The frontend uses a centralized API configuration file:
- **File**: `Frontend/src/config/api.config.js`
- **Usage**: Import `API_BASE_URL` or `getApiUrl()` in your components

Example:
```javascript
import { API_BASE_URL } from '../config/api.config';

// Use in fetch calls
const response = await fetch(`${API_BASE_URL}/products`);
```

## Backend Setup (Node.js + Express)

### Location
- **Environment File**: `Backend/.env`
- **Example File**: `Backend/.env.example`

### Configuration

1. **Create your `.env` file** in the `Backend` directory:
   ```bash
   cd Backend
   cp .env.example .env
   ```

2. **Edit the `.env` file** with your actual credentials:
   ```env
   # Server Configuration
   PORT=8080
   NODE_ENV=development

   # Frontend URL for CORS
   FRONTEND_URL=http://localhost:5173

   # MongoDB Connection
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority

   # JWT Secret (use a strong random string)
   JWT_SECRET=your_super_secret_jwt_key_here

   # Cloudinary Configuration
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret

   # Razorpay Configuration
   RAZORPAY_API_KEY=your_razorpay_key_id
   RAZORPAY_SECRET_KEY=your_razorpay_secret_key
   ```

### Important Notes for Backend

- **Security**: Never commit your `.env` file to version control. It's already added to `.gitignore`.
- **Production**: When deploying to services like Render, set these environment variables in the service's dashboard.
- **Restart Required**: Restart your server after changing environment variables.

## Deployment Guide

### Frontend Deployment (Render/Vercel/Netlify)

1. **Set Environment Variables** in your hosting platform:
   - `VITE_API_URL` = Your deployed backend URL (e.g., `https://your-backend.onrender.com`)

2. **Build Command**: `npm run build`
3. **Publish Directory**: `dist`

### Backend Deployment (Render/Heroku)

1. **Set all environment variables** from your `.env` file in the hosting platform's dashboard
2. **Important Variables to Set**:
   - `PORT` (usually auto-set by the platform)
   - `NODE_ENV=production`
   - `FRONTEND_URL` (your deployed frontend URL)
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `CLOUDINARY_*` variables
   - `RAZORPAY_*` variables

## Files Modified

The following files now use environment variables instead of hardcoded URLs:

### Frontend
- `src/api.js` - Axios instance configuration
- `src/config/api.config.js` - Centralized API configuration (NEW)
- `src/pages/ProductDetails.jsx`
- `src/pages/LoginPage.jsx`
- `src/pages/Checkout.jsx`
- `src/pages/Contact.jsx`
- `src/pages/AddProduct.jsx`
- `src/pages/AdminDashboard.jsx`
- `src/context/UserContext.jsx`

### Backend
- `server.js` - Uses `FRONTEND_URL` for CORS configuration

## Testing Your Setup

### Local Development

1. **Start Backend**:
   ```bash
   cd Backend
   npm start
   # Should run on http://localhost:8080
   ```

2. **Start Frontend**:
   ```bash
   cd Frontend
   npm run dev
   # Should run on http://localhost:5173
   ```

3. **Verify**: Check browser console for any API connection errors

### Production

1. Ensure all environment variables are set in your hosting platforms
2. Deploy backend first, note the URL
3. Update frontend `VITE_API_URL` with backend URL
4. Deploy frontend
5. Test all features (login, products, checkout, etc.)

## Troubleshooting

### Frontend can't connect to backend
- Check that `VITE_API_URL` is set correctly
- Verify the backend is running and accessible
- Check browser console for CORS errors

### Backend CORS errors
- Ensure `FRONTEND_URL` in backend `.env` matches your frontend URL
- For local development, it should be `http://localhost:5173`

### Environment variables not updating
- Restart your development server
- For Vite, clear cache: `rm -rf node_modules/.vite`
- Rebuild the application

## Security Best Practices

1. ✅ Never commit `.env` files to Git
2. ✅ Use strong, random values for `JWT_SECRET`
3. ✅ Rotate API keys regularly
4. ✅ Use different credentials for development and production
5. ✅ Keep `.env.example` updated but without actual values
6. ✅ Use environment-specific configurations

## Need Help?

If you encounter issues:
1. Check that all required environment variables are set
2. Verify the values are correct (no extra spaces, quotes, etc.)
3. Restart your development servers
4. Check the application logs for specific error messages
