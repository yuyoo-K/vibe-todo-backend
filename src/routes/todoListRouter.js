import { Router } from "express";
import { Todo, todoToJSON } from "../models/Todo.js";

export const todoListRouter = Router();

todoListRouter.get("/", async (_req, res, next) => {
  try {
    const docs = await Todo.find().sort({ createdAt: -1 }).lean();
    res.json(docs.map((d) => todoToJSON(d)));
  } catch (e) {
    next(e);
  }
});
