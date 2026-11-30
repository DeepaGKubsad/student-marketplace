
const express = require('express');
const Product = require('../models/Product');
const authMiddleware = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

const router = express.Router();
// Image upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + '-' + Math.round(Math.random() * 1E9);

    cb(null, uniqueName + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

router.post(
  '/add',
  authMiddleware,
  upload.single('productImage'),
  async (req, res) => {
    try {
      console.log('Request Content-Type:', req.headers['content-type']);
      console.log('Request Body:', req.body);
      console.log('Uploaded File:', req.file);
      const {
        productName,
        description,
        category,
        price,
        condition,
        sellerPhone
      } = req.body;
      if (!sellerPhone || !/^[6-9][0-9]{9}$/.test(sellerPhone)) {
        return res.status(400).json({
          message: 'Please enter a valid 10-digit Indian mobile number.'
        });
      }

      const product = new Product({

        studentId: req.studentId,
        sellerPhone,
        productName,
        description,
        category,
        price,
        productImage: req.file
          ? `/uploads/${req.file.filename}`
          : '',
        condition
      });

      await product.save();

      res.status(201).json({
        message: 'Product added successfully',
        product
      });

    } catch (error) {
      res.status(500).json({
        message: 'Error adding product',
        error: error.message
      });
    }
  }
);


router.get('/all', async (req, res) => {
  try {
    const products = await Product.find()
      .populate('studentId', 'name usn email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: 'Products fetched successfully',
      products
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error fetching products',
      error: error.message
    });
  }
});


router.get('/search', async (req, res) => {
  try {
    const { keyword } = req.query;

    if (!keyword || !keyword.trim()) {
      return res.status(400).json({
        message: 'Please enter a search keyword'
      });
    }

    const products = await Product.find({
      $or: [
        { productName: { $regex: keyword, $options: 'i' } },
        { category: { $regex: keyword, $options: 'i' } }
      ]
    }).populate('studentId', 'name usn email');

    res.status(200).json({
      message: 'Search completed successfully',
      products
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error searching products',
      error: error.message
    });
  }
});


router.get('/my-products', authMiddleware, async (req, res) => {
  try {
    const products = await Product.find({
      studentId: req.studentId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      message: 'Your products fetched successfully',
      products
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error fetching your products',
      error: error.message
    });
  }
});


router.put('/update/:id', authMiddleware, async (req, res) => {
  try {
    const {
      productName,
      description,
      category,
      price,
      productImage,
      condition
    } = req.body;

    const product = await Product.findOne({
      _id: req.params.id,
      studentId: req.studentId
    });

    if (!product) {
      return res.status(404).json({
        message: 'Product not found or access denied'
      });
    }

    product.productName = productName ?? product.productName;
    product.description = description ?? product.description;
    product.category = category ?? product.category;
    product.price = price ?? product.price;
    product.productImage = productImage ?? product.productImage;
    product.condition = condition ?? product.condition;

    await product.save();

    res.status(200).json({
      message: 'Product updated successfully',
      product
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error updating product',
      error: error.message
    });
  }
});


router.delete('/delete/:id', authMiddleware, async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      studentId: req.studentId
    });

    if (!product) {
      return res.status(404).json({
        message: 'Product not found or access denied'
      });
    }

    res.status(200).json({
      message: 'Product deleted successfully'
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error deleting product',
      error: error.message
    });
  }
});


router.patch('/mark-sold/:id', authMiddleware, async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      studentId: req.studentId
    });

    if (!product) {
      return res.status(404).json({
        message: 'Product not found or access denied'
      });
    }

    product.status = 'Sold';

    await product.save();

    res.status(200).json({
      message: 'Product marked as sold successfully',
      product
    });

  } catch (error) {
    res.status(500).json({
      message: 'Error marking product as sold',
      error: error.message
    });
  }
});

module.exports = router;
