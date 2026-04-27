import { InferSchemaType, Model, Schema, model, models } from "mongoose";

const replySchema = new Schema(
  {
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    parentReplyId: { type: Schema.Types.ObjectId, ref: "Reply", default: null, index: true },
    content: { type: String, required: true },
    images: [{ type: String }],
    isFlagged: { type: Boolean, default: false, index: true },
    flagReason: { type: String, default: null },
    moderationConfidence: { type: Number, default: 0 },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  },
);

const ReplyModel = (models.Reply as Model<InferSchemaType<typeof replySchema>>) || model("Reply", replySchema);

export type ReplyDocument = InferSchemaType<typeof replySchema> & { _id: string };
export default ReplyModel;

