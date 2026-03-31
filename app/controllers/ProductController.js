const Product = require('../models/Product');
const Category = require('../models/Category');
const { productSchema } = require('../validators');
const fs = require('fs');
const path = require('path');
const slugify = require('slugify');

class ProductController {
    // delete images from uploads
    deleteFile(filename) {
        if (filename) {
            const filePath = path.join(__dirname, '../../public/uploads', filename);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }
    }

    // load products for admin table
    async listProducts(req, res) {
        try {
            const products = await Product.find({ isDeleted: false }).populate('category').sort({ createdAt: -1 });
            return res.render('admin/products/index', { 
                title: 'Products', 
                products,
                active: 'products'
            });
        } catch (err) {
            return res.redirect('/admin');
        }
    }

    // show add product page
    async addProduct(req, res) {
        try {
            const categories = await Category.find({ isDeleted: false });
            return res.render('admin/products/add', { title: 'Add Product', categories, active: 'products', errors: null, old: null });
        } catch (err) {
            return res.redirect('/admin/products');
        }
    }

    // save new product to db
    async saveProduct(req, res) {
        try {
            const { error } = productSchema.validate(req.body, { abortEarly: false });
            if (error || !req.file) {
                const categories = await Category.find({ isDeleted: false });
                if (req.file) this.deleteFile(req.file.filename);
                
                const detailedErrors = error ? error.details : [];
                if (!req.file) detailedErrors.push({ message: 'Product image is required.' });

                return res.render('admin/products/add', { 
                    title: 'Add Product', 
                    active: 'products', 
                    errors: detailedErrors,
                    categories,
                    old: req.body
                });
            }
            const { name, category, description } = req.body;
            const slug = slugify(name, { lower: true, strict: true });
            await Product.create({ name, slug, category, description, image: req.file.filename });
            req.flash('success_msg', 'Product added successfully!');
            return res.redirect('/admin/products');
        } catch (err) {
            console.error('Save Product Error:', err);
            if (req.file) this.deleteFile(req.file.filename);
            req.flash('error_msg', 'Error saving product.');
            return res.redirect('/admin/products/add');
        }
    }

    // edit existing product
    async editProduct(req, res) {
        try {
            const product = await Product.findById(req.params.id);
            const categories = await Category.find({ isDeleted: false });
            return res.render('admin/products/edit', { title: 'Edit Product', product, categories, active: 'products', errors: null });
        } catch (err) {
            return res.redirect('/admin/products');
        }
    }

    // update product details
    async updateProduct(req, res) {
        try {
            const { error } = productSchema.validate(req.body, { abortEarly: false });
            const product = await Product.findById(req.params.id);
            if (error) {
                const categories = await Category.find({ isDeleted: false });
                if (req.file) this.deleteFile(req.file.filename);
                return res.render('admin/products/edit', { 
                    title: 'Edit Product', 
                    active: 'products', 
                    errors: error.details,
                    product: { ...product.toObject(), ...req.body },
                    categories
                });
            }
            
            const { name, category, description } = req.body;
            const slug = slugify(name, { lower: true, strict: true });
            const updateData = { name, slug, category, description };
            
            if (req.file) {
                this.deleteFile(product.image);
                updateData.image = req.file.filename;
            }
            
            await Product.findByIdAndUpdate(req.params.id, updateData);
            req.flash('success_msg', 'Product updated successfully!');
            return res.redirect('/admin/products');
        } catch (err) {
            console.error('Update Product Error:', err);
            if (req.file) this.deleteFile(req.file.filename);
            req.flash('error_msg', 'Error while updating product.');
            return res.redirect('/admin/products');
        }
    }

    // move to trash
    async softDeleteProduct(req, res) {
        try {
            await Product.findByIdAndUpdate(req.params.id, { isDeleted: true, deletedAt: new Date() });
            req.flash('success_msg', 'Moved to trash!');
            return res.redirect('/admin/products');
        } catch (err) {
            req.flash('error_msg', 'Error deleting product.');
            return res.redirect('/admin/products');
        }
    }

    // show trash list
    async listTrash(req, res) {
        try {
            const products = await Product.find({ isDeleted: true }).populate('category').sort({ updatedAt: -1 });
            return res.render('admin/products/trash', { 
                title: 'Trash Products', 
                products,
                active: 'products'
            });
        } catch (err) {
            return res.redirect('/admin/products');
        }
    }

    // restore product from trash
    async restoreProduct(req, res) {
        try {
            await Product.findByIdAndUpdate(req.params.id, { isDeleted: false, deletedAt: null });
            req.flash('success_msg', 'Product restored successfully!');
            return res.redirect('/admin/products/trash');
        } catch (err) {
            return res.redirect('/admin/products/trash');
        }
    }

    // delete product forever
    async permanentDeleteProduct(req, res) {
        try {
            const product = await Product.findById(req.params.id);
            if (product) {
                this.deleteFile(product.image);
                await Product.findByIdAndDelete(req.params.id);
            }
            req.flash('success_msg', 'Product permanently deleted!');
            return res.redirect('/admin/products/trash');
        } catch (err) {
            return res.redirect('/admin/products/trash');
        }
    }
}

module.exports = new ProductController();
