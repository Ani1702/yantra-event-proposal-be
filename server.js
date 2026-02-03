const express = require('express');
const cors = require('cors');
require('dotenv').config();

const proposalRoutes = require('./routes/proposal');
const mainSiteRoutes = require('./routes/main-site');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.json({ message: 'Yantra Event Proposal Backend API' });
});

app.use('/api/v1/proposal', proposalRoutes);
app.use('/api/v1', mainSiteRoutes);
app.use('/api/v1/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Server error'
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
