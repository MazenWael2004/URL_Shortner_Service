CREATE TABLE urls  (
    id SERIAL PRIMARY KEY,
    original_url TEXT NOT NULL,
    short_code TEXT NOT NULL UNIQUE, -- Unique short code for the URL
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

SELECT * FROM urls;