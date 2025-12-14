🍬 SweetShop – AI Kata Sweet Shop Management System
📌 Project Overview

SweetShop is a full-stack web application designed to manage a sweet shop with role-based access for Users and Admins.
This project is developed as an MVP (Minimum Viable Product) with a clear roadmap to evolve into an AI-powered smart ordering system using Azure Cloud & Generative AI.

🎯 MVP Objective

The MVP focuses on building a stable, scalable, and secure foundation for a digital sweet shop.

MVP Features
👤 User

User registration & login

Browse available sweets

Search & filter sweets by price and availability

Select quantity and place orders

View placed orders

Cancel orders before delivery

🛠 Admin

Admin login

Add, update, and delete sweets

Manage inventory

View all placed orders with user details

Monitor order status

🏗 Tech Stack (MVP)
Frontend

React (Vite)

TypeScript

CSS (custom responsive styling)

Axios for API communication

Backend

Node.js

Express.js

TypeScript

JWT-based authentication

Role-based authorization (USER / ADMIN)

Database

Azure SQL Database

Normalized relational schema:

users

sweets

orders

order_items

☁️ Azure Cloud Usage (MVP)

Azure SQL Database

Centralized, scalable relational data storage

Secure connection from backend using environment variables

Designed to be cloud-ready for future Azure services integration

🚀 Future Enhancements (Final Product Vision)

The MVP is intentionally designed to evolve into a smart AI-driven system.

🤖 AI & GenAI Integration

Using Azure OpenAI Service, the system will include:

AI Chatbot for Ordering

Natural language ordering
Example:

“Order 2 Badusha and 1 Jalebi under ₹150”

Conversational order confirmation

Smart recommendations based on previous orders

Order Assistance

AI suggests sweets based on availability, price, and user preferences

Handles FAQs like delivery status, stock availability, etc.

🔐 Authentication Enhancement

Azure Active Directory (Azure AD)

Secure enterprise-grade authentication

Role mapping via Azure AD groups (Admin / User)

Single Sign-On (SSO)

🌍 Deployment Plan

Azure Web Apps

Frontend deployed as a web app

Backend deployed as an API app

Azure Key Vault

Secure secrets management (DB credentials, JWT keys)

CI/CD using GitHub Actions

Automated build & deployment

🧠 Why This Architecture?

MVP-first approach ensures fast delivery and validation

Clean separation of concerns (Frontend / Backend / DB)

Azure-native design enables smooth scaling

AI features can be layered without rewriting core logic

📦 Project Status

✅ MVP completed

🔄 AI features planned

🔄 Azure AD integration planned

🔄 Azure deployment in roadmap