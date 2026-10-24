# 📋 Task Manager Web Application

> **Full-stack, responsive task management platform built with Node.js, Express, PostgreSQL, and Tailwind CSS.**  
> *Developed as an engineering task during an internship.*

A robust, full-stack Task Manager application adopting a clean **MVC (Model-View-Controller)** pattern. It features strict client and server-side validation, completion state locking, automated completion timestamping, dual filtering criteria (status & priority), and automatic database migration on startup.

---

## 📌 Internship Context
This project was designed and built as an internship engineering task to demonstrate:
- Clean **MVC** backend software engineering principles with Node.js and Express.
- Resilient client-side and server-side input sanitation (preventing whitespace-only entries and invalid priority/status inputs).
- Database constraint design, indexing, and automated startup migrations using **PostgreSQL**.
- Modern responsive interface design using **Tailwind CSS** and dynamic DOM manipulation.

---

## ✨ Features

- **Full CRUD Capabilities:** Create, read, edit, and delete tasks seamlessly.
- **Strict Whitespace Validation:** Titles cannot be blank or contain only whitespace characters (`"   "`). Validation is enforced on both client and server sides with inline error messaging.
- **Completed Task Lock:** Once marked as completed, tasks cannot be edited (the edit button is disabled in the UI, and the API returns `403 Forbidden` if an edit is attempted).
- **Completion Timestamp Tracking:** Automatically stores and displays the exact date and time a task was marked completed (`completed_at`). If reverted to pending, the timestamp clears.
- **Dual Filtering System:**
  - **Status Filter:** View `All`, `Pending`, or `Completed` tasks with real-time counter badges.
  - **Priority Filter:** Filter tasks by `All`, `High`, `Medium`, or `Low`.
- **Chronological Sorting:** Tasks are displayed with the most recently created items first (`ORDER BY created_at DESC`).
- **Auto Database Initialization:** The PostgreSQL database schema, tables, and constraints are automatically initialized and migrated on application startup.
- **Cloud Database Compatible:** Works seamlessly with cloud PostgreSQL providers (Supabase, Neon.tech) or a standard local PostgreSQL installation.

---

## 🛠️ Tech Stack

### Backend
- **Runtime:** Node.js & Express.js
- **Database:** PostgreSQL (connection pooling via `pg`)
- **Architecture:** Model-View-Controller (MVC)

### Frontend
- **Styling:** Tailwind CSS & Custom CSS transitions
- **Client Logic:** Vanilla JavaScript (ES6+ Fetch API, DOM manipulation)
- **Markup:** Semantic HTML5 with modal dialogs

---

## 📁 Project Structure

```text
task-manager/
├── src/
│   ├── config/
│   │   └── db.js                 # Database pool connection & auto-migration
│   ├── controllers/
│   │   └── taskController.js     # CRUD business logic & validation rules
│   ├── routes/
│   │   └── taskRoutes.js         # API route definitions
│   ├── app.js                    # Express application configuration
│   └── server.js                 # Server entry point & startup
├── public/
│   ├── css/
│   │   └── styles.css            # Custom badges, transitions & utility styles
│   ├── js/
│   │   └── app.js                # Frontend client logic & state management
│   └── index.html                # Single-page interface & modal components
├── .env.example                  # Sanitized environment configuration template
├── .gitignore                    # Git ignore rules
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- PostgreSQL database instance (local or hosted on [Supabase](https://supabase.com) / [Neon](https://neon.tech))

### 1. Installation
```bash
git clone <repository-url>
cd task-manager
npm install
```

### 2. Configure Environment Variables
Copy the `.env.example` template:
```bash
cp .env.example .env
```
Open `.env` and set your connection parameters:
```env
PORT=3000
DATABASE_URL="postgresql://postgres.[YOUR-PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"
```

### 3. Start the Server
```bash
# Start server
npm start

# Or with nodemon for live reload
npm run dev
```
Open your browser at `http://localhost:3000`.

---

## 🏷️ Tags
`#internship` `#webdevelopment` `#nodejs` `#expressjs` `#postgresql` `#javascript` `#tailwindcss` `#taskmanager` `#fullstack`
