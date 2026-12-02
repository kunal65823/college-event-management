const express = require("express");
const cors = require("cors");
require("dotenv").config();
const app = express();

app.use(cors());
app.use(express.json());
connectDB();
app.get("/",(req,res)=>{
    res.send("College event management website running!");
});

app.use("/api/events", require("./routes/eventsroutes"));   

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});