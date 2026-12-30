import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    originalPrice: Number,
    rating: { type: Number, default: 5 },
    reviews: { type: Number, default: 0 },
    image: { type: String, required: true },
    badge: String,
    description: String,
    stock: { type: Number, default: 100 }
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
