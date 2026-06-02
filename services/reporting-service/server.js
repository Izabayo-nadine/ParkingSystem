require('dotenv').config();

const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const reportRoutes = require('./routes/reports');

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
app.use('/api/reports', reportRoutes);

// Root route
app.get('/', (req, res) => {
    res.send('Reporting Service Running...');
});

const PORT = process.env.PORT || 5004;

app.listen(PORT, () => {
    console.log(`Reporting Service listening on port ${PORT}`);
});
