const express = require('express');
const axios = require('axios');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/auth');
const router = express.Router();

/**
 * @desc    Register car entry
 * @route   POST /api/transactions/entry
 * @access  Private
 */
router.post('/entry', protect, async (req, res) => {
    try {
        const { plateNumber, parkingCode } = req.body;

        // 1. Check if car is already in any parking (optional but good)
        const activeEntry = await Transaction.findOne({ plateNumber, status: 'IN' });
        if (activeEntry) {
            return res.status(400).json({ message: 'Car is already registered as IN' });
        }

        // 2. Fetch parking details and check spaces from Parking Service
        // We pass the token to the Parking Service
        const config = {
            headers: { Authorization: req.headers.authorization }
        };

        const parkingRes = await axios.get(`${process.env.PARKING_SERVICE_URL}/api/parking/${parkingCode}`, config);
        const parking = parkingRes.data;

        if (parking.availableSpaces <= 0) {
            return res.status(400).json({ message: 'Parking is full' });
        }

        // 3. Create Transaction
        const transaction = await Transaction.create({
            plateNumber,
            parkingCode,
            entryTime: new Date()
        });

        // 4. Update available spaces in Parking Service (-1)
        await axios.patch(`${process.env.PARKING_SERVICE_URL}/api/parking/${parkingCode}/spaces`, { change: -1 }, config);

        res.status(201).json({
            message: 'Car entered successfully',
            ticket: {
                id: transaction._id,
                plateNumber: transaction.plateNumber,
                parkingCode: transaction.parkingCode,
                entryTime: transaction.entryTime
            }
        });
    } catch (error) {
        console.error('Transaction Error:', error.response?.data || error.message);
        res.status(error.response?.status || 500).json({ 
            message: error.response?.data?.message || error.message 
        });
    }
});

/**
 * @desc    Register car exit
 * @route   POST /api/transactions/exit
 * @access  Private
 */
router.post('/exit', protect, async (req, res) => {
    try {
        const { plateNumber } = req.body;

        // 1. Find active transaction
        const transaction = await Transaction.findOne({ plateNumber, status: 'IN' }).sort({ entryTime: -1 });

        if (!transaction) {
            return res.status(404).json({ message: 'No active entry found for this plate number' });
        }

        // 2. Fetch parking details for fee calculation
        const config = {
            headers: { Authorization: req.headers.authorization }
        };
        const parkingRes = await axios.get(`${process.env.PARKING_SERVICE_URL}/api/parking/${transaction.parkingCode}`, config);
        const parking = parkingRes.data;

        // 3. Calculate duration and amount
        const exitTime = new Date();
        const durationMs = exitTime - transaction.entryTime;
        
        // Calculate exact fractional hours (e.g. 10 mins = 0.17 hours)
        const exactHours = durationMs / (1000 * 60 * 60);
        const durationHours = parseFloat(exactHours.toFixed(2));
        
        // Fair proportional charge (paying exactly for the time spent, not rounding up to a full hour)
        // If you want it to be completely FREE for less than 1 hour, use Math.floor(exactHours) instead.
        const amount = Math.round(durationHours * parking.feePerHour);

        // 4. Update transaction
        transaction.exitTime = exitTime;
        transaction.amountCharged = amount;
        transaction.status = 'OUT';
        await transaction.save();

        // 5. Update available spaces in Parking Service (+1)
        await axios.patch(`${process.env.PARKING_SERVICE_URL}/api/parking/${transaction.parkingCode}/spaces`, { change: 1 }, config);

        res.json({
            message: 'Car exited successfully',
            bill: {
                id: transaction._id,
                plateNumber: transaction.plateNumber,
                parkingCode: transaction.parkingCode,
                entryTime: transaction.entryTime,
                exitTime: transaction.exitTime,
                durationHours,
                feePerHour: parking.feePerHour,
                totalAmount: amount
            }
        });
    } catch (error) {
        console.error('Transaction Error:', error.response?.data || error.message);
        res.status(error.response?.status || 500).json({ 
            message: error.response?.data?.message || error.message 
        });
    }
});

/**
 * @desc    Get all transactions (for reporting/admin)
 * @route   GET /api/transactions
 * @access  Private
 */
router.get('/', protect, async (req, res) => {

    try {
        const { startDate, endDate, status } = req.query;
        let query = {};

        if (startDate || endDate) {
            const dateField = status === 'OUT' ? 'exitTime' : 'entryTime';
            query[dateField] = {};
            if (startDate) {
                const startOfDay = new Date(startDate);
                startOfDay.setHours(0, 0, 0, 0);
                query[dateField].$gte = startOfDay;
            }
            if (endDate) {
                const endOfDay = new Date(endDate);
                endOfDay.setHours(23, 59, 59, 999);
                query[dateField].$lte = endOfDay;
            }
        }

        if (status) {
            query.status = status;
        }

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 5;
        const skip = (page - 1) * limit;

        const total = await Transaction.countDocuments(query); //total documents that match the filter
        const transactions = await Transaction.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.json({
            transactions,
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

module.exports = router;
