import { Router } from "express";
import { Todo, todoToJSON } from "../models/Todo.js";

export const todoCreateRouter = Router();

todoCreateRouter.post("/", async (req, res, next) => {
  try {
    const title = req.body?.title;
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "title is required" });
    }
    const doc = await Todo.create({
      title: title.trim(),
      done: Boolean(req.body?.done),
    });
    res.status(201).json(todoToJSON(doc));
  } catch (e) {
    next(e);
  }
});
