const mongoose = require("mongoose");

const blackListSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: [true, "token is required to add in blacklist"],
    },
  },
  { timestamps: true },
);

blackListSchema.index({ createdAt: 1 }, { expireAfterSeconds: 86400 });

const blacklistModel = mongoose.model("blackListToken",blackListSchema)


module.exports= blacklistModel