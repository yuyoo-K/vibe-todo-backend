/**
 * Compass "Invalid UTF-8 string in BSON document" 대응:
 * BSON 문자열은 UTF-8이어야 하는데, 손상/비정상 바이트가 들어간 문서가 있으면
 * 드라이버·Compass가 디코딩에 실패합니다.
 *
 * 사용:
 *   node scripts/repair-todos-utf8.mjs
 *   node scripts/repair-todos-utf8.mjs --drop-all   # todos 컬렉션 전체 삭제(개발용)
 *
 * MONGODB_URI 는 index.js 와 동일하게 환경 변수로 줄 수 있습니다.
 */
import mongoose from "mongoose";

const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/todo-backend";
const dropAll = process.argv.includes("--drop-all");

await mongoose.connect(uri);
const coll = mongoose.connection.collection("todos");

if (dropAll) {
  const r = await coll.deleteMany({});
  console.log(`[drop-all] todos 문서 ${r.deletedCount}개 삭제됨.`);
  await mongoose.disconnect();
  process.exit(0);
}

const idRows = await coll.find({}, { projection: { _id: 1 } }).toArray();
let repaired = 0;
let removed = 0;

for (const { _id } of idRows) {
  try {
    const full = await coll.findOne({ _id });
    if (full) JSON.stringify(full);
    continue;
  } catch (e) {
    const msg = e?.message ?? String(e);
    console.log("손상 의심 문서:", _id.toString(), msg.slice(0, 120));
  }

  try {
    const noTitle = await coll.findOne({ _id }, { projection: { title: 0 } });
    if (noTitle) {
      await coll.updateOne(
        { _id },
        { $set: { title: "(복구됨: 이전 제목 데이터가 UTF-8이 아니어서 교체됨)" } }
      );
      repaired++;
      console.log("  → title 교체로 복구:", _id.toString());
      continue;
    }
  } catch (e2) {
    console.log("  → title 제외 조회도 실패, 삭제 시도:", e2?.message ?? e2);
  }

  try {
    await coll.deleteOne({ _id });
    removed++;
    console.log("  → 삭제:", _id.toString());
  } catch (e3) {
    console.error("  → 삭제 실패:", _id.toString(), e3?.message ?? e3);
  }
}

console.log(`완료. 복구(title 교체) ${repaired}개, 삭제 ${removed}개.`);
await mongoose.disconnect();
