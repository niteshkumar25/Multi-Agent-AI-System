import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import router  from "./routes/agent.route.js";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;
app.use(express.json());


app.use("/", router)


app.use((err, req, res, next) => {

  console.log("error", err)

  if(err.status){
    return res.status(err.status).json({message:err.message})
  }

  return res.status(500).json({message:"internal error"})



});

app.get("/", (req, res) => {
  res.send("Agent Server is running");
});


app.listen(PORT, () => {
  console.log(`Agent Server is running on port ${PORT}`);
  connectDB();
});