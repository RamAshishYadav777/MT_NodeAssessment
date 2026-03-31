const express = require('express');
const router = express.Router();
const adminController = require('../controllers/AdminController');
const productController = require('../controllers/ProductController');
const categoryController = require('../controllers/CategoryController');
const multer = require('multer');
const path = require('path');

// upload config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, './public/uploads');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only images are allowed!'), false);
        }
    }
});

// main admin
router.get('/', (req, res) => adminController.dashboard(req, res));

// manage categories
router.get('/categories', (req, res) => categoryController.listCategories(req, res));
router.get('/categories/create', (req, res) => categoryController.addCategory(req, res));
router.post('/categories/save', (req, res) => categoryController.saveCategory(req, res));
router.get('/categories/edit/:id', (req, res) => categoryController.editCategory(req, res));
router.post('/categories/update/:id', (req, res) => categoryController.updateCategory(req, res));
router.get('/categories/delete/:id', (req, res) => categoryController.deleteCategory(req, res));

// manage products
router.get('/products', (req, res) => productController.listProducts(req, res));
router.get('/products/create', (req, res) => productController.addProduct(req, res));
router.post('/products/save', upload.single('image'), (req, res) => productController.saveProduct(req, res));
router.get('/products/edit/:id', (req, res) => productController.editProduct(req, res));
router.post('/products/update/:id', upload.single('image'), (req, res) => productController.updateProduct(req, res));
router.get('/products/delete/:id', (req, res) => productController.softDeleteProduct(req, res));

// recovery stuff
router.get('/products/trash', (req, res) => productController.listTrash(req, res));
router.get('/products/restore/:id', (req, res) => productController.restoreProduct(req, res));
router.get('/products/permanent-delete/:id', (req, res) => productController.permanentDeleteProduct(req, res));

module.exports = router;
