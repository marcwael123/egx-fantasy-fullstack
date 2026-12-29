CREATE TABLE Users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    virtual_balance NUMERIC(15, 2) DEFAULT 100000.00,
    total_points NUMERIC(15, 2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Stocks (
    ticker VARCHAR(50) PRIMARY KEY,
    company_name VARCHAR(255),
    current_price NUMERIC(10, 2) NOT NULL,
    daily_change_percent NUMERIC(5, 2),
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Portfolios (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES Users(id) ON DELETE CASCADE,
    week_id VARCHAR(50) NOT NULL, -- e.g., '2026-W25'
    stock_ticker VARCHAR(50) REFERENCES Stocks(ticker) ON DELETE CASCADE,
    amount_allocated NUMERIC(15, 2) NOT NULL,
    is_captain BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE User_Cards (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES Users(id) ON DELETE CASCADE,
    card_type VARCHAR(50) NOT NULL,
    month_year_string VARCHAR(20) NOT NULL, -- e.g., '2026-06'
    is_used BOOLEAN DEFAULT FALSE,
    used_at TIMESTAMP WITH TIME ZONE
);
