import { InferSchemaType, Model, Schema, model, models } from "mongoose";

const abuseLogSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    contentType: { type: String, enum: ["post", "reply"], required: true },
    contentId: { type: Schema.Types.ObjectId, required: true },
    aiReason: { type: String, default: null },
    aiConfidence: { type: Number, default: 0 },
    dismissed: { type: Boolean, default: false },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  },
);

const AbuseLogModel =
  (models.AbuseLog as Model<InferSchemaType<typeof abuseLogSchema>>) || model("AbuseLog", abuseLogSchema);

export type AbuseLogDocument = InferSchemaType<typeof abuseLogSchema> & { _id: string };
export default AbuseLogModel;

