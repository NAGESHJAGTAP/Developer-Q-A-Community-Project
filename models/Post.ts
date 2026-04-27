import { InferSchemaType, Model, Schema, model, models } from "mongoose";

const postSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true },
    tags: [{ type: String, required: true, index: true }],
    images: [{ type: String }],
    isFlagged: { type: Boolean, default: false, index: true },
    flagReason: { type: String, default: null },
    moderationConfidence: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  },
);

postSchema.index({ title: "text", description: "text", tags: "text" });

const PostModel = (models.Post as Model<InferSchemaType<typeof postSchema>>) || model("Post", postSchema);

export type PostDocument = InferSchemaType<typeof postSchema> & { _id: string };
export default PostModel;

