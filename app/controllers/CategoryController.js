const Category = require('../models/Category');
const { categorySchema } = require('../validators');
const slugify = require('slugify');

class CategoryController {
    // get all cats
    async listCategories(req, res) {
        try {
            const categories = await Category.find({ isDeleted: false }).sort({ createdAt: -1 });
            return res.render('admin/categories/index', { 
                title: 'Categories', 
                categories,
                active: 'categories'
            });
        } catch (err) {
            return res.redirect('/admin');
        }
    }

    // add cat page
    addCategory(req, res) {
        return res.render('admin/categories/add', { title: 'Add Category', active: 'categories', errors: null, old: null });
    }

    // save cat to db
    async saveCategory(req, res) {
        try {
            const { error } = categorySchema.validate(req.body, { abortEarly: false });
            if (error) {
                return res.render('admin/categories/add', { 
                    title: 'Add Category', 
                    active: 'categories', 
                    errors: error.details,
                    old: req.body
                });
            }
            
            const { name } = req.body;
            const slug = slugify(name, { lower: true, strict: true });
            
            await Category.create({ name, slug });
            
            req.flash('success_msg', 'Category added successfully!');
            return res.redirect('/admin/categories');
        } catch (err) {
            console.error('Save Category Error:', err);
            req.flash('error_msg', 'Error while saving category: ' + err.message);
            return res.redirect('/admin/categories/add');
        }
    }

    // edit cat page
    async editCategory(req, res) {
        try {
            const category = await Category.findById(req.params.id);
            if (!category) return res.status(404).send('Category not found');
            return res.render('admin/categories/edit', { title: 'Edit Category', category, active: 'categories', errors: null });
        } catch (err) {
            return res.redirect('/admin/categories');
        }
    }

    // update cat info
    async updateCategory(req, res) {
        try {
            const { error } = categorySchema.validate(req.body, { abortEarly: false });
            const category = await Category.findById(req.params.id);
            if (error) {
                return res.render('admin/categories/edit', { 
                    title: 'Edit Category', 
                    active: 'categories', 
                    errors: error.details,
                    category: { ...category.toObject(), name: req.body.name }
                });
            }
            
            const { name } = req.body;
            const slug = slugify(name, { lower: true, strict: true });
            
            await Category.findByIdAndUpdate(req.params.id, { name, slug });
            
            req.flash('success_msg', 'Category updated successfully!');
            return res.redirect('/admin/categories');
        } catch (err) {
            console.error('Update Category Error:', err);
            req.flash('error_msg', 'Error while updating category.');
            return res.redirect('/admin/categories');
        }
    }

    // soft delete cat
    async deleteCategory(req, res) {
        try {
            await Category.findByIdAndUpdate(req.params.id, { isDeleted: true });
            req.flash('success_msg', 'Category deleted successfully!');
            return res.redirect('/admin/categories');
        } catch (err) {
            req.flash('error_msg', 'Error deleting category.');
            return res.redirect('/admin/categories');
        }
    }
}

module.exports = new CategoryController();
