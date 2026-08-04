import mongoose from "mongoose";
import config from "./config.js";

async function connectDB() {
  try {
    await mongoose.connect(config.MONGO_URI);
    console.log("Database Connected Successfully ✅");
  } catch (err) {
    console.log("Something went wrong connecting database ❌");
    process.exit(1);
  }
}

export default connectDB;
