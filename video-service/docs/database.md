# Database

The service uses PostgreSQL through Spring Data JPA. The `videos` table is represented by the `Video` entity.

Each video stores a UUID ID, original filename, unique input S3 key, status, optional duration and dimensions, optional master-playlist key, and creation/update timestamps. Status values are `UPLOADING`, `PROCESSING`, `COMPLETE`, and `FAILED`. The configured Hibernate schema mode is `update`.
