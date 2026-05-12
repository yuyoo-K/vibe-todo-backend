import { Router } from "express";
import mongoose from "mongoose";
import { Todo, todoToJSON } from "../models/Todo.js";

export const todoUpdateRouter = Router();

todoUpdateRouter.patch("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "invalid id" });
    }
    const { title, done } = req.body ?? {};
    const update = {};
    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({ error: "title must be a non-empty string" });
      }
      update.title = title.trim();
    }
    if (done !== undefined) {
      update.done = Boolean(done);
    }
    let doc;
    if (Object.keys(update).length > 0) {
      doc = await Todo.findByIdAndUpdate(id, update, {
        new: true,
        runValidators: true,
      }).lean();
    } else {
      doc = await Todo.findById(id).lean();
    }
    if (!doc) {
      return res.status(404).json({ error: "not found" });
    }
    res.json(todoToJSON(doc));
  } catch (e) {
    next(e);
  }
});
