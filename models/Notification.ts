import { InferSchemaType, Model, Schema, model, models } from "mongoose";

const notificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ["reply", "warning", "blocked", "unblocked", "system"],
      required: true,
    },
    isRead: { type: Boolean, default: false, index: true },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  },
);

const NotificationModel =
  (models.Notification as Model<InferSchemaType<typeof notificationSchema>>) ||
  model("Notification", notificationSchema);

export type NotificationDocument = InferSchemaType<typeof notificationSchema> & { _id: string };
export default NotificationModel;

