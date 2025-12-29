# Pastebin-Lite 📝

A lightweight **Pastebin-like web application** that allows users to create text pastes and share them using a unique URL.  
Each paste supports **optional expiry rules** such as time-based expiration (TTL) and view-count limits.

This project demonstrates **real-world backend API design**, persistence, and safe content rendering.

---

## 🚀 Features

- Create a text paste with optional constraints
- Generate a shareable URL for each paste
- View paste content via browser or API
- Supports:
  - ⏳ Time-based expiry (TTL)
  - 👁 View-count limits
- Automatic expiration when constraints are reached
- Safe rendering (prevents script execution)
- Health check API for service monitoring

---

## 🛠 Tech Stack

- **Backend:** Node.js, Express.js  
- **Frontend:** HTML, CSS, JavaScript  
- **Database:** SQLite (file-based, persistent)  
- **Tooling:** VS Code, npm  

---

## 📂 Project Structure

