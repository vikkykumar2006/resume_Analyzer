const mongoose = require("mongoose")

async function connectToDB() {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
        throw new Error("MONGO_URI is not set. Define it in the project-root .env file.");
    }

    await mongoose.connect(mongoUri);
    console.log("Database connected successfully");
}


module.exports = connectToDB