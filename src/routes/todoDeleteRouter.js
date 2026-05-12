import { Router } from "express";
import mongoose from "mongoose";
import { Todo } from "../models/Todo.js";

export const todoDeleteRouter = Router();

todoDeleteRouter.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "invalid id" });
    }
    const result = await Todo.findByIdAndDelete(id);
    if (!result) {
      return res.status(404).json({ error: "not found" });
    }
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});
