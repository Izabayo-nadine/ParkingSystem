const mongoose = require('mongoose');
const Transaction = require('./models/Transaction');

mongoose.connect('mongodb://127.0.0.1:27017/parking_transactions').then(async () => {
    console.log('Connected to MongoDB');
    
    const count = await Transaction.countDocuments();
    console.log(`Total transactions in DB: ${count}`);
    
    if (count > 0) {
        const sample = await Transaction.find().sort({ createdAt: -1 }).limit(3);
        console.log('Sample Data (Latest 3):');
        console.log(JSON.stringify(sample, null, 2));
    }
    
    process.exit(0);
}).catch(err => {
    console.error('Error connecting to DB:', err);
    process.exit(1);
});
