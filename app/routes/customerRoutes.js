const express = require('express');
const router = express.Router();
const customerController = require('../controllers/CustomerController');

router.get('/', (req, res) => customerController.listProducts(req, res));
router.get('/product/:query', (req, res) => customerController.productDetail(req, res));

module.exports = router;
