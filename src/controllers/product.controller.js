const Product = require('../models/product.model');

class ProductController {
    static async createProduct(req, res) {
        try {
            const product = new Product(req.body);
            await product.save();
            res.status(201).json(product);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    static async updateProduct(req, res) {
        try {
            const product = await Product.findByIdAndUpdate(
                req.params.id,
                req.body,
                { new: true, runValidators: true }
            );
            if (!product) {
                return res.status(404).json({ error: 'Product not found' });
            }
            res.json(product);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    static async deleteProduct(req, res) {
        try {
            const product = await Product.findByIdAndDelete(req.params.id);
            if (!product) {
                return res.status(404).json({ error: 'Product not found' });
            }
            res.json({ message: 'Product deleted successfully' });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    static async getProducts(req, res) {
        try {
            const { page = 1, limit = 10, sort, name } = req.query;
            const query = {};

            if (name) {
                query.name = { $regex: name, $options: 'i' };
            }

            const sortOption = {};
            if (sort) {
                const [field, order] = sort.split(':');
                sortOption[field] = order === 'desc' ? -1 : 1;
            }

            const products = await Product.find(query)
                .sort(sortOption)
                .limit(limit * 1)
                .skip((page - 1) * limit)
                .exec();

            const count = await Product.countDocuments(query);

            res.json({
                products,
                totalPages: Math.ceil(count / limit),
                currentPage: page
            });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
}

module.exports = ProductController;