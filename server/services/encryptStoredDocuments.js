const LeaveApplication = require("../models/LeaveApplication");
const TeacherWork = require("../models/TeacherWork");
const { encryptText } = require("./cryptoBox");

async function encryptLegacyField(Model, filter, field, projection = "") {
  let migrated = 0;
  const cursor = Model.find(filter).select(`_id ${field} ${projection}`).lean().cursor({ batchSize: 25 });
  for await (const document of cursor) {
    if (typeof document[field] !== "string" || document[field].startsWith("enc:v1:")) continue;
    const encrypted = encryptText(document[field]);
    const result = await Model.updateOne({ _id: document._id, [field]: document[field] }, { $set: { [field]: encrypted } });
    migrated += result.modifiedCount;
  }
  return migrated;
}

async function encryptLegacyProofsAndDocuments() {
  const [proofs, documents] = await Promise.all([
    encryptLegacyField(LeaveApplication, { proofData: { $not: /^enc:v1:/ } }, "proofData"),
    encryptLegacyField(TeacherWork, { type: "document", documentData: { $not: /^enc:v1:/ } }, "documentData", "+documentData"),
  ]);
  return { proofs, documents };
}

module.exports = encryptLegacyProofsAndDocuments;
