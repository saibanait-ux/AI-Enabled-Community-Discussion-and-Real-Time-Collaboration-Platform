import "dotenv/config";
import { createServer } from "http";
import { Server } from "socket.io";
import { PrismaClient } from "@prisma/client";
import { createAdapter } from "@socket.io/redis-adapter";
import Redis from "ioredis";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const httpServer = createServer();

const io = new Server(httpServer, {
  cors: {
    origin: process.env.WEB_ORIGIN,
    methods: ["GET", "POST"]
  }
});

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
const pubClient = new Redis(redisUrl);
const subClient = pubClient.duplicate();

io.adapter(createAdapter(pubClient, subClient));

interface TokenPayload {
  userId: string;
  role: string;
}

io.use((socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    const secret = process.env.JWT_SECRET;

    if (!secret || !token) {
      return next(new Error("Authentication required"));
    }

    const user = jwt.verify(token, secret) as TokenPayload;

    socket.data.userId = user.userId;
    next();
  } catch {
    next(new Error("Invalid authentication token"));
  }
});

io.on("connection", async (socket) => {
  const userId = socket.data.userId as string;

  await socket.join(`user:${userId}`);
  await pubClient.sadd("online-users", userId);

  io.emit("presence:update", {
    userId,
    status: "online"
  });

  socket.on("room:join", async (roomId: string, callback) => {
    try {
      const membership = await prisma.roomMember.findUnique({
        where: {
          roomId_userId: { roomId, userId }
        }
      });

      if (!membership) {
        return callback?.({ error: "Room access denied" });
      }

      await socket.join(`room:${roomId}`);

      const messages = await prisma.message.findMany({
        where: { roomId, deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 50,
        include: {
          user: { select: { id: true, name: true } }
        }
      });

      callback?.({ messages: messages.reverse() });
    } catch {
      callback?.({ error: "Unable to join room" });
    }
  });

  socket.on("message:send", async (data, callback) => {
    try {
      const { roomId, content } = data || {};

      if (
        typeof roomId !== "string" ||
        typeof content !== "string" ||
        !content.trim() ||
        content.length > 5000
      ) {
        return callback?.({ error: "Invalid message" });
      }

      const membership = await prisma.roomMember.findUnique({
        where: {
          roomId_userId: { roomId, userId }
        }
      });

      if (!membership) {
        return callback?.({ error: "Room access denied" });
      }

      const message = await prisma.message.create({
        data: {
          roomId,
          userId,
          content: content.trim(),
          type: "TEXT"
        },
        include: {
          user: { select: { id: true, name: true } }
        }
      });

      io.to(`room:${roomId}`).emit("message:new", message);
      callback?.({ success: true, message });
    } catch {
      callback?.({ error: "Message could not be sent" });
    }
  });

  socket.on("typing:start", async (roomId: string) => {
    if (typeof roomId !== "string") return;

    const membership = await prisma.roomMember.findUnique({
      where: { roomId_userId: { roomId, userId } }
    });

    if (membership && socket.rooms.has(`room:${roomId}`)) {
      socket.to(`room:${roomId}`).emit("typing:update", {
        userId,
        typing: true
      });
    }
  });

  socket.on("typing:stop", (roomId: string) => {
    if (typeof roomId === "string" &&
        socket.rooms.has(`room:${roomId}`)) {
      socket.to(`room:${roomId}`).emit("typing:update", {
        userId,
        typing: false
      });
    }
  });

  socket.on("room:leave", (roomId: string) => {
    if (typeof roomId === "string") {
      socket.leave(`room:${roomId}`);
    }
  });

  socket.on("disconnect", async () => {
    const sockets = await io.in(`user:${userId}`).fetchSockets();

    if (sockets.length === 0) {
      await pubClient.srem("online-users", userId);

      io.emit("presence:update", {
        userId,
        status: "offline"
      });
    }
  });
});

const port = Number(process.env.PORT || 4001);

httpServer.listen(port, "0.0.0.0", () => {
  console.log(`Real-time chat server running on port ${port}`);
});

async function shutdown() {
  io.close();
  await prisma.$disconnect();
  await pubClient.quit();
  await subClient.quit();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
  
