# Candidate Pipeline System

A robust, production-ready backend built with NestJS to handle candidate applications. This system implements an asynchronous pipeline for processing resumes, storing data in PostgreSQL, and managing background tasks with BullMQ.

## 🏗 Architecture & Design Decisions

### Asynchronous Processing
We use **BullMQ** (powered by Redis) to handle the candidate processing logic. This ensures that the HTTP request remains fast. The API simply validates input, saves the file, and queues a job. Workers then handle the simulation/processing tasks out-of-band.

### Database Strategy
- **ORM**: Prisma for type-safe database access and automated migrations.
- **IDs**: UUID v4 for all candidate records to avoid ID enumeration and prepare for horizontal scaling.
- **Auditability**: A `metadata` JSONB field stores the lifecycle of the application (Job IDs, timestamps, attempts).

### Storage Logic
The `StorageService` is designed around a key-based interface. While it currently mocks S3 by writing to a local `uploads/` directory, it is interface-compatible with AWS S3, allowing for a zero-refactor migration to the cloud.

---

## 🛠 Tech Stack
- **Framework**: NestJS (TypeScript)
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Queue**: BullMQ + Redis
- **Documentation**: Swagger/OpenAPI

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18.x or higher
- PostgreSQL
- Redis

### Installation
```bash
# 1. Install dependencies
npm install

# 2. Setup environment variables
cp .env.example .env

# 3. Synchronize database schema
npx prisma db push

# 4. Start the application
npm run dev
```

### API Documentation
Once the server is running, visit:
`http://localhost:3000/api`

---

## 🧪 Manual Testing Flow

1. **Submit Application**
   ```bash
   curl -X POST http://localhost:3000/candidates/apply \
     -F "fullName=John Doe" \
     -F "email=john@example.com" \
     -F "position=Backend Engineer" \
     -F "coverLetter=Passionate about distributed systems..."
   ```

2. **Check Status**
   Take the `id` from the previous response:
   ```bash
   curl http://localhost:3000/candidates/<ID_HERE>
   ```

3. **Monitor Queue**
   ```bash
   curl http://localhost:3000/candidates/queue/stats
   ```

---

## 🔮 Future Roadmap (Scale-up)
In a real-world production environment, I would prioritize:
1. **Cloud Storage**: Implement the `StorageService` using `@aws-sdk/client-s3`.
2. **Monitoring**: Integrate a Dead Letter Queue (DLQ) strategy and a Bull Board for real-time job monitoring.
3. **Security**: Add JWT-based authentication for candidate management endpoints.
4. **Validation**: Add more granular Multer filters for file binary analysis.
