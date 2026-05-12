import mongoose from "mongoose";

function titleIsWellFormedText(v) {
  if (typeof v !== "string") return false;
  if (typeof v.isWellFormed === "function" && !v.isWellFormed()) return false;
  return true;
}

const todoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "title is required"],
      trim: true,
      maxlength: 500,
      validate: {
        validator: titleIsWellFormedText,
        message: "title must be valid Unicode (UTF-8 safe text)",
      },
    },
    done: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

todoSchema.index({ createdAt: -1 });

export const Todo = mongoose.models.Todo ?? mongoose.model("Todo", todoSchema);

export function todoToJSON(doc) {
  const o = doc.toObject?.() ?? doc;
  return {
    id: String(o._id),
    title: o.title,
    done: o.done,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  };
}
