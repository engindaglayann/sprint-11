import mongoose from "mongoose";

const stripSensitiveFields = (_doc, ret) => {
  delete ret.passwordHash;
  delete ret.__v;
  return ret;
};

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [true, "passwordHash is required"],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: stripSensitiveFields,
    },
    toObject: {
      transform: stripSensitiveFields,
    },
  }
);

const User = mongoose.models.User || mongoose.model("User", userSchema, "users");

export default User;
