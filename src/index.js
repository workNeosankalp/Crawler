require("dotenv").config();
const connectDB = require("./db");
const scrapePrompts = require("./crawler/scrapePrompts");

(async () => {
    await connectDB();
    await scrapePrompts();
    process.exit();
})();
