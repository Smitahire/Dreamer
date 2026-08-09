import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true }, // bcrypt hash
    name: { type: String, required: true },
    role: {
      type: String,
      enum: ["Creator", "Editor", "Publisher"],
      default: "Creator",
      required: true,
    }, 
    created_at: { type: String, required: true },
  },
  { versionKey: false },
);

// Never leak the raw mongo _id, keep response shape identical to the FastAPI version
userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret._id;
    return ret;
  },
});

export default mongoose.model("User", userSchema, "users");
