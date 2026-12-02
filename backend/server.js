const express = require("express");
const cors = require("cors");
require("dotenv").config();
const app = express();
const connectDB = require("./config/db");
const authRoutes = require("./routes/authroutes");


app.use(cors());
app.use(express.json());
connectDB();
app.get("/",(req,res)=>{
    res.send("College event management website running!");
});

app.use("/api/events", require("./routes/eventsroutes"));  
app.use("/api/auth", authRoutes); 

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});