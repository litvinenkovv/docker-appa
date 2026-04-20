

### Commands

```

docker compose --env-file .env up -d

docker compose down

docker compose build --no-cache frontend

docker compose build --no-cache backend 

docker compose run --rm backend node src/seed.js


```

### Run the backend and database in Docker, frontend — locally

```
docker compose up -d postgres backend

cd  frontend

npm run dev
```



### Directory tree

```
/         - main directory (repository for docker compose)
|
/backend  - repository for backend
|
/frontend - repository for frontend
|
/postgres_data - database storage data

```


### .env file

```
NODE_ENV=development
PORT=5000
NEXT_PUBLIC_API_URL=http://localhost:5000
```