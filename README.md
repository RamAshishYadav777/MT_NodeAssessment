# ProductHub

Simple product and category management system.

## Core Features

- **Product Management:** Full create, read, update, and delete functionality for products.
- **Category Organization:** Categorize products for better browsing and management.
- **Trash & Recovery:** Soft-delete products to a trash folder and restore them if needed. 
- **Image Handling:** Integrated file uploads for product photos.
- **Interactive UI:** Premium glassmorphism design with SweetAlert2 toaster notifications for real-time feedback.
- **Data Validation:** Automatic form checking with Joi to ensure data integrity.
- **Clean Architecture:** Split into modular controllers (Product, Category, Admin) for better organization.

## Project Structure
- `app/controllers`: Separate logic for products, categories, and the main dashboard.
- `app/models`: Database schemas for MongoDB.
- `app/routes`: Clean URL routing for admin and user views.
- `app/validators`: Validation rules for incoming data.
- `views`: Layout and EJS templates for the frontend.
