# SCHIRO – Ski Resorts Platform

SCHIRO is a ski-resort information platform for discovering Romanian mountain resorts and viewing resort conditions, slopes, lifts, webcams and related information.

## Project structure

- `frontend/` – React, TypeScript and Vite web application.
- `backend/` – Java 21 and Spring Boot REST API, connected to MySQL.
- `mobile/` – React Native application built with Expo.

## Requirements

- Node.js and npm for the web frontend.
- Java 21 for the backend.
- MySQL 8 for the database.
- Node.js and Expo tooling for the mobile app.

## Run locally

### Backend

1. Create a MySQL database named `schiro` and configure its schema/data.
2. Set the environment variables below.
3. From `backend/`, run `./mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`).

Required environment variables:

- `DB_USERNAME`
- `DB_PASSWORD`
- `SCHIRO_ADMIN_USERNAME`
- `SCHIRO_ADMIN_PASSWORD`

Optional: `DB_URL` (defaults to `jdbc:mysql://localhost:3306/schiro`).

### Frontend

From `frontend/`:

```bash
npm install
npm run dev
```

The current frontend source uses the local backend at `http://localhost:8080` in several places.

### Mobile

From `mobile/`:

```bash
npm install
npx expo start
```

## Notes

- Do not commit passwords, API keys, database dumps containing private data, or local environment files.
- Generated folders such as `node_modules`, `dist`, `target` and `.expo` are intentionally excluded from this repository.
- Configure local environment variables before starting the backend.
