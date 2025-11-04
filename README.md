# Yantra Event Proposal Backend

A simple Express.js backend API for collecting event proposal form data.

## Features

- Submit event proposals with validation
- Retrieve all proposals
- Retrieve single proposal by ID
- Delete proposals
- Input validation for required fields and event types

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure your `.env` file with PostgreSQL connection:
```
PORT=3000
DATABASE_URL="postgresql://user:password@localhost:5432/yantra_events?schema=public"
```
Replace `user`, `password`, and database name with your PostgreSQL credentials.

3. Run Prisma migrations to create database tables:
```bash
npx prisma migrate dev --name init
```

4. (Optional) Open Prisma Studio to view your database:
```bash
npx prisma studio
```

5. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## API Endpoints

### 1. Get All Proposals
```
GET /api/proposals
```

### 2. Get Single Proposal
```
GET /api/proposals/:id
```

### 3. Create New Proposal
```
POST /api/proposals
Content-Type: application/json

{
  "cc_name": "Computer Club Name",
  "type": "tech_comp",
  "event_title": "Coding Competition 2025",
  "event_proposal": "Detailed proposal description",
  "expected_capacity": 100,
  "duration": "2 hours"
}
```

**Valid Types:**
- `tech_comp` - Technical Competition
- `hackathon` - Hackathon
- `workshop` - Workshop
- `tech_talk` - Tech Talk

### 4. Delete Proposal
```
DELETE /api/proposals/:id
```

## Field Validations

- **cc_name**: Required, string
- **type**: Required, must be one of: tech_comp, hackathon, workshop, tech_talk
- **event_title**: Required, string
- **event_proposal**: Required, string
- **expected_capacity**: Required, positive number
- **duration**: Required, string

## Example cURL Request

```bash
curl -X POST http://localhost:3000/api/proposals \
  -H "Content-Type: application/json" \
  -d '{
    "cc_name": "Tech Club",
    "type": "workshop",
    "event_title": "Web Development Workshop",
    "event_proposal": "A hands-on workshop on modern web development",
    "expected_capacity": 50,
    "duration": "3 hours"
  }'
```

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Proposal created successfully",
  "data": {
    "id": 1,
    "cc_name": "Tech Club",
    "type": "workshop",
    "event_title": "Web Development Workshop",
    "event_proposal": "A hands-on workshop on modern web development",
    "expected_capacity": 50,
    "duration": "3 hours",
    "created_at": "2025-11-04T10:30:00.000Z"
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message here"
}
```

## Database Schema

The `Proposal` model includes:
- `id` - Auto-incrementing primary key
- `cc_name` - Computer Club name
- `type` - Event type (enum: tech_comp, hackathon, workshop, tech_talk)
- `event_title` - Title of the event
- `event_proposal` - Detailed proposal description
- `expected_capacity` - Expected number of participants
- `duration` - Event duration
- `created_at` - Timestamp when created
- `updated_at` - Timestamp when last updated

## Prisma Commands

- **Generate Prisma Client**: `npx prisma generate`
- **Create Migration**: `npx prisma migrate dev --name migration_name`
- **Open Prisma Studio**: `npx prisma studio`
- **Reset Database**: `npx prisma migrate reset`

## Notes

- Using Prisma ORM with PostgreSQL database
- CORS is enabled for all origins
- Server runs on port 3000 by default
- Make sure PostgreSQL is running before starting the server
