# InkFlow ✍️

A modern full-stack article publishing platform built with FastAPI and React.

InkFlow allows users to share their ideas, publish articles, explore content through categories, and manage platform resources with a role-based administration system.

## 🚀 Features


### Authentication & Security

* User Registration
* User Login
* JWT Authentication
* Protected API Endpoints
* Role-Based Access Control (RBAC)

### Article Management

* Create Articles
* Edit Articles
* Delete Articles
* Browse Published Articles
* Category-Based Organization

### Search

* Search Articles by Title and Content
* Category Filtering

### Admin Dashboard

* User Management
* Role Management
* Article Management
* Category Management

### User Profiles

* add bio
* profile image
* manage published articles

### Comments System

* leave cimments
* edit or delete comments


## 🛠️ Tech Stack

### Backend

* Python
* FastAPI
* SQLAlchemy
* PostgreSQL
* JWT Authentication

### Frontend

* React.js
* JavaScript
* CSS



## ⚙️ Installation

### Clone Repository

```bash
git clone https://github.com/Mohammad-m-a-y/inkflow.git

cd inkflow
```

### Backend Setup

```bash
cd backend

python -m venv venv

# Linux / macOS
source venv/bin/activate

# Windows
venv\Scripts\activate

pip install -r requirements.txt
```

Create a `.env` file:

you can see necessary Environment Variables in /inkflow/backend/app/core/config.py

Run the server:

```bash
uvicorn app.main:app --reload
```

### Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

## 📚 API Documentation

FastAPI automatically provides interactive API documentation:

```text
http://localhost:8000/docs
```

## 🎯 Purpose

InkFlow was developed as a learning project to gain practical experience with:

* FastAPI
* SQLAlchemy ORM
* PostgreSQL
* JWT Authentication
* React.js
* REST API Design
* Full-Stack Development
* Role-Based Access Control


## 🤝 Contributing

Contributions and suggestions are welcome.

Feel free to fork the repository and open a pull request.



