const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const transactionRoutes = require('./routes/transaction');

dotenv.config();

const swaggerDocument = YAML.load('./swagger.yaml');
const app = express();

const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Middleware
app.use(helmet());
app.use(express.json());
app.use(cors());

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api', limiter);

// Swagger Docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Routes
app.use('/api/transactions', transactionRoutes);

// Root route
app.get('/', (req, res) => {
    res.send('Transaction Service Running...');
});

// Database connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected to Transaction DB');
    } catch (error) {
        console.error('Error connecting to MongoDB:', error.message);
        process.exit(1);
    }
};

const PORT = process.env.PORT || 5003;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Transaction Service listening on port ${PORT}`);
    });
});
