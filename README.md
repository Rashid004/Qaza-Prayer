# 🕌 Qaza Prayer Tracker

A beautiful and spiritually helpful React Native app for Muslims to track and complete missed (Qaza) prayers.

## ✨ Features

### 🏠 **Home Screen**
- Real-time prayer statistics and progress tracking
- Beautiful progress visualization with completion rates
- Prayer breakdown by type (Fajr, Dhuhr, Asr, Maghrib, Isha)
- Daily motivational hadith with multi-language support
- Quick action buttons for logging prayers and viewing history

### ➕ **Log Qaza Screen**
- Intuitive form to log missed prayers
- Prayer type selection (Farz, Sunnah, Witr, Nafl)
- Date picker with validation (cannot log future prayers)
- Visual prayer summary before submission
- Success feedback with options to add more or view history

### 📋 **History Screen**
- Complete list of all logged prayers
- Advanced filtering by prayer name, type, status, and date range
- Search functionality across prayer data
- Toggle completion status with visual feedback
- Bulk actions and prayer management
- Empty state guidance for new users

### 📿 **Daily Hadith Screen**
- Authentic hadiths from verified sources (Sahih only)
- Multi-language support (English, Arabic, Urdu)
- 24-hour caching for offline access
- Random hadith generation for variety
- Share functionality for spreading inspiration
- Recent hadiths history

### 👤 **Profile & Settings**
- User progress overview with statistics
- Language preferences
- Cache management
- App sharing and feedback options
- Data reset functionality (with safeguards)
- Beautiful user avatar and join date display

## 🚀 **Technical Features**

### 🔧 **Tech Stack**
- **Frontend**: React Native with Expo
- **Language**: TypeScript for type safety
- **Navigation**: React Navigation (Bottom Tabs + Stack)
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **Styling**: Custom styles with Tailwind CSS support
- **State Management**: Context API with custom hooks
- **Caching**: AsyncStorage for hadith data

### 🔥 **Firebase Integration**
- Real-time Firestore database for prayer data
- User authentication with email/password
- Secure data access with user-specific queries
- Optimized queries with proper indexing

### 📱 **Hadith API Integration**
- External API integration with your provided credentials
- 24-hour intelligent caching system
- Fallback hadiths for offline usage
- Multi-language hadith support
- Only authentic (Sahih) hadiths displayed
- Search and book-specific hadith retrieval

### 🎨 **UI/UX Features**
- Clean, modern Islamic-themed design
- Smooth gradients and beautiful shadows
- Prayer-specific icons and color coding
- Pull-to-refresh functionality
- Loading states and error handling
- Responsive design for different screen sizes
- Dark mode ready (coming soon)

### ⚡ **Performance Optimizations**
- Lazy loading and efficient rendering
- Optimized Firebase queries
- Smart caching strategies
- Minimal API calls with intelligent fallbacks
- Efficient state management

## 📂 **Project Structure**

```
qaza-prayer-app/
├── assets/                 # Images, icons, fonts
├── components/            # Reusable UI components
│   ├── PrayerCard.tsx    # Prayer display component
│   ├── HadithCard.tsx    # Hadith display component
│   └── DatePicker.tsx    # Custom date picker
├── contexts/              # React Context providers
│   ├── AuthContext.tsx   # Authentication state
│   └── PrayerContext.tsx # Prayer data management
├── hooks/                # Custom React hooks
│   ├── useHadith.ts     # Hadith data management
│   └── useQaza.ts       # Qaza prayer utilities
├── navigation/           # Navigation configuration
│   ├── AppNavigator.tsx # Main app navigation
│   ├── TabNavigator.tsx # Bottom tab navigation
│   └── AuthScreen.tsx   # Authentication screen
├── screens/              # Main app screens
│   ├── HomeScreen.tsx
│   ├── LogQazaScreen.tsx
│   ├── HistoryScreen.tsx
│   ├── HadithScreen.tsx
│   └── ProfileScreen.tsx
├── services/             # API and Firebase services
│   ├── prayerService.ts # Prayer CRUD operations
│   └── hadithService.ts # Hadith API integration
├── types/                # TypeScript type definitions
│   └── index.ts
├── utils/                # Utility functions
│   ├── dateUtils.ts     # Date formatting utilities
│   └── prayerUtils.ts   # Prayer-specific utilities
├── App.tsx              # Main app component
├── firebaseConfig.ts    # Firebase configuration
└── package.json         # Dependencies and scripts
```

## 🗄️ **Database Schema**

### Firestore Collections

#### `qazaPrayers`
```typescript
{
  id: string;
  userId: string;
  prayerName: "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";
  type: "Farz" | "Sunnah" | "Witr" | "Nafl";
  dateMissed: string; // YYYY-MM-DD format
  completed: boolean;
  dateCompleted?: string; // ISO string
  createdAt: timestamp;
}
```

## 🛠️ **Installation & Setup**

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd qaza-prayer-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Firebase Setup**
   - Your Firebase configuration is already set up in `firebaseConfig.ts`
   - Ensure Firestore and Authentication are enabled in your Firebase console

4. **Run the app**
   ```bash
   npm start
   # or
   expo start
   ```

## 📱 **Available Scripts**

- `npm start` - Start the Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS device/simulator
- `npm run web` - Run in web browser

## 🔐 **Security Features**

- User authentication required for all prayer data
- User-specific data isolation
- Secure API key management
- Input validation and sanitization
- Error handling and graceful degradation

## 🌟 **Key Features Highlights**

### 📊 **Smart Analytics**
- Real-time completion rate calculation
- Prayer breakdown by type and date
- Motivational progress messages
- Historical trend analysis

### 🕐 **Date Management**
- Prevents logging future prayers
- Flexible date selection
- Time-based sorting and filtering
- Date range filtering

### 🌍 **Multi-language Support**
- English, Arabic, and Urdu hadiths
- Proper RTL text display
- Cultural sensitivity in design

### 💾 **Data Management**
- Real-time synchronization
- Offline capabilities with caching
- Data export functionality (coming soon)
- Backup and restore options (coming soon)

## 🔮 **Coming Soon**

- 🌙 Dark mode support
- 🔔 Prayer time notifications
- 📊 Advanced analytics and insights
- 📤 Data export functionality
- 🌍 Additional language support
- ⏰ Prayer time integration
- 📱 Widget support

## 🤝 **Contributing**

This is a personal prayer tracking app. For feedback or suggestions, please use the in-app feedback feature.

## 📄 **License**

This project is for personal and educational use.

---

**May Allah accept our prayers and guide us on the straight path. Ameen.**

*Built with ❤️ for the Muslim community*