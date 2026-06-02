const mongoose = require('mongoose');

const parkingSchema = new mongoose.Schema({
    code: {
        type: String,
        required: [true, 'Parking code is required'],
        unique: true,
        trim: true,
        uppercase: true
    },
    name: {
        type: String,
        required: [true, 'Parking name is required'],
        trim: true
    },
    location: {
        type: String,
        required: [true, 'Location is required'],
        trim: true
    },
    totalSpaces: {
        type: Number,
        required: [true, 'Total spaces is required'],
        min: [1, 'Must have at least 1 space']
    },
    availableSpaces: {
        type: Number,
        required: [true, 'Available spaces is required'],
        default: function() {
            return this.totalSpaces;
        }
    },
    feePerHour: {
        type: Number,
        required: [true, 'Fee per hour is required'],
        min: [0, 'Fee cannot be negative']
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Parking', parkingSchema);
