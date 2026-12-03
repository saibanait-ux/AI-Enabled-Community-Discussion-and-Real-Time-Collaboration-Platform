# System Architecture

The application uses independent services.

## Frontend
Next.js provides the web interface for posts,
comments, notifications, and chat.

## API
NestJS handles authentication, forum operations,
moderation, files, and notifications.

## Database
PostgreSQL stores users, posts, comments,
messages, rooms, votes, and notifications.

## Real-Time Service
Socket.IO handles messages, presence,
and typing indicators.

## Background Jobs
BullMQ and Redis process daily digests
and scheduled tasks.

## Search
Meilisearch indexes discussions for fast discovery.

## Storage
MinIO or Amazon S3 stores uploaded files.

## Infrastructure
Docker Compose runs the local development services.
