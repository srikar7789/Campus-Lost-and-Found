const express = require('express');
const Item = require('../models/Item');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET all items with search, filters, and custom date sorting
router.get('/', async (req, res) => {
  try {
    const { search, category, location, type, sort } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (category) query.category = category;
    if (location) query.location = location;
    if (type) query.type = type;

    const sortOption = sort === 'oldest' ? { dateReported: 1 } : { dateReported: -1 };
    const items = await Item.find(query).populate('postedBy', 'name email').sort(sortOption);
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST report a lost or found item
router.post('/', protect, async (req, res) => {
  try {
    const { title, type, category, location, description, dateReported, imageUrl } = req.body;
    if (!title || !type || !category || !location || !description || !dateReported) {
      return res.status(400).json({ message: 'Please fill all required fields' });
    }

    const newItem = await Item.create({
      title,
      type,
      category,
      location,
      description,
      dateReported,
      imageUrl: imageUrl || 'https://placehold.co/400x250?text=Campus+Item',
      postedBy: req.user.id
    });

    res.status(201).json(newItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT update item status (Owner or Admin)
// Update item status or image
router.put('/:id', protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (item.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (req.body.status) item.status = req.body.status;
    if (req.body.imageUrl) item.imageUrl = req.body.imageUrl;

    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE item (Owner or Admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (item.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this item' });
    }

    await item.deleteOne();
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;