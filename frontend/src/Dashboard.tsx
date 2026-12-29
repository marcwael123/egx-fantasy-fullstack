import React, { useEffect, useState } from 'react';

interface StockData {
  ticker: string;
  company_name: string;
  current_price: number;
  daily_change_percent: number;
  last_updated: string;
}

const Dashboard: React.FC = () => {
  const [stocks, setStocks] = useState<StockData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/stocks')
      .then(res => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then(data => {
        setStocks(data);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to fetch stock data: ' + err.message);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
          EGX Fantasy Dashboard
        </h1>
        
        {loading && <p className="text-gray-400">Loading live data...</p>}
        {error && <p className="text-red-400">{error}</p>}
        
        {!loading && !error && (
          <div className="bg-gray-800 rounded-xl overflow-hidden shadow-2xl border border-gray-700">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-800 border-b border-gray-700 text-gray-400 text-sm uppercase tracking-wider">
                  <th className="p-4 font-semibold">Ticker</th>
                  <th className="p-4 font-semibold">Company Name</th>
                  <th className="p-4 font-semibold text-right">Price (EGP)</th>
                  <th className="p-4 font-semibold text-right">24h Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {stocks.map(stock => (
                  <tr key={stock.ticker} className="hover:bg-gray-750 transition-colors">
                    <td className="p-4 font-mono font-medium text-blue-300">{stock.ticker}</td>
                    <td className="p-4">{stock.company_name || 'N/A'}</td>
                    <td className="p-4 text-right font-semibold">{Number(stock.current_price).toFixed(2)}</td>
                    <td className="p-4 text-right">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${
                        stock.daily_change_percent > 0 ? 'bg-emerald-900/50 text-emerald-400' : 
                        stock.daily_change_percent < 0 ? 'bg-red-900/50 text-red-400' : 
                        'bg-gray-700 text-gray-300'
                      }`}>
                        {stock.daily_change_percent > 0 ? '+' : ''}{Number(stock.daily_change_percent || 0).toFixed(2)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
