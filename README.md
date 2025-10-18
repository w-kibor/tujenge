
# 🏗️ Tujenge — Building Your Future, Together

## 💡 Overview

Tujenge is a Kenyan fintech web and mobile application powered by PayHero that empowers individuals and communities to save, contribute, and grow together. It combines the best of personal savings automation and group (chama-style) contributions, allowing users to set financial goals, automate deductions, and track progress transparently — all in one platform.

## 🚀 Key Features

### 💰 Individual Savings
- Create personal savings goals (e.g. "Emergency Fund", "New Phone")
- Set automatic deductions directly from your M-Pesa, card, or bank account via PayHero
- Monitor progress visually with charts and milestones
- Option to pause or resume auto-savings anytime

### 👥 Group / Chama Savings
- Create or join savings groups for trips, community projects, or investments
- Track contributions transparently — see who has paid, who's pending, and total progress
- Use PayHero for seamless group collections and instant confirmations
- Share updates and celebrate milestones as a team

### 💼 Wallet & Transactions
- Centralized wallet showing all deposits, withdrawals, and deductions
- Filter between personal and group transactions
- Download or share digital receipts and summaries

### 🔐 Secure & Transparent
- Two-factor authentication for accounts
- All transactions handled securely through PayHero's API
- Transparent records for accountability and trust

## 🌍 Why Tujenge?

In Kenya, saving as an individual or group is a deeply social activity — from chamas to travel plans to small business goals. However, most tools today either focus on one side (personal savings) or require manual tracking. Tujenge bridges that gap, giving users both automation and community transparency through one seamless digital platform.

## 🧩 Tech Stack

- **Frontend:** React / HTML / CSS / Tailwind
- **Backend:** Node.js / Express.js
- **Database:** MongoDB
- **Payments:** PayHero API Integration
- **Version Control:** GitHub

## 🎨 Design Inspiration

The UI is designed in Figma, inspired by Kenyan themes of community, growth, and progress. Colors reflect trust, energy, and sustainability — deep blue, warm orange, and vibrant green. Each screen is designed for clarity and simplicity, ensuring accessibility for all users.

**Original Figma Design:** https://www.figma.com/design/pCem4n3xbXJPfuuqYwrIwy/Fintech-Chama-App

## 🔧 Future Enhancements

- AI-driven savings recommendations
- Integration with SACCOs and local banks
- Goal-sharing via social platforms
- Reward system for consistent savers

## 👩🏽‍💻 Team Tujenge

| Role | Name | Responsibility |
|------|------|----------------|
| Developer | Chem | Backend + PayHero Integration |
| UI/UX Designer | [Name] | Figma Design, App Flow |
| Research Lead | [Name] | Problem Validation & User Research |
| Presenter | [Name] | Pitch & Demo Presentation |

## 🧾 Tagline

*"Tujenge — Empowering individuals and communities to build their future, one goal at a time."*

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn package manager

### Installation

1. Clone the repository:
   ```bash
   git clone [repository-url]
   cd jijenge
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173` (or the port shown in your terminal)

## 📱 Project Structure

```
src/
├── components/          # React components
│   ├── ui/             # Reusable UI components
│   ├── AuthPage.tsx    # Authentication page
│   ├── Dashboard.tsx   # Main dashboard
│   ├── ChamaList.tsx   # Group savings list
│   ├── TripList.tsx    # Trip planning list
│   └── ...
├── utils/              # Utility functions
│   └── supabase/       # Supabase configuration
├── styles/             # Global styles
└── main.tsx           # Application entry point
```

## 🤝 Contributing

We welcome contributions! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
  