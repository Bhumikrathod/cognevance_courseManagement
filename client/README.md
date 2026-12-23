# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

# Cognevance Course Management System

A full stack web application for managing online courses and student enrollments. Students browse and join courses and track their progress. Admins create, edit and delete courses.

**Live site:** add link after deployment
**API:** add link after deployment

## Features
- Register and login with JWT authentication
- Role based access: `student` and `admin`
- Admin dashboard: add, edit and delete courses with lessons
- Course search with category and level filters
- Student dashboard with enrollments and progress tracking
- Lesson checklist with live progress percentage
- Responsive design and form validation on frontend and backend
- Password hashing (bcrypt) and login rate limiting

## Technologies
- Frontend: React (Vite), React Router, CSS
- Backend: Node.js, Express
- Database: MongoDB Atlas with Mongoose
- Auth: JSON Web Tokens, bcryptjs

## Folder structure
    client/   React frontend (pages, AuthContext, api helper)
    server/   Express backend (models, routes, middleware, seed script)

## Setup
1. Clone the repository
2. Backend
   - `cd server` and run `npm install`
   - Create `server/.env`:
         PORT=5000
         MONGO_URI=your_mongodb_connection_string
         CLIENT_URL=http://localhost:5173
         JWT_SECRET=a_long_random_text
         ADMIN_EMAIL=admin@test.com
         ADMIN_PASSWORD=your_admin_password
   - Run `npm run seed` once to create the admin account and sample courses
   - Run `npm run dev`
3. Frontend
   - `cd client` and run `npm install`
   - Create `client/.env` with `VITE_API_URL=http://localhost:5000`
   - Run `npm run dev` and open http://localhost:5173

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Admin | admin@test.com | Admin@1234 |
| Student | student@test.com | Test@1234 |

## REST API
Protected routes need the header `Authorization: Bearer <token>`.

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Create a student account |
| POST | /api/auth/login | Public | Log in and receive a token |
| GET | /api/auth/me | Logged in | Get the current user |

### Courses
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /api/courses | Public | List courses. Query: `q`, `category`, `level` |
| GET | /api/courses/:id | Public | Get one course |
| POST | /api/courses | Admin | Create a course |
| PUT | /api/courses/:id | Admin | Update a course |
| DELETE | /api/courses/:id | Admin | Delete a course and its enrollments |

### Enrollments
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/enrollments | Student | Enroll. Body: `{ "courseId": "..." }` |
| GET | /api/enrollments/mine | Student | My courses with progress |
| PATCH | /api/enrollments/:courseId/lessons/:lessonId | Student | Mark a lesson done or undo |
| DELETE | /api/enrollments/:courseId | Student | Leave a course |

## Database schema
### User
| Field | Type | Notes |
|---|---|---|
| name | String | required |
| email | String | required, unique, lowercase |
| password | String | bcrypt hash, hidden from queries |
| role | String | `student` or `admin`, default `student` |

### Course
| Field | Type | Notes |
|---|---|---|
| title | String | required |
| description | String | required |
| category | String | required |
| level | String | Beginner, Intermediate or Advanced |
| instructor | String | required |
| lessons | Array | each lesson: `title`, `duration` (minutes), `videoUrl` |
| createdBy | ObjectId | reference to User |

### Enrollment
| Field | Type | Notes |
|---|---|---|
| user | ObjectId | reference to User |
| course | ObjectId | reference to Course |
| completedLessons | Array of ObjectId | ids of finished lessons |

A unique index on `user + course` stops double enrollment. Progress is calculated from `completedLessons`, so it stays correct when an admin edits lessons.

## Screenshots
Add screenshots here: courses page, login, My courses, lesson page, admin dashboard, mobile view.

## Author
Bhumika Rathod