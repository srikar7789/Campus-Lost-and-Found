const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  type: { type: String, enum: ['lost', 'found'], required: true },
  category: { type: String, required: true },
  location: { type: String, required: true },
  description: { type: String, required: true },
  dateReported: { type: Date, required: true },
  imageUrl: { type: String, default: 'https://placehold.co/400x250?text=No+Image' },
  status: { type: String, enum: ['open', 'claimed', 'resolved'], default: 'open' },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  contactInfo: {
  type: String,
  default: "lostandfound@campus.edu.in",
  trim: true
}
}, { timestamps: true });



module.exports = mongoose.model('Item', itemSchema);