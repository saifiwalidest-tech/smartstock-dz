# SAIFIDRIDI STOCK DZ Architecture

## Recommended Production Stack

- Frontend: Next.js, TypeScript, Tailwind CSS, shadcn/ui, Recharts.
- Backend: NestJS, PostgreSQL, Prisma, Redis, BullMQ.
- AI service: Python, FastAPI, scikit-learn, Prophet or XGBoost.
- Authentication: Keycloak or OpenID Connect provider.
- Storage: MinIO or S3-compatible object storage.
- Deployment: Docker Compose for pilot, Kubernetes for production.

## MVP Stack in This Folder

This version uses only built-in Node.js modules and zero-dependency browser APIs for immediate local execution:

- `server/server.js`: REST API (`/api/parts`, `/api/parts/:code/step`, `/api/workflows`, `/api/dashboard`, `/api/openapi.json`), JSON runtime persistence, and static file server.
- `public/cad3d.js`: Interactive zero-dependency 3D CAD Orbit Viewport with exploded assembly view, wireframe toggle, and kinematic motion simulation.
- `public/drawings.js`: High-resolution 2D engineering schematics, interactive hotspots, and engineering code convention decoder.
- `public/*`: RTL multi-company SaaS dashboard UI with BOM readiness, interactive workflows, and ABC-VED analytics.
- `database/schema.sql`: PostgreSQL-compatible schema including `assembly_bom_items` and CAD metadata columns.
- `ai/reorder_predictor.py`: standalone reorder-point predictor using Python standard library.

## Future Upgrade Path

1. Move in-memory data from `server.js` to PostgreSQL.
2. Replace the simple HTTP router with NestJS controllers and services.
3. Add Keycloak/OIDC and database-backed RBAC policies.
4. Run the Python predictor as a FastAPI microservice.
5. Add background jobs for daily ABC-VED recalculation and report generation.

