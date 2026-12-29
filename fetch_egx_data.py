# requirements.txt content:
# yfinance==0.2.37 (or latest)
# requests==2.31.0 (or latest)
#
# To install run: pip install yfinance requests

import yfinance as yf
import json
import requests
import os

def fetch_egx_data():
    tickers = ['COMI.CA', 'TMGH.CA', 'FWRY.CA', 'HRHO.CA', 'AMOC.CA']
    results = []

    for ticker_symbol in tickers:
        try:
            ticker = yf.Ticker(ticker_symbol)
            # Fetching historical data is often more reliable than .info for real-time prices
            hist = ticker.history(period="2d")
            
            if hist.empty:
                raise ValueError("No market data found.")
                
            current_price = hist['Close'].iloc[-1]
            
            # Calculate percentage change
            if len(hist) > 1:
                prev_close = hist['Close'].iloc[-2]
                pct_change = ((current_price - prev_close) / prev_close) * 100
            else:
                pct_change = 0.0
                
            # Try to get company name, fallback to ticker symbol
            info = ticker.info
            company_name = info.get('longName') or info.get('shortName') or ticker_symbol
            
            results.append({
                "ticker": ticker_symbol,
                "company_name": company_name,
                "current_price": round(current_price, 2),
                "daily_change_percent": round(pct_change, 2)
            })
            
        except Exception as e:
            # Error handling: Add to results with null values and error message
            results.append({
                "ticker": ticker_symbol,
                "company_name": ticker_symbol,
                "current_price": None,
                "daily_change_percent": None,
                "error": str(e)
            })

    # Print the clean JSON array to the console
    print(json.dumps(results, indent=4))

    # Send the data to the Node.js backend
    try:
        response = requests.post(
            "http://localhost:5000/api/market-data/update",
            json=results,
            headers={
                "Content-Type": "application/json",
                "X-API-Key": os.environ["API_KEY"],
            }
        )
        response.raise_for_status()
        print("[Success] Market data sent to backend server.")
    except requests.exceptions.RequestException as e:
        print(f"[Error] Failed to send market data to the backend: {e}")

if __name__ == "__main__":
    fetch_egx_data()
