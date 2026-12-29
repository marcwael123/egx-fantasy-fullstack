import express, { Request, Response } from 'express';
import { Pool } from 'pg';
import dotenv from 'dotenv';
import cors from 'cors';

// Load environment variables
dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || '5432'),
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Types
interface StockData {
  ticker: string;
  company_name?: string;
  current_price: number;
  daily_change_percent?: number;
}

// Security Middleware for Scraper Endpoint
const authenticateScraper = (req: Request, res: Response, next: express.NextFunction) => {
  const apiKey = req.headers['x-api-key'];
  const expectedKey = process.env.API_KEY;
  
  if (!apiKey || apiKey !== expectedKey) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

// Ingestion Route: POST /api/market-data/update
app.post('/api/market-data/update', authenticateScraper, async (req: Request, res: Response) => {
  const stocks: StockData[] = req.body;

  if (!Array.isArray(stocks) || stocks.length === 0) {
    return res.status(400).json({ error: 'Invalid data format. Expected a non-empty array of stocks.' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Prepare arrays for bulk insert
    const values: any[] = [];
    const placeholders: string[] = [];
    
    let paramIndex = 1;
    for (let i = 0; i < stocks.length; i++) {
      const stock = stocks[i];
      if (!stock.ticker || stock.current_price === undefined) {
         throw new Error(`Invalid stock entry at index ${i}`);
      }
      
      placeholders.push(`($${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, CURRENT_TIMESTAMP)`);
      values.push(stock.ticker, stock.company_name || null, stock.current_price, stock.daily_change_percent || null);
    }

    // Upsert query: Insert new tickers or update existing ones
    const queryText = `
      INSERT INTO Stocks (ticker, company_name, current_price, daily_change_percent, last_updated)
      VALUES ${placeholders.join(', ')}
      ON CONFLICT (ticker) DO UPDATE SET
        company_name = COALESCE(EXCLUDED.company_name, Stocks.company_name),
        current_price = EXCLUDED.current_price,
        daily_change_percent = COALESCE(EXCLUDED.daily_change_percent, Stocks.daily_change_percent),
        last_updated = EXCLUDED.last_updated
    `;

    await client.query(queryText, values);
    await client.query('COMMIT');

    res.status(200).json({ message: `Successfully upserted ${stocks.length} stocks.` });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error during bulk upsert:', error);
    res.status(500).json({ error: 'Internal server error during database operation.' });
  } finally {
    client.release();
  }
});

// Fetch Route: GET /api/stocks
app.get('/api/stocks', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM Stocks ORDER BY ticker ASC');
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error fetching stocks:', error);
    res.status(500).json({ error: 'Internal server error while fetching stocks.' });
  }
});

// Start Server
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

export default app;
