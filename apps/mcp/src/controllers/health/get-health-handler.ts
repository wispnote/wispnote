import type { Request, Response } from 'express';

const getHealthHandler = (_req: Request, res: Response): void => {
  res.status(200).json({ result: { status: 'ok' } });
};

export default getHealthHandler;
