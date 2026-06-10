# ApexExpense 💰

A premium offline-first Expense Tracker application built with React Native CLI and TypeScript. Designed with clean architecture, scalable state management, local-first data storage, analytics dashboards, and modern fintech-inspired UI/UX.

## ✨ Features

### 🔐 Authentication

* Login & Signup
* Social Authentication
* Biometric Authentication
* Secure Credential Storage

### 📊 Dashboard

* Monthly Expense Overview
* Expense Analytics
* Budget Tracking
* Animated Statistics Cards
* Interactive Charts

### 💸 Expense Management

* Add, Edit & Delete Expenses
* Category Management
* Receipt Image Attachments
* Notes & Tags
* Recurring Expenses
* Advanced Search & Filters

### 📱 Offline First

* Fully Functional Without Internet
* Local Database Storage
* Background Sync Queue
* Automatic Retry Mechanism
* Sync Status Indicators
* Conflict Resolution Strategy

### 📈 Reports & Analytics

* Weekly Reports
* Monthly Reports
* Yearly Reports
* Pie Charts
* Bar Charts
* PDF Export
* CSV Export
* Word Report Export

### 🔔 Notifications

* Budget Alerts
* Monthly Reminders
* Local Notifications
* Push Notifications

### ⚙️ Settings

* Dark Mode
* Theme Customization
* Currency Selection
* Backup & Restore

## 🛠 Tech Stack

### Core

* React Native CLI
* React Native 0.85.3
* React 19.2.3
* TypeScript
* React Navigation v7
* Yarn 3.6.4

### State Management

* Zustand
* TanStack Query

### Forms & Validation

* React Hook Form
* @hookform/resolvers
* Zod

### Storage & Database

* MMKV Storage
* WatermelonDB / SQLite
* react-native-sqlite-storage

> Current package setup uses `react-native-sqlite-storage`. WatermelonDB is mentioned as an architectural option, but it is not currently installed in `package.json`.

### UI & Animation

* NativeWind (Tailwind CSS)
* React Native Paper
* React Native SVG
* React Native Reanimated
* React Native Gesture Handler
* React Native Safe Area Context
* React Native Screens
* React Native Vector Icons
* React Native Worklets
* Victory Native Charts

> Current screens use custom React Native components, NativeWind/Tailwind configuration, React Native SVG icons/charts, Reanimated, Gesture Handler, Safe Area Context, Screens, and FlashList. React Native Paper and Victory Native are installed dependencies available for UI/chart work.

### Export & Sharing

* react-native-html-to-pdf
* react-native-file-access
* react-native-share

### Performance

* FlashList
* Lazy Loading
* Pagination
* Memoization
* Optimized Re-renders

### Monitoring

* Firebase App
* Firebase Cloud Messaging
* Background Fetch
* Sentry
* React Native Permissions

### Testing

* Jest
* React Native Testing Library
* React Test Renderer
* ESLint
* Prettier

> Current test dependencies include Jest and React Test Renderer. Add `@testing-library/react-native` if you want the React Native Testing Library line to be fully backed by `package.json`.

---

## 📂 Project Structure

```text
src/
├── app/
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── expenses/
│   ├── reports/
│   ├── categories/
│   ├── sync/
│   └── profile/
├── components/
├── hooks/
├── navigation/
├── services/
├── storage/
├── theme/
├── types/
├── utils/
└── assets/
```

> Current folders include `src/app`, `src/assets/images`, `src/components`, `src/features`, `src/navigation`, `src/services`, `src/storage`, `src/theme`, `src/types`, and `src/utils`. Add `src/hooks` when shared hooks are introduced.

---

## 📸 Screenshots

### Splash Screen

![Splash](assets/screenshots/splash.png)

### Dashboard

![Dashboard](assets/screenshots/dashboard.png)

### Expense List

![Expense List](assets/screenshots/expenses.png)

### Add Expense

![Add Expense](assets/screenshots/add-expense.png)

### Reports

![Reports](assets/screenshots/reports.png)

### Profile

![Profile](assets/screenshots/profile.png)

> Add your screenshots inside the `assets/screenshots` folder and update filenames if needed.

> Current repository assets are stored in `src/assets/images`. If you keep screenshots under `assets/screenshots`, create that folder at the project root, or update the screenshot paths to `src/assets/...`.

---

## 🚀 Getting Started

### Prerequisites

* Node.js >= 22.11.0
* Yarn 3.6.4
* React Native CLI
* Android Studio
* Xcode (macOS)
* CocoaPods

### Installation

```bash
git clone https://github.com/Amitrathod2009/ApexExpense

cd ApexExpense

npm install
```

This project declares Yarn as the package manager:

```bash
yarn install
```

### iOS

```bash
cd ios
pod install
cd ..
```

### Run Android

```bash
npm run android
```

### Run iOS

```bash
npm run ios
```

### Start Metro

```bash
npm run start
```

### Lint

```bash
npm run lint
```

---

## 🎨 Design Philosophy

ApexExpense follows a modern fintech-inspired design system influenced by:

* Apple Design Language
* Linear
* Revolut
* Modern SaaS Products

### Theme Colors

| Color   | Hex     |
| ------- | ------- |
| Primary | #111827 |
| Accent  | #2563EB |
| Success | #22C55E |
| Warning | #F59E0B |
| Surface | #FFFFFF |

---

## 🏗 Architecture

The application follows:

* Clean Architecture
* Feature-Based Structure
* Offline-First Design
* Scalable State Management
* Repository Pattern
* Service Layer Separation

---

## 🧪 Testing

```bash
npm run test
```

---

## 📦 Production Features

* Offline Support
* Background Synchronization
* Push Notifications
* Error Monitoring
* Performance Optimization
* Secure Storage
* Analytics Dashboard

---

## 👨‍💻 Author

**Amit Rathod**

Frontend Developer | React Native Developer

* React Native
* TypeScript
* React.js
* Mobile App Development

LinkedIn: https://linkedin.com/in/amit-reactnative-js

---

## 📄 License

This project is licensed under the MIT License.
