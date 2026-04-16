# Intellihost Frontend - Project Structure

## 📁 Final Clean Structure

```
frontend/
├── public/                    # Static assets served at root
│   ├── images/               # All static images (logos, icons, etc.)
│   │   ├── logo1.png
│   │   ├── wha.png           # WhatsApp icon
│   │   └── ...               # Other static images
│   ├── manifest.json         # PWA manifest
│   └── service-worker.js     # Service worker for PWA
│
├── src/                      # Source code (processed by Vite)
│   ├── assets/               # Assets imported in code
│   │   └── css/
│   │       └── responsive.css
│   ├── components/           # Reusable React components
│   ├── context/              # React Context providers
│   ├── pages/                # Page components
│   ├── utils/                # Utility functions
│   ├── App.jsx               # Main App component
│   ├── App.css               # App styles
│   ├── index.css             # Global styles
│   └── main.jsx              # Entry point (imported by index.html)
│
├── index.html                # HTML template
├── vite.config.js            # Vite configuration
├── package.json              # Dependencies
└── package-lock.json         # Lock file
```

## 🖼️ Image Handling Guide

### **Public Folder (`/public/images/`)**
**Use for:** Static assets that don't need processing

**Examples:**
- Logos
- Icons (WhatsApp, social media)
- Static banners/images
- Favicons
- Images referenced by name only (not imported)

**Path Format:**
```jsx
// In JSX
<img src="/images/logo1.png" alt="Logo" />

// In CSS (background-image)
background-image: url('/images/logo1.png');
```

### **Backend Uploaded Images (`/storage/uploads/`)**
**Use for:** User-uploaded content served by backend API

**Examples:**
- Property images
- User avatars
- Dynamic content images

**Path Format:**
```jsx
// These paths are served by your backend
<img src="/storage/uploads/thumb/image.jpg" alt="Property" />
```

### **Src Assets (`/src/assets/`)**
**Use for:** Assets that need to be imported/processed

**Examples:**
- CSS files imported via `@import`
- Images imported as modules (if needed)
- Assets that need bundling/optimization

**Path Format:**
```jsx
// Import CSS
import './assets/css/responsive.css';

// Import images (if using import)
import logo from '@/assets/images/logo.png';
```

## 🛣️ Path Aliases (Configured in vite.config.js)

Use these aliases for cleaner imports:

```jsx
// Instead of: import Header from '../../../components/Header/Header.jsx'
import Header from '@components/Header/Header.jsx';

// Instead of: import api from '../../utils/api.js'
import api from '@utils/api.js';

// Instead of: import { AuthProvider } from '../../context/AuthContext.jsx'
import { AuthProvider } from '@context/AuthContext.jsx';

// Instead of: import Home from '../../pages/Home/Home.jsx'
import Home from '@pages/Home/Home.jsx';

// For assets
import styles from '@assets/css/responsive.css';
```

**Available Aliases:**
- `@` → `./src`
- `@components` → `./src/components`
- `@pages` → `./src/pages`
- `@utils` → `./src/utils`
- `@context` → `./src/context`
- `@assets` → `./src/assets`

## ✅ Best Practices

### 1. **Entry Point**
- ✅ Only `src/main.jsx` exists (entry point)
- ❌ No duplicate `index.jsx` or `main.jsx` in root

### 2. **Image Paths**
- ✅ Static images: `/images/filename.png`
- ✅ Backend images: `/storage/uploads/path/to/image.jpg`
- ✅ CSS imports: Use relative paths or aliases

### 3. **File Organization**
- ✅ Components in `src/components/`
- ✅ Pages in `src/pages/`
- ✅ Utilities in `src/utils/`
- ✅ Context in `src/context/`
- ✅ Static assets in `public/images/`

### 4. **CSS Files**
- ✅ Component CSS: Co-located with component
- ✅ Global CSS: `src/index.css`
- ✅ Responsive CSS: `src/assets/css/responsive.css`

## 🚀 Production Ready

This structure follows Vite + React best practices:
- ✅ Single entry point (`src/main.jsx`)
- ✅ Clean public folder structure
- ✅ Organized source code
- ✅ Path aliases configured
- ✅ No duplicate files
- ✅ Proper image handling
- ✅ Ready for deployment

## 📝 Notes

- `/storage/uploads/` paths are served by your backend API
- Public folder files are copied as-is during build
- Source files are processed and optimized by Vite
- Path aliases make imports cleaner and easier to refactor

