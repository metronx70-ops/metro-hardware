'use strict';

const mongoose = require('mongoose');
const { CATEGORIES } = require('../config/constants');

const variantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    // Optional lightweight stock flag; no complex inventory math required.
    inStock: { type: Boolean, default: true },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    category: { type: String, required: true, enum: CATEGORIES, index: true },
    title: { type: String, required: true, trim: true, index: true },
    description: { type: String, trim: true, default: '' },
    // Stored as relative paths (e.g. /uploads/xyz.jpg). Max 2 enforced in validation.
    images: { type: [String], default: [] },
    variants: { type: [variantSchema], default: [] },
    // Base price is used only when the product has no variants.
    basePrice: { type: Number, min: 0, default: null },
    inStock: { type: Boolean, default: true },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// Text index powers the product search API.
productSchema.index({ title: 'text', description: 'text' });

// Convenience virtual: does this product use variants?
productSchema.virtual('hasVariants').get(function hasVariants() {
  return Array.isArray(this.variants) && this.variants.length > 0;
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
