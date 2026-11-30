
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true
    },
    sellerPhone: {
      type: String,
      required: true,
      match: /^[6-9][0-9]{9}$/
    },

    productName: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    category: {
      type: String,
      required: true,
      trim: true
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    productImage: {
      type: String,
      default: ''
    },

    condition: {
      type: String,
      enum: ['New', 'Like New', 'Good', 'Fair'],
      required: true
    },

    status: {
      type: String,
      enum: ['Available', 'Sold'],
      default: 'Available'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
