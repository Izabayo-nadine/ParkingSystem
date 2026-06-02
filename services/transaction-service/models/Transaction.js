const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    plateNumber: {
        type: String,
        required: [true, 'Plate number is required'],
        trim: true,
        uppercase: true
    },
    parkingCode: {
        type: String,
        required: [true, 'Parking code is required'],
        trim: true,
        uppercase: true
    },
    entryTime: {
        type: Date,
        default: Date.now
    },
    exitTime: {
        type: Date,
        default: null
    },
    amountCharged: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['IN', 'OUT'],
        default: 'IN'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Transaction', transactionSchema);
