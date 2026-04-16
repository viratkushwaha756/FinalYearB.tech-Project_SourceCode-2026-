# 🚀 Complete Vite + React Project Structure Guide

## 📁 Final Project Structure

```
intelli_host/
├── frontend/
│   ├── public/                          # Static assets (served at root)
│   │   ├── images/                      # ✅ All static images here
│   │   │   ├── logo1.png
│   │   │   ├── wha.png
│   │   │   └── ... (all static images)
│   │   ├── manifest.json                 # PWA manifest
│   │   └── service-worker.js             # Service worker
│   │
│   ├── src/                              # Source code (processed by Vite)
│   │   ├── assets/                      # Assets imported in code
│   │   │   └── css/
│   │   │       └── responsive.css       # Imported CSS files
│   │   │
│   │   ├── components/                   # Reusable React components
│   │   │   ├── Footer/
│   │   │   │   ├── Footer.jsx
│   │   │   │   └── Footer.css
│   │   │   ├── Header/
│   │   │   │   ├── Header.jsx
│   │   │   │   └── Header.css
│   │   │   ├── PropertyCard/
│   │   │   │   ├── PropertyCard.jsx
│   │   │   │   └── PropertyCard.css
│   │   │   └── ... (other components)
│   │   │
│   │   ├── context/                      # React Context providers
│   │   │   ├── AuthContext.jsx
│   │   │   └── ToastContext.jsx
│   │   │
│   │   ├── pages/                       # Page components
│   │   │   ├── Home/
│   │   │   │   ├── Home.jsx
│   │   │   │   └── Home.css
│   │   │   ├── Properties/
│   │   │   │   ├── Properties.jsx
│   │   │   │   └── Properties.css
│   │   │   └── ... (other pages)
│   │   │
│   │   ├── utils/                       # Utility functions
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx                       # Main App component
│   │   ├── App.css                       # App styles
│   │   ├── index.css                     # Global styles
│   │   └── main.jsx                      # ✅ Entry point (imported by index.html)
│   │
│   ├── index.html                        # HTML template
│   ├── vite.config.js                    # Vite configuration
│   ├── package.json                      # Dependencies
│   └── package-lock.json                 # Lock file
│
└── backend/                              # Backend API
    └── ... (backend files)
```

## 🖼️ Image Path Guide

### **1. Static Images (Public Folder)**
**Location:** `frontend/public/images/`

**Use for:**
- Logos
- Icons (WhatsApp, social media)
- Static banners/images
- Favicons
- Images referenced by name only

**Path Format:**
```jsx
// In JSX
<img src="/images/logo1.png" alt="Logo" />
<img src="/images/wha.png" alt="WhatsApp" />

// In CSS (background-image)
background-image: url('/images/logo1.png');
```

**Examples:**
- ✅ `/images/logo1.png` - Logo
- ✅ `/images/wha.png` - WhatsApp icon
- ✅ `/images/wa.png` - Other icons

### **2. Backend-Uploaded Images (API Served)**
**Location:** Served by backend API at `/storage/uploads/`

**Use for:**
- User-uploaded property images
- Dynamic content images
- Images uploaded through forms

**Path Format:**
```jsx
// These paths are served by your backend
<img src="/storage/uploads/thumb/image.jpg" alt="Property" />
<img src="/storage/uploads/thumb/1200_375_search-bar-banner (3).jpg" alt="Banner" />
```

**Examples:**
- ✅ `/storage/uploads/thumb/1200_375_search-bar-banner (3).jpg` - Banner images
- ✅ `/storage/uploads/thumb/512_512_free-search (1).png` - Feature icons
- ✅ `/storage/uploads/website_footer_logo.png` - Footer logo

### **3. Imported Assets (Src Folder)**
**Location:** `frontend/src/assets/`

**Use for:**
- CSS files imported via `@import`
- Assets that need bundling/optimization
- Files imported as modules

**Path Format:**
```jsx
// Import CSS
import '@assets/css/responsive.css';
// or
import './assets/css/responsive.css';
```

## 🛣️ Path Aliases (Configured in vite.config.js)

### Available Aliases:
```javascript
'@'           → './src'
'@components' → './src/components'
'@pages'      → './src/pages'
'@utils'      → './src/utils'
'@context'    → './src/context'
'@assets'     → './src/assets'
```

### Usage Examples:
```jsx
// Instead of relative paths
import Header from '../../../components/Header/Header.jsx';
import api from '../../utils/api.js';

// Use aliases
import Header from '@components/Header/Header.jsx';
import api from '@utils/api.js';
import Home from '@pages/Home/Home.jsx';
import { AuthProvider } from '@context/AuthContext.jsx';
import styles from '@assets/css/responsive.css';
```

## 📝 Entry Point

### **Single Entry Point:**
- ✅ `src/main.jsx` - Only entry file
- ❌ No `index.jsx` or `main.jsx` in root
- ✅ Referenced in `index.html` as: `<script type="module" src="/src/main.jsx"></script>`

### **main.jsx Structure:**
```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ToastProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ToastProvider>
  </React.StrictMode>
);
```

## ⚙️ Vite Configuration

### **vite.config.js:**
```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@context': path.resolve(__dirname, './src/context'),
      '@assets': path.resolve(__dirname, './src/assets'),
    },
  },
  server: {
    port: 5173,
    open: true
  }
});
```

## 🎯 Best Practices

### **1. File Organization**
- ✅ Components in `src/components/`
- ✅ Pages in `src/pages/`
- ✅ Utilities in `src/utils/`
- ✅ Context in `src/context/`
- ✅ Static assets in `public/images/`
- ✅ CSS files co-located with components

### **2. Image Handling**
- ✅ Static images: `/images/filename.png`
- ✅ Backend images: `/storage/uploads/path/to/image.jpg`
- ✅ CSS imports: Use relative paths or aliases

### **3. Import Statements**
- ✅ Use path aliases for cleaner imports
- ✅ Use relative paths for co-located files
- ✅ Import CSS files directly

### **4. CSS Files**
- ✅ Component CSS: Co-located with component
- ✅ Global CSS: `src/index.css`
- ✅ Responsive CSS: `src/assets/css/responsive.css`

## 🚀 Development Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📦 Key Dependencies

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "axios": "^1.6.0",
    "bootstrap": "^5.3.2",
    "@fortawesome/fontawesome-free": "^6.4.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.0"
  }
}
```

## ✅ Checklist

- ✅ Single entry point (`src/main.jsx`)
- ✅ Clean public folder structure
- ✅ Organized source code
- ✅ Path aliases configured
- ✅ No duplicate files
- ✅ Proper image handling
- ✅ All imports correct
- ✅ Ready for production

## 🔍 Common Issues & Solutions

### **Issue: Images not loading**
- ✅ Check if image is in `public/images/`
- ✅ Use absolute path starting with `/images/`
- ✅ For backend images, ensure backend is running

### **Issue: CSS not applying**
- ✅ Check if CSS file is imported
- ✅ Verify path is correct
- ✅ Check for CSS conflicts

### **Issue: Import errors**
- ✅ Use path aliases (`@components`, `@pages`, etc.)
- ✅ Check file extensions (`.jsx`, `.js`)
- ✅ Verify file exists

### **Issue: Build errors**
- ✅ Check all imports are correct
- ✅ Verify all dependencies installed
- ✅ Check for syntax errors

## 📚 Additional Resources

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [React Router Documentation](https://reactrouter.com/)

---

**Your project is now properly structured and ready for production! 🎉**

