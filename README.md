# 🏗️ Structify

<div align="center">

![Structify Logo](./frontend/public/favicon.svg)

**Organize. Collaborate. Achieve.**

An AI-powered collaborative productivity and task management platform.

[![CI/CD](https://github.com/your-org/structify/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/your-org/structify/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Folder Structure](#-folder-structure)
- [Quick Start](#-quick-start)
- [Environment Variables](#-environment-variables)
- [API Documentation](#-api-documentation)
- [Docker Deployment](#-docker-deployment)
- [Production Deployment](#-production-deployment)
- [Screenshots](#-screenshots)

---

## 🌟 Overview

Structify is a modern, full-stack collaborative productivity platform designed for students, teams, startups, families, study groups, and freelancers. It combines task management, real-time communication, AI-powered insights, and a beautiful UI into one cohesive application.

---

## ✨ Features

### 🔐 Authentication
- JWT-based authentication
- Secure password hashing with bcrypt
- Protected routes on both frontend and backend

### 📋 Task Management
- Kanban board with drag-and-drop
- Task priorities (Low, Medium, High, Urgent)
- Labels and tags
- Due dates and reminders
- Assignment to team members

### 👥 Team Collaboration
- Workspaces for different teams/projects
- Invite members via unique invite codes
- Role-based access (Owner, Admin, Member, Viewer)
- Shared task boards

### 💬 Real-Time Chat
- Socket.IO powered messaging
- Team chat rooms per workspace
- Typing indicators
- Online status tracking

### 🤖 AI Productivity Assistant
- Smart task priority suggestions
- Deadline recommendations
- Productivity insights and stats
- Next-task recommendations

### 🔔 Notifications
- Due date reminders
- Task assignment notifications
- Team activity updates

### 🎨 Beautiful UI/UX
- Modern glassmorphism design
- Soft shadows and pastel colors
- Smooth Framer Motion animations
- Fully responsive (mobile, tablet, desktop)
- Light/Dark/Pastel/Retro themes

---

## 🛠 Tech Stack

| Layer       | Technology                                    |
|------------|-----------------------------------------------|
| Frontend   | React, Vite, Tailwind CSS, Framer Motion, React Router, Axios |
| Backend    | Node.js, Express.js                           |
| Database   | MongoDB with Mongoose                         |
| Auth       | JWT, bcrypt                                   |
| Realtime   | Socket.IO                                     |
| DevOps     | Docker, Docker Compose, Nginx, GitHub Actions |
| AI         | Custom rule-based AI engine (extensible)      |

---

## 📁 Folder Structure
