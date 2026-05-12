import dns from "node:dns";
import "dotenv/config";
import mongoose from "mongoose";
import { app } from "./src/server.js";

// 로컬에서 querySrv ECONNREFUSED 가 날 때만 필요. Heroku(DYNO)는 플랫폼 DNS가 더 안정적인 경우가 많음.
if (!process.env.DYNO) {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

function readMongoUri() {
  const v = process.env.MONGODB_URI;
  if (typeof v !== "string") return undefined;
  const t = v.trim().replace(/^["']|["']$/g, "");
  return t.length > 0 ? t : undefined;
}

const PORT = process.env.PORT ?? 5000;
const MONGODB_URI = readMongoUri() ?? "mongodb://127.0.0.1:27017/todo-backend";

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Todo API: http://localhost:${PORT}  http://127.0.0.1:${PORT}`);
});

const mongoConfigured = Boolean(readMongoUri());
console.log(
  mongoConfigured
    ? "MONGODB_URI: 설정됨 (값은 로그에 출력하지 않음)"
    : "MONGODB_URI: 없음 → 로컬 기본 URI 사용"
);

mongoose.connection.on("error", (err) => {
  console.error("MongoDB 세션 오류:", err.message);
});

mongoose
  .connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 15_000,
  })
  .then(() => {
    console.log("연결성공");
  })
  .catch((err) => {
    console.error("MongoDB 연결 실패:", err.message);
    console.error("→ Heroku면 Settings → Config Vars 의 MONGODB_URI(따옴표 없이)와 Atlas Network Access 를 확인하세요.");
    console.error("→ /health 의 mongo.readyState 가 1 이 될 때까지 /todos 는 503 입니다.");
  });
