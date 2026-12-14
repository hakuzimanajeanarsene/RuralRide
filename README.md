# 🚌 RuralRide Rwanda

**Solving poor rural transport in Rwanda through a simple, free website.**

DTS-Huye Campus — Web Development Final Project (HTML5 • CSS3 • JavaScript • Git • GitHub • Vercel)

- **Live website:** `https://ruralride.vercel.app` ← replace after deployment
- **GitHub repository:** `https://github.com/hakuzimanajeanarsene/RuralRide-Rwanda` ← replace after upload
- **Student:** YOUR NAME

---

## 1. The Problem
In many rural areas of Rwanda, people struggle to travel because of few vehicles, poor roads, unclear fares and no central source of transport information. Farmers lose produce, students arrive late, and patients delay medical care.

## 2. The Solution
RuralRide Rwanda is a lightweight, mobile-friendly website that lets rural communities:
- 🔍 **Search and filter** transport routes by place, district and vehicle type
- 🧮 **Calculate** estimated fares before travelling
- 📢 **Report** transport problems through a validated form
- ❓ Read **FAQs** with practical travel information

## 3. Pages
| Page | Purpose |
|------|---------|
| `index.html` | Home: hero, statistics, features, how it works |
| `about.html` | About Us: problem analysis, causes, affected people, solution |
| `routes.html` | Route finder (search/filter) + fare calculator |
| `contact.html` | Contact Us: problem-report form (validation) + FAQ accordion |
| `register.html` | Create a new account (validated form) |
| `login.html` | Login for existing users |
| `dashboard.html` | Edit own profile; admins can add, edit, search and remove users |

## 4. JavaScript Functionalities
1. Route search and filtering (live, dynamic table updates)
2. Fare calculator
3. Form validation with success message
4. FAQ accordion (show/hide content)
5. Register / Login / Logout (accounts saved in the browser with localStorage)
6. Admin dashboard: add, edit, search and delete users
7. Mobile menu toggle, animated counters, back-to-top button

## 5. Technologies
HTML5 (semantic elements) • CSS3 (Flexbox, Grid, responsive design, variables) • Vanilla JavaScript • Git & GitHub • Vercel

## 6. Folder Structure
```
RuralRide-Rwanda/
├── index.html
├── about.html
├── routes.html
├── contact.html
├── css/style.css
├── register.html, login.html, dashboard.html
├── js/ (script.js, auth.js)
├── images/ (logo.jpg, bus.jpg)
└── README.md
```

## 7. Run Locally
No installation needed. Download or clone the repository and open `index.html` in any browser.

## 8. Deployment (Vercel)
1. Push the project to GitHub
2. Sign in at vercel.com with GitHub
3. Click **Add New → Project**, import the repository
4. Click **Deploy** (no build settings needed)

## 9. Demo Admin Account
Email: `admin@ruralride.rw` — Password: `Admin@123` (change it after logging in).
Accounts are stored in the browser (localStorage) for learning purposes; a real system would use a server and database.

## 9b. Note on Data
Routes and fares are **sample data** used for demonstration and are not official.

## 10. Future Improvements
Real-time data from transport operators, maps, Kinyarwanda language, SMS/USSD access for phones without internet, a database for stored reports.

© 2026 RuralRide Rwanda — DTS-Huye Campus

