const mongoose = require("mongoose");

const ValentineSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    senderName: {
      type: String,
      trim: true,
      default: null
    },
    receiverName: {
      type: String,
      required: true,
      trim: true
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300
    },
    anonymous: {
      type: Boolean,
      default: false
    },
    response: {
      type: String,
      enum: ["yes", "no",],
      default: null
    },
    respondedAt: {
      type: Date,
      default: null
    },
    expiresAt: {
      type: Date,
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Valentine", ValentineSchema);
