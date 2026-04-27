import { InferSchemaType, Model, Schema, model, models } from "mongoose";

const rateLimitSchema = new Schema(
  {
    key: { type: String, required: true, index: true },
    actionType: { type: String, enum: ["login", "post_reply"], required: true, index: true },
    count: { type: Number, default: 0 },
    windowStart: { type: Date, required: true },
    blockedUntil: { type: Date, default: null },
  },
  {
    timestamps: false,
  },
);

rateLimitSchema.index({ key: 1, actionType: 1 }, { unique: true });

const RateLimitModel =
  (models.RateLimit as Model<InferSchemaType<typeof rateLimitSchema>>) || model("RateLimit", rateLimitSchema);

export type RateLimitDocument = InferSchemaType<typeof rateLimitSchema> & { _id: string };
export default RateLimitModel;
