# Environment Configuration Files

This project uses different `.env` files for different environments:

## Available Environment Files

### `.env.production`
- **Purpose**: Production deployment on cloud server
- **Database**: Uses Docker internal network (`mysql` service name)
- **Usage**: Copy to `.env` when deploying to production server

### `.env.testing`
- **Purpose**: Testing environment
- **Database**: Connects to `10.11.12.68` (testing database server)
- **Usage**: Copy to `.env` when testing with external database

### `.env.local`
- **Purpose**: Local development
- **Database**: Connects to `localhost` MySQL instance
- **Usage**: Copy to `.env` when developing locally

## Switching Environments

### For Production Deployment:
```bash
cp backend/.env.production backend/.env
docker-compose build backend
docker-compose up -d backend
```

### For Testing Environment:
```bash
cp backend/.env.testing backend/.env
docker-compose build backend
docker-compose up -d backend
```

### For Local Development:
```bash
cp backend/.env.local backend/.env
npm start
```

## Important Notes

1. **Never commit `.env` to git** - It's already in `.gitignore`
2. **Update JWT_SECRET** - Change the JWT_SECRET in production to a strong random value
3. **Database Host Configuration**:
   - Production (Docker): `mysql` (service name from docker-compose.yml)
   - Testing: `10.11.12.68` (external database server)
   - Local: `localhost` or `127.0.0.1`

## Current Configuration

The main `database.js` file (`backend/config/database.js`) reads from environment variables:
- `DB_HOST` - Database hostname
- `DB_PORT` - Database port (default: 3306)
- `DB_USER` - Database username
- `DB_PASSWORD` - Database password
- `DB_NAME` - Database name

All routes and services use this centralized database configuration.
