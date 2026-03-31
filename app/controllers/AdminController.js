const Category = require('../models/Category');
const Product = require('../models/Product');

class AdminController {
    // main dashboard
    async dashboard(req, res) {
        try {
            const totalProducts = await Product.countDocuments({ isDeleted: false });
            const totalCategories = await Category.countDocuments({ isDeleted: false });
            
            return res.render('admin/dashboard', { 
                title: 'Admin Dashboard',
                totalProducts, 
                totalCategories,
                active: 'dashboard'
            });
        } catch (err) {
            console.error('Dashboard Error:', err);
            req.flash('error_msg', 'Server error loading dashboard');
            return res.redirect('/');
        }
    }
}

module.exports = new AdminController();
