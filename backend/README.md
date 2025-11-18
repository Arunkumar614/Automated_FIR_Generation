# Auto FIR Backend API

Express.js backend server with MySQL database for the Automatic FIR application.

## Prerequisites

- Node.js (v18 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Database

1. Create a MySQL database:
```sql
CREATE DATABASE auto_fir_db;
```

2. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

3. Update `.env` with your database credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=auto_fir_db
DB_PORT=3306
PORT=3001
JWT_SECRET=your_super_secret_jwt_key_change_in_production
```

### 3. Initialize Database

Run the SQL schema to create tables:
```bash
mysql -u root -p auto_fir_db < database/schema.sql
```

Or manually execute the SQL file in your MySQL client.

### 4. Seed Database (Optional)

Seed the database with sample police stations:
```bash
node database/seed.js
```

This will create 5 sample police stations with hashed passwords.

### 5. Start Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

Server will run on `http://localhost:3001`

## API Endpoints

### Authentication

- `POST /api/auth/login` - Login with station code and password
- `POST /api/auth/logout` - Logout and invalidate session
- `GET /api/auth/verify` - Verify authentication token

### FIRs

- `GET /api/firs` - Get all FIRs for authenticated station
- `GET /api/firs/:id` - Get single FIR by ID
- `POST /api/firs` - Create new FIR
- `PUT /api/firs/:id` - Update existing FIR
- `DELETE /api/firs/:id` - Delete FIR

### Statistics

- `GET /api/stats` - Get dashboard statistics

## Database Schema

### Tables

1. **police_stations** - Police station information and credentials
2. **firs** - First Information Reports
3. **sessions** - User session tokens

See `database/schema.sql` for complete schema.

## Sample Credentials

After seeding, use these credentials:

| Station Code | Password |
|-------------|----------|
| SRN001 | srnagar123 |
| HYD002 | hyd123 |
| WGL003 | wgl123 |
| KMR004 | kmr123 |
| NIZ005 | niz123 |

## Security Notes

⚠️ **For Production:**

1. Change `JWT_SECRET` to a strong, random secret
2. Use environment variables for all sensitive data
3. Enable HTTPS
4. Implement rate limiting
5. Add input validation and sanitization
6. Use prepared statements (already implemented)
7. Regular database backups
8. Monitor and log security events

## Troubleshooting

### Database Connection Error

- Verify MySQL is running
- Check database credentials in `.env`
- Ensure database exists: `SHOW DATABASES;`

### Port Already in Use

- Change `PORT` in `.env`
- Or kill the process using port 3001

### Module Not Found

- Run `npm install` again
- Check Node.js version: `node --version`

