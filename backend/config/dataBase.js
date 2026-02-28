import mongoose from "mongoose";

const connectDB = async () => {
  const maxRetries = 5;
  let retries = 0;

  const connect = async () => {
    try {
      if (!process.env.MONGO_URL) {
        console.warn("⚠️  WARNING: MONGO_URL not found in .env");
        console.warn("Using mock database mode - some features may not work");
        return false;
      }

      await mongoose.connect(process.env.MONGO_URL, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 5000,
      });

      console.log("✅ MongoDB Connected Successfully");
      return true;
    } catch (error) {
      retries++;
      console.error(
        `❌ MongoDB Connection Error (Attempt ${retries}/${maxRetries}):`,
        error.message
      );

      if (retries < maxRetries) {
        console.log(`Retrying in 3 seconds...`);
        await new Promise((resolve) => setTimeout(resolve, 3000));
        return connect();
      } else {
        console.error(
          "❌ Failed to connect to MongoDB after",
          maxRetries,
          "attempts"
        );
        console.log(
          "⚠️  Server starting in fallback mode. Database features may not work."
        );
        return false;
      }
    }
  };

  return await connect();
};

export default connectDB;