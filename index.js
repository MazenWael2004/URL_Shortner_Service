import pg from 'pg'
import express from 'express';
import { nanoid } from 'nanoid';


const { Client } = pg;


import dotenv from 'dotenv';
dotenv.config();

const db = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});
db.connect();


const app = express();
app.use(express.json()); 

app.get('/', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM urls');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});


app.post("/shorten",async (req,res)=>{
    const {url} = req.body;
    const shortCode = nanoid(7);
    const hashedUrl = `http://localhost:3000/${shortCode}`;
    try{
        new URL(url)
        const findUrlResult = await db.query("SELECT * FROM urls where original_url = $1",[url]);
       if (findUrlResult.rows.length > 0) {
    return res.json({
        message: "URL already exists",
        shortUrl: `http://localhost:3000/${findUrlResult.rows[0].short_code}`
    });
}
        const result = await db.query("INSERT INTO urls(original_url,short_code) VALUES ($1,$2) ",[url,shortCode]);
        res.status(201).json({message:"URL Shortened",hashedUrl})
    } catch(error){
         console.error("Error Shortening URL", error);
         res.status(500).json({ message: "Internal server error" });
    }
})


app.get("/:shortCode", async (req, res) => {
    const { shortCode } = req.params;

    try {
        const result = await db.query(
            "SELECT * FROM urls WHERE short_code = $1",
            [shortCode]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Short URL not found"
            });
        }

        const originalUrl = result.rows[0].original_url;

        res.redirect(originalUrl);

    } catch (error) {
        console.error("Error redirecting URL", error);

        res.status(500).json({
            message: "Internal server error"
        });
    }
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});






