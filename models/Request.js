import mongoose from "mongoose";

const RequestSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    problem: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export const Request = mongoose.model("Request", RequestSchema);
