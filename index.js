import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import "dotenv/config";
import mongoose from "mongoose";
import { app } from "./src/server.js";

const PORT = 5000;
const MONGODB_URI = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/todo-backend";

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Todo API: http://localhost:${PORT}  http://127.0.0.1:${PORT}`);
});

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("연결성공");
  })
  .catch((err) => {
    console.error("MongoDB 연결 실패:", err.message);
    console.error("→ mongod 실행 또는 MongoDB 서비스 시작 후, 필요하면 MONGODB_URI를 확인하세요.");
    console.error("→ 서버는 켜져 있으니 /health 는 됩니다. /todos 는 DB 연결 후 사용할 수 있습니다.");
  });
