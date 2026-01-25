# 🍽️ Campus Eats

A modern food ordering application for campus students and staff, built with Ionic Angular and Firebase.

## 📋 Table of Contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [Building Release APK](#building-release-apk)
- [Project Structure](#project-structure)
- [Contributors](#contributors)

## ✨ Features

- **Student Features:**
  - Browse menu items
  - Add items to cart
  - Place orders
  - View order history
  - Track order status

- **Staff Features:**
  - Manage menu items (add, edit, delete)
  - View and manage orders
  - Update order status
  - Dashboard with statistics

## 🔧 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** (comes with Node.js)
- **Java JDK 17** (for Android builds)
- **Android Studio** (for Android development)
- **Firebase Account** (for backend services)

## 📦 Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd Campus-Eats
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Firebase:**
   - Copy `.env.example` to `.env`:
     ```bash
     # Windows
     copy .env.example .env
     
     # Linux/Mac
     cp .env.example .env
     ```
   - Edit `.env` and add your Firebase configuration values
   - Generate environment files from `.env`:
     ```bash
     npm run env:generate
     ```
   - Ensure your Firebase project has Firestore and Authentication enabled

4. **Install Capacitor Android platform:**
   ```bash
   npx cap add android
   ```

## 🚀 Running the Application

### Development Mode (Web)

1. **Start the development server:**
   ```bash
   npm start
   ```

2. **Open your browser:**
   - Navigate to `http://localhost:4200`
   - The app will automatically reload when you make changes

### Android (Using Capacitor)

1. **Build the web app:**
   ```bash
   npm run build
   ```

2. **Sync with Capacitor:**
   ```bash
   npx cap sync
   ```

3. **Open in Android Studio:**
   ```bash
   npx cap open android
   ```

4. **Run from Android Studio:**
   - Click the "Run" button or press `Shift + F10`
   - Select your device or emulator

## 📱 Building Release APK

### Prerequisites

- Java JDK 17 installed (Android Studio's bundled JDK works)
- Android SDK configured
- Android Studio installed
- Keystore file (`android/app/campus-eats-release.jks`) already created

### Steps

1. **Build production version:**
   ```bash
   npm run build:prod
   ```

2. **Sync with Capacitor:**
   ```bash
   npx cap sync
   ```

3. **Build Release APK:**

   **Windows (PowerShell):**
   ```powershell
   # Set JAVA_HOME to Android Studio's bundled JDK
   $env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
   
   # Navigate to android folder and build
   cd android
   .\gradlew.bat assembleRelease
   ```

   **Windows (Command Prompt):**
   ```cmd
   :: Set JAVA_HOME to Android Studio's bundled JDK
   set JAVA_HOME=C:\Program Files\Android\Android Studio\jbr
   
   :: Navigate to android folder and build
   cd android
   gradlew.bat assembleRelease
   ```

   **Linux/Mac:**
   ```bash
   # Set JAVA_HOME (adjust path if needed)
   export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
   
   # Navigate to android folder and build
   cd android
   ./gradlew assembleRelease
   ```

4. **Find your APK:**
   The signed release APK will be located at:
   ```
   android/app/build/outputs/apk/release/app-release.apk
   ```

### Quick One-Liner Commands

**Windows PowerShell (from project root):**
```powershell
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"; cd android; .\gradlew.bat assembleRelease; cd ..
```

**Full build from scratch (Windows PowerShell):**
```powershell
npm run build:prod && npx cap sync && $env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"; cd android; .\gradlew.bat assembleRelease; cd ..
```

### Troubleshooting

**Error: `-classpath requires class path specification`**
- This error occurs when `JAVA_HOME` is not set or points to an invalid Java installation
- Solution: Set `JAVA_HOME` to Android Studio's bundled JDK as shown above

**Error: `JAVA_HOME is not set`**
- Set the environment variable as shown in step 3

### Keystore Information

- **Keystore file:** `android/app/campus-eats-release.jks`
- **Key alias:** `campus-eats-key`
- **Keystore and key passwords:** See `android/keystore.properties` file

⚠️ **Important:** Keep your keystore file and passwords safe! You'll need them for future app updates.

## 📁 Project Structure

```
Campus-Eats/
├── android/                 # Android native project
│   ├── app/
│   │   ├── build/           # Build outputs
│   │   └── src/             # Android source files
│   └── build.gradle         # Gradle configuration
├── src/
│   ├── app/
│   │   ├── guards/          # Route guards (auth, role)
│   │   ├── pages/           # Application pages
│   │   │   ├── login/       # Login page
│   │   │   ├── register/    # Registration page
│   │   │   ├── student/     # Student pages
│   │   │   │   ├── menu/    # Menu browsing
│   │   │   │   ├── cart/    # Shopping cart
│   │   │   │   └── orders/  # Order history
│   │   │   └── staff/       # Staff pages
│   │   │       ├── dashboard/        # Staff dashboard
│   │   │       ├── manage-menu/      # Menu management
│   │   │       └── orders-management/ # Order management
│   │   ├── services/        # Angular services
│   │   │   ├── auth.service.ts      # Authentication
│   │   │   ├── menu.service.ts      # Menu operations
│   │   │   ├── order.service.ts     # Order operations
│   │   │   └── notification.service.ts # Notifications
│   │   ├── types/           # TypeScript type definitions
│   │   │   ├── auth.types.ts
│   │   │   ├── menu.types.ts
│   │   │   ├── order.types.ts
│   │   │   └── ...
│   │   ├── utils/           # Utility functions
│   │   │   ├── date.utils.ts
│   │   │   ├── toast.utils.ts
│   │   │   ├── validation.utils.ts
│   │   │   └── ...
│   │   ├── app.component.ts # Root component
│   │   └── app.routes.ts    # Application routes
│   ├── assets/              # Static assets
│   ├── environments/        # Environment configurations
│   │   ├── environment.ts        # Development
│   │   └── environment.prod.ts   # Production
│   └── theme/               # Global styles
├── www/                     # Built web app (generated)
├── capacitor.config.ts      # Capacitor configuration
├── package.json             # Dependencies and scripts
└── README.md                # This file
```

### Key Files

- **`src/app/app.routes.ts`** - Application routing configuration
- **`src/environments/environment.ts`** - Firebase configuration
- **`capacitor.config.ts`** - Capacitor platform settings
- **`android/app/build.gradle`** - Android build configuration
- **`android/keystore.properties`** - Keystore signing configuration

## 👥 Contributors

This project was developed by:

- **Belghith**
- **Adem**
- **Wassim**
- **Sghaier**
- **Salma**
- **Sghyr**
- **Ikram**
- **Sahlaoui**

## 🛠️ Technologies Used

- **Frontend Framework:** Ionic Angular 8
- **Backend:** Firebase (Firestore, Authentication)
- **Mobile:** Capacitor 8
- **Language:** TypeScript
- **Styling:** SCSS

## 📝 Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production (web)
- `npm run build:prod` - Build for production with optimizations
- `npm test` - Run unit tests
- `npm run lint` - Run linting

## 🔐 Authentication

The application supports two user roles:

- **Student** - Can browse menu, place orders, and view order history
- **Staff** - Can manage menu items and process orders

## 📄 License

This project is proprietary and confidential.

---

**Last Updated:** January 2026
