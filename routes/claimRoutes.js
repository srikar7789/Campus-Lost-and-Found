const express = require('express');
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const { protect } = require('../middleware/auth');

const router = express.Router();

// POST submit a claim
router.post('/', protect, async (req, res) => {
  try {
    const { itemId, proofDescription, contactPhone } = req.body;
    if (!itemId || !proofDescription || !contactPhone) {
      return res.status(400).json({ message: 'All claim fields are required' });
    }

    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    const claim = await Claim.create({
      item: itemId,
      claimant: req.user.id,
      proofDescription,
      contactPhone
    });

    res.status(201).json(claim);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET claims (Admin sees all; User sees claims they made OR claims on their items)
router.get('/', protect, async (req, res) => {
  try {
    const allClaims = await Claim.find()
      .populate({ path: 'item', populate: { path: 'postedBy', select: 'name email' } })
      .populate('claimant', 'name email')
      .sort({ createdAt: -1 });

    if (req.user.role === 'admin') {
      return res.json(allClaims);
    }

    const userClaims = allClaims.filter(
      c => c.claimant._id.toString() === req.user.id || 
           (c.item && c.item.postedBy._id.toString() === req.user.id)
    );
    res.json(userClaims);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT approve or reject a claim
router.put('/:id', protect, async (req, res) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'
    const claim = await Claim.findById(req.params.id).populate('item');
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    const isOwner = claim.item.postedBy.toString() === req.user.id;
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to review this claim' });
    }

    claim.status = status;
    await claim.save();

    if (status === 'approved') {
      await Item.findByIdAndUpdate(claim.item._id, { status: 'resolved' });
    }

    res.json(claim);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;