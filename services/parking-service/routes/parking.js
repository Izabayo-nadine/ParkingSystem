const express = require('express');
const Parking = require('../models/Parking');
const { protect, adminOnly } = require('../middleware/auth');
const router = express.Router();

/**
 * @desc    Register a new parking area
 * @route   POST /api/parking/register
 * @access  Private/Admin
 */
router.post('/register', protect, adminOnly, async (req, res) => {

    try {

        const { code, name, location, totalSpaces, feePerHour } = req.body;

        const parkingExists = await Parking.findOne({ code });
        if (parkingExists) {
            return res.status(400).json({ message: 'Parking with this code already exists' });
        }

        const parking = await Parking.create({
            code,
            name,
            location,
            totalSpaces,
            availableSpaces: totalSpaces, // Initially all spaces are available
            feePerHour
        });

        res.status(201).json(parking);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

/**
 * @desc    Get all parking locations
 * @route   GET /api/parking
 * @access  Private
 */
router.get('/allparking', protect, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const total = await Parking.countDocuments({});
        const parkings = await Parking.find({})
            .skip(skip)
            .limit(limit);

        res.json({
            parkings,
            pagination: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @desc    Get parking by code
 * @route   GET /api/parking/:code
 * @access  Private
 */
router.get('/:code', protect, async (req, res) => {
    try {
        const parking = await Parking.findOne({ code: req.params.code });
        if (parking) {
            res.json(parking);
        } else {
            res.status(404).json({ message: 'Parking not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @desc    Update available spaces (typically called by Transaction Service)
 * @route   PATCH /api/parking/:code/spaces
 * @access  Private
 */
router.patch('/:code/spaces', protect, async (req, res) => {
    try {
        const { change } = req.body; // e.g., -1 for entry, +1 for exit
        const parking = await Parking.findOne({ code: req.params.code });
        
        if (!parking) {
            return res.status(404).json({ message: 'Parking not found' });
        }

        const changeNum = Number(change);
        if (isNaN(changeNum)) {
            return res.status(400).json({ message: 'Invalid change value' });
        }

        parking.availableSpaces = (parking.availableSpaces ?? parking.totalSpaces) + changeNum;
        
        // Ensure available spaces don't exceed total or go below 0
        if (parking.availableSpaces > parking.totalSpaces) parking.availableSpaces = parking.totalSpaces;
        if (parking.availableSpaces < 0) parking.availableSpaces = 0;

        await parking.save();
        res.json(parking);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;
