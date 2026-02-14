# Sports Oracle

Sports prediction tracking platform. Guess football match outcomes (win/draw/loss) and get scored on accuracy. No gambling, no rewards — just a personal accuracy tracker.

* **Project Type**: Experimental / Portfolio.
* **Status**: Not production-ready.
* **Goal**: Exercise a broad tech stack in a single codebase.

---

## What it does

* **Match Browsing**: Logged-in users view upcoming matches synced from an external API.
* **Predictions**: Users submit "home win", "away win", or "draw".
* **Auto-Resolution**: System automatically marks predictions as correct or wrong after matches finish.
* **Gamification**: Stats and streaks are tracked per user.
* **Ranking**: A global leaderboard ranks users by their correct prediction count.
* **Policy**: No money involved, no betting mechanics.

---

## Tech Stack

| Layer | Tech |
| :--- | :--- |
| **Language** | TypeScript |
| **Framework** | NestJS (Express) |
| **API Style** | REST + GraphQL (Apollo) |
| **SQL Database** | PostgreSQL via Prisma ORM |
| **NoSQL Database** | MongoDB (event audit log) |
| **Cache / Leaderboard** | Redis (ioredis) |
| **Auth** | JWT + Passport + bcrypt |
| **External Data** | API-Football (api-sports.io) |
| **Docs** | Swagger / OpenAPI (auto-generated) |
| **Tests** | Jest (unit + e2e), supertest |
| **Containers** | Docker, Docker Compose |
| **Monitoring** | Prometheus + Grafana |
| **CI** | GitHub Actions |

---

## Architecture (Layers)

* **Client Interface**: REST and GraphQL endpoints.
* **API Core**: NestJS (Express) handling business logic.
* **Persistence Layer**:
    * **PostgreSQL**: Domain data handled via Prisma.
    * **Redis**: Cache-aside pattern and Sorted Sets for leaderboard.
    * **MongoDB**: Dedicated to event audit logging.
* **Integrations**: API-Football for external data (read-only).
* **Internal Pattern**: Controllers -> Services -> Repositories.
* **Communication**: Event-driven prediction resolution via NestJS EventEmitter.
* **Normalization**: Adapter layer for external API response mapping.

---

## Supported Leagues

1. **Brasileirao Serie A** (League ID 71)
2. **Major League Soccer** (League ID 253)
3. **Premier League** (League ID 39)
4. **J1 League** (League ID 98)
* **Limit**: Free tier allows 100 requests/day (periodic sync).

---

## Running Locally

1. **Environment**: Clone the repository and copy `.env.example` to `.env` (include a valid `FOOTBALL_API_KEY`).
2. **Infrastructure**: Run `docker compose up -d`.
3. **Dependencies**: Run `npm install`.
4. **Database Setup**: Run `npx prisma generate` followed by `npx prisma migrate dev`.
5. **Seeding**: Run `npm run seed`.
6. **Execution**: Start with `npm run start:dev`.

### Access Links
* **API Base**: `http://localhost:3000/api/v1`
* **Swagger UI**: `http://localhost:3000/api/v1/docs`
* **Grafana**: `http://localhost:3001` (Credentials: admin / admin)
* **Prometheus**: `http://localhost:9090`

---

## API Endpoints

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| POST | `/auth/register` | No | Create account |
| POST | `/auth/login` | No | Get JWT |
| GET | `/matches` | JWT | List matches (filterable) |
| GET | `/matches/:id` | JWT | Match detail |
| GET | `/matches/sync` | JWT | Trigger external API sync |
| POST | `/predictions` | JWT | Submit prediction |
| GET | `/predictions/my` | JWT | List own predictions |
| GET | `/predictions/my/stats` | JWT | Own accuracy/streak stats |
| GET | `/predictions/match/:matchId` | JWT | Predictions for a match |
| GET | `/leaderboard` | JWT | Global ranking |
| GET | `/health` | No | Healthcheck |
| POST | `/webhooks/match-result` | HMAC | Incoming webhook receiver |

*Note: GraphQL is also available at `/graphql` for queries.*

---

## Testing

* **Unit Tests**: `npm run test`
* **Coverage**: `npm run test:cov`
* **End-to-End**: `npm run test:e2e` (Requires Postgres and Redis running)
* **Watch Mode**: `npm run test:watch`

---

## Known Issues and Limitations

### Architecture / Design
* **Prisma Performance**: PrismaClient instantiated per repository instead of a singleton service (leads to connection leaks).
* **Module Structure**: Lack of a dedicated global PrismaModule for lifecycle management.
* **Redis Invalidation**: Naive `del` call with glob patterns doesn't work in ioredis; needs SCAN/DEL or key tagging.
* **Leaderboard Logic**: Ranking by `correctCount` favors volume over accuracy.
* **Rate Limiting**: In-memory Map used for rate limiting; not suitable for distributed instances.
* **Security**: No refresh token flow and shared secret between Webhooks (HMAC) and JWT.

### Data / External API
* **Resiliency**: No retry or circuit breaker patterns (e.g., Opossum) for external calls.
* **Scheduling**: Sync is manual; no `@nestjs/schedule` implementation for automated updates.
* **Seeding**: No transactional rollbacks on seed failure.
* **Consistency**: Team upsert can fail silently, leading to orphaned match references.

### Testing
* **Dependencies**: E2E tests require real infrastructure (no test containers or in-memory fallbacks).
* **Visibility**: Tests accessing private methods via `any` casting (fragile).
* **Gaps**: Missing integration tests for the event-driven resolution pipeline.
* **Coverage**: Several modules (webhooks, metrics, GraphQL) have 0% coverage despite Jest thresholds.

### Infrastructure & Code Quality
* **Deployment**: Docker Compose uses weak passwords and lacks TLS.
* **Database**: No automated backup/restore strategy.
* **Monitoring**: Grafana dashboard is a skeleton; metrics interceptor not fully wired.
* **Logs**: MongoDB connection failures are swallowed by the EventBusService.
* **Error Handling**: Inconsistent mix of domain errors and direct HTTP exceptions.
* **Sanitization**: Lack of protection against NoSQL injection in MongoDB.
* **Concurrency**: Race condition in `updateUserStats` (read-then-write is not atomic).

---

## License

MIT.