# Cloudinary Setup Guide for Image Upload

This guide will help you set up Cloudinary for multiple image uploads in your eCommerce application.

## Step 1: Create a Cloudinary Account

1. Go to [https://cloudinary.com/](https://cloudinary.com/)
2. Click "Sign Up" and create a free account
3. Verify your email address

## Step 2: Get Your Cloudinary Credentials

1. After logging in, you'll be redirected to your Dashboard
2. On the Dashboard, you'll see:
   - **Cloud Name**
   - **API Key**
   - **API Secret**
3. Copy these three values

## Step 3: Update Your .env File

Open `Backend/.env` and replace the placeholder values with your actual Cloudinary credentials:

```env
CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
CLOUDINARY_API_KEY=your_actual_api_key
CLOUDINARY_API_SECRET=your_actual_api_secret
```

## Step 4: Restart Your Backend Server

After updating the .env file, restart your backend server for the changes to take effect.

## Features Implemented

### Backend
- ✅ Cloudinary integration with upload controller
- ✅ Multiple image upload endpoint (`/upload/multiple`)
- ✅ Single image upload endpoint (`/upload/single`)
- ✅ Image deletion endpoint (`/upload/delete`)
- ✅ Automatic image optimization (max 1000x1000px, auto quality)
- ✅ Images stored in `ecommerce/products` folder on Cloudinary
- ✅ Increased body size limit to 50mb for base64 uploads

### Frontend
- ✅ Multiple file selection with preview
- ✅ Drag-and-drop file upload interface
- ✅ Image preview grid with thumbnails
- ✅ Remove individual images before upload
- ✅ Upload progress indication
- ✅ Automatic conversion of files to base64
- ✅ Upload to Cloudinary before product creation
- ✅ Error handling and user feedback

## How to Use

1. Navigate to Admin Dashboard → Add Product
2. Fill in the product details
3. Click on the "Click to upload images" area
4. Select one or multiple images from your computer
5. Preview the selected images
6. Remove any unwanted images by hovering and clicking the X button
7. Fill in remaining product details
8. Click "Add Product"
9. Images will be uploaded to Cloudinary first, then the product will be created with the Cloudinary URLs

## API Endpoints

### Upload Multiple Images
```
POST http://localhost:8080/upload/multiple
Content-Type: application/json

Body:
{
  "images": ["base64_image_1", "base64_image_2", ...]
}

Response:
{
  "success": true,
  "images": [
    { "url": "https://...", "publicId": "..." },
    { "url": "https://...", "publicId": "..." }
  ]
}
```

### Upload Single Image
```
POST http://localhost:8080/upload/single
Content-Type: application/json

Body:
{
  "image": "base64_image_data"
}

Response:
{
  "success": true,
  "url": "https://...",
  "publicId": "..."
}
```

### Delete Image
```
DELETE http://localhost:8080/upload/delete
Content-Type: application/json

Body:
{
  "publicId": "ecommerce/products/image_id"
}

Response:
{
  "success": true,
  "message": "Image deleted successfully"
}
```

## Troubleshooting

### Images not uploading
- Check that your Cloudinary credentials are correct in `.env`
- Ensure the backend server has been restarted after updating `.env`
- Check browser console for error messages
- Verify file sizes are under 10MB each

### "Failed to upload images" error
- Check your Cloudinary account quota (free tier has limits)
- Verify your API credentials are correct
- Check backend server logs for detailed error messages

### Preview not showing
- Ensure you're selecting valid image files (PNG, JPG, WEBP)
- Check browser console for errors

## Notes

- Free Cloudinary tier includes:
  - 25 GB storage
  - 25 GB bandwidth per month
  - 25,000 transformations per month
- Images are automatically optimized for web
- All uploaded images are stored in the `ecommerce/products` folder on Cloudinary
- Image URLs are permanent and can be used directly in your application
