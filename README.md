# מאגר ספרים תורני

מערכת מתקדמת לניהול וחיפוש ספרים תורניים בפורמט PDF.

## תכונות עיקריות

- 📚 ניהול אלפי ספרים בצורה יעילה
- 🔍 חיפוש מלא בתוכן הספרים (Full-Text Search)
- ⚡ ביצועים מהירים גם על מחשבים חלשים
- 🎨 ממשק משתמש מודרני עם FluentUI
- 📖 צפייה ב-PDF ישירות באפליקציה
- 🏷️ ארגון לפי קטגוריות ומחברים

## טכנולוגיות

- **Frontend**: React + TypeScript + FluentUI
- **Backend**: Electron + Node.js
- **Database**: SQLite + FTS5 (Full-Text Search)
- **PDF**: PDF.js
- **State Management**: Zustand
- **Build Tool**: Vite

## התקנה

```bash
npm install
```

## הרצה במצב פיתוח

```bash
npm run dev
```

## בנייה לפרודקשן

```bash
npm run build
npm run electron:build
```

## מבנה הפרויקט

```
src/
├── main/              # Electron main process
│   ├── database/      # SQLite + FTS5
│   ├── pdf/           # PDF processing
│   └── services/      # Business logic
├── renderer/          # React UI
│   ├── components/    # UI components
│   ├── stores/        # State management
│   └── styles/        # CSS
└── shared/            # Shared types & constants
    ├── types/
    └── constants/
```

## רישיון

MIT
