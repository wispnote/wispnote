import express from 'express';

import getHealthHandler from '../controllers/health/get-health-handler.js';

const healthRouter = express.Router();

healthRouter.get('/', getHealthHandler);

export default healthRouter;
