
import dns from "node:dns";
import mongoose from "mongoose";

dns.setServers(["1.1.1.1"]);

const connectToDb = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("SavedCard Service: Connected to MongoDB!");
  } catch (error) {
    console.error("SavedCard DB Error:", error.message);
    process.exit(1);
  }
};

export default connectToDb;
