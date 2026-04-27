import { FilterQuery, Types } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { getPagination } from "@/lib/utils";
import AbuseLogModel from "@/models/AbuseLog";
import NotificationModel from "@/models/Notification";
import PostModel from "@/models/Post";
import ReplyModel from "@/models/Reply";
import UserModel from "@/models/User";

type FeedOptions = {
  page?: number;
  tag?: string;
  sort?: "latest" | "mostViewed" | "mostReplied";
  search?: string;
};

export async function getPostsFeed(options: FeedOptions = {}) {
  await connectToDatabase();

  const { page, pageSize, skip } = getPagination(options.page ?? 1);
  const match: Record<string, unknown> = { isFlagged: false };

  if (options.tag) {
    match.tags = options.tag;
  }

  if (options.search) {
    match.$text = { $search: options.search };
  }

  const sortStage: Record<string, 1 | -1> =
    options.sort === "mostViewed"
      ? { viewCount: -1, createdAt: -1 }
      : options.sort === "mostReplied"
        ? { replyCount: -1, createdAt: -1 }
        : { createdAt: -1 };

  const [items, total] = await Promise.all([
    PostModel.aggregate([
      { $match: match },
      {
        $lookup: {
          from: "replies",
          localField: "_id",
          foreignField: "postId",
          as: "replies",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "author",
        },
      },
      {
        $addFields: {
          replyCount: {
            $size: {
              $filter: {
                input: "$replies",
                as: "reply",
                cond: { $eq: ["$$reply.isFlagged", false] },
              },
            },
          },
          author: { $arrayElemAt: ["$author", 0] },
          ...(options.search
            ? { score: { $meta: "textScore" } }
            : {}),
        },
      },
      {
        $project: {
          title: 1,
          description: 1,
          tags: 1,
          images: 1,
          viewCount: 1,
          createdAt: 1,
          replyCount: 1,
          score: 1,
          author: {
            _id: 1,
            fullName: 1,
            username: 1,
            profilePicture: 1,
          },
        },
      },
      { $sort: options.search ? { score: -1, createdAt: -1 } : sortStage },
      { $skip: skip },
      { $limit: pageSize },
    ]),
    PostModel.countDocuments(match),
  ]);

  return {
    items,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

export async function getPostById(postId: string) {
  await connectToDatabase();

  const [post] = await PostModel.aggregate([
    { $match: { _id: new Types.ObjectId(postId) } },
    {
      $lookup: {
        from: "users",
        localField: "userId",
        foreignField: "_id",
        as: "author",
      },
    },
    {
      $lookup: {
        from: "replies",
        localField: "_id",
        foreignField: "postId",
        as: "replies",
      },
    },
    {
      $addFields: {
        author: { $arrayElemAt: ["$author", 0] },
        replyCount: {
          $size: {
            $filter: {
              input: "$replies",
              as: "reply",
              cond: { $eq: ["$$reply.isFlagged", false] },
            },
          },
        },
      },
    },
  ]);

  if (!post) return null;

  const replies = await ReplyModel.find({
    postId,
    isFlagged: false,
  })
    .sort({ createdAt: 1 })
    .populate("userId", "fullName username profilePicture")
    .lean();

  return {
    ...post,
    replies,
  };
}

export async function incrementPostView(postId: string) {
  await connectToDatabase();
  await PostModel.findByIdAndUpdate(postId, { $inc: { viewCount: 1 } });
}

export async function getNotificationSummary(userId: string) {
  await connectToDatabase();
  const [notifications, unreadCount] = await Promise.all([
    NotificationModel.find({ userId }).sort({ createdAt: -1 }).limit(10).lean(),
    NotificationModel.countDocuments({ userId, isRead: false }),
  ]);

  return { notifications, unreadCount };
}

export async function getAdminStats() {
  await connectToDatabase();
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 6);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastSevenDays = new Date(now);
  lastSevenDays.setDate(now.getDate() - 7);

  const [
    totalUsers,
    totalPosts,
    totalReplies,
    flaggedContent,
    blockedUsers,
    postsToday,
    postsThisWeek,
    postsThisMonth,
    activeUsers,
    postsTrend,
    usersTrend,
    abuseTrend,
    topTags,
    mostActiveUsers,
  ] = await Promise.all([
    UserModel.countDocuments(),
    PostModel.countDocuments(),
    ReplyModel.countDocuments(),
    AbuseLogModel.countDocuments({ dismissed: false }),
    UserModel.countDocuments({ status: "blocked" }),
    PostModel.countDocuments({ createdAt: { $gte: todayStart } }),
    PostModel.countDocuments({ createdAt: { $gte: weekStart } }),
    PostModel.countDocuments({ createdAt: { $gte: monthStart } }),
    UserModel.countDocuments({ lastLoginAt: { $gte: lastSevenDays } }),
    PostModel.aggregate([
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 30 },
    ]),
    UserModel.aggregate([
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 30 },
    ]),
    AbuseLogModel.aggregate([
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 30 },
    ]),
    PostModel.aggregate([
      { $unwind: "$tags" },
      { $group: { _id: "$tags", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    UserModel.aggregate([
      {
        $lookup: {
          from: "posts",
          localField: "_id",
          foreignField: "userId",
          as: "posts",
        },
      },
      {
        $lookup: {
          from: "replies",
          localField: "_id",
          foreignField: "userId",
          as: "replies",
        },
      },
      {
        $project: {
          fullName: 1,
          username: 1,
          activityCount: { $add: [{ $size: "$posts" }, { $size: "$replies" }] },
        },
      },
      { $sort: { activityCount: -1 } },
      { $limit: 5 },
    ]),
  ]);

  return {
    totals: {
      totalUsers,
      totalPosts,
      totalReplies,
      flaggedContent,
      blockedUsers,
      activeUsers,
    },
    production: {
      today: postsToday,
      week: postsThisWeek,
      month: postsThisMonth,
    },
    trends: {
      posts: postsTrend.map((item) => ({ label: item._id, value: item.count })),
      users: usersTrend.map((item) => ({ label: item._id, value: item.count })),
      abuse: abuseTrend.map((item) => ({ label: item._id, value: item.count })),
    },
    topTags: topTags.map((item) => ({ tag: item._id, count: item.count })),
    mostActiveUsers,
  };
}

export async function getAdminUsers({
  query,
  status,
  page = 1,
}: {
  query?: string;
  status?: string;
  page?: number;
}) {
  await connectToDatabase();
  const { pageSize, skip } = getPagination(page);

  const filter: Record<string, unknown> = {};

  if (status && status !== "all") {
    filter.status = status;
  }

  if (query) {
    filter.$or = [
      { username: { $regex: query, $options: "i" } },
      { email: { $regex: query, $options: "i" } },
    ];
  }

  const [items, total] = await Promise.all([
    UserModel.find(filter)
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .lean(),
    UserModel.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      total,
      page,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

export async function getFlaggedContent() {
  await connectToDatabase();

  return AbuseLogModel.find({ dismissed: false })
    .sort({ createdAt: -1 })
    .populate("userId", "fullName username email status abuseCount")
    .lean();
}
