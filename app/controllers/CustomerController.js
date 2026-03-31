const Product = require('../models/Product');
const Category = require('../models/Category');

class CustomerController {
    // LIST PRODUCTS with Advanced Filtering
    async listProducts(req, res) {
        try {
            const { search, category } = req.query;
            let query = { isDeleted: false };
            
            // CATEGORY
            if (category) {
                query.category = category;
            }

            // SEARCH (Name or Description)
            if (search) {
                query.$or = [
                    { name: new RegExp(search, 'i') },
                    { description: new RegExp(search, 'i') }
                ];
            }

            const products = await Product.find(query).populate('category').sort({ createdAt: -1 });
            const categories = await Category.find({ isDeleted: false });
            
            return res.render('customer/index', { 
                title: 'Customer Portal', 
                products, 
                categories,
                searchQuery: search || '',
                selectedCategory: category || '',
                active: 'portal'
            });
        } catch (err) {
            console.error(err);
            return res.status(500).send('Internal Server Error');
        }
    }

    // PRODUCT DETAIL
    async productDetail(req, res) {
        try {
            const { query } = req.params;
            let product;
            
            if (query.match(/^[0-9a-fA-F]{24}$/)) {
                product = await Product.findById(query).populate('category');
            } else {
                product = await Product.findOne({ slug: query, isDeleted: false }).populate('category');
            }
            
            if (!product || product.isDeleted) {
                return res.status(404).render('404', { title: '404 - Product Not Found' });
            }
            
            return res.render('customer/detail', { 
                title: product.name, 
                product,
                active: 'portal'
            });
        } catch (err) {
            return res.redirect('/');
        }
    }
}

module.exports = new CustomerController();
