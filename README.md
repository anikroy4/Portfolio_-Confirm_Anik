# 🌐 Anik Roy — Modern Developer Portfolio

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![React Router](https://img.shields.io/badge/React_Router-v7-CA4245?style=for-the-badge&logo=react-router&logoColor=white)](https://reactrouter.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

A high-performance, responsive personal portfolio and showcase built with **React 19**, **Vite**, **Tailwind CSS v4**, and **React Router v7**. Featuring sleek glassmorphism aesthetics, dark/light theme switching, dynamic GitHub API integration, interactive bento grids, and serverless contact form handling.

---

## 🌟 Live Demo & Preview

- **Live URL:** [https://anikroy.vercel.app](https://github.com/anikroy4) *(or your deployed Vercel domain)*
- **GitHub Profile:** [@anikroy4](https://github.com/anikroy4)
- **LinkedIn:** [Anik Roy](https://www.linkedin.com/in/anik-roy-bd/)

---

## 🚀 Key Highlights & Features

- **⚡ Modern Tech Stack**: Powered by **React 19**, **Vite 8**, and **Tailwind CSS v4** with native `@tailwindcss/vite` bundling for blazing fast load times and instant HMR.
- **🎨 Glassmorphism & Bento Grid UI**: Ambient background glow, backdrop filters, fluid responsive layouts for mobile, tablet, and ultra-wide screens.
- **🌓 Dynamic Dark / Light Mode**: Seamless theme toggling with automatic user system preference detection and `localStorage` persistence.
- **🐙 Automated 24-Hour GitHub Data Sync**:
  - **Client-side 24-hour sync engine** (`src/services/githubSync.js` + `src/hooks/useGithubSync.js`): Caches synced repositories in `localStorage` for 24 hours, automatically re-syncs across Home, Projects, and Resume after 24 hours (including open-tab timers and tab-focus/online checks), automatically discovers and categorizes newly created repositories, and supports manual on-demand refresh.
  - **Serverless Edge 24-hour caching** (`api/github-projects.js`): Vercel Serverless Function with pagination, optional `GITHUB_TOKEN` support, and `s-maxage=86400` (24-hour) CDN caching.
  - **Daily GitHub Actions workflow** (`.github/workflows/sync-github-data.yml` + `scripts/sync-github-data.mjs`): Runs automatically every 24 hours (`0 0 * * *` UTC) to keep the bundled `src/data/githubProjectsData.js` dataset in sync and commits updates whenever repositories change.
  - Category filters: *React & Web Apps*, *Full-Stack / MERN*, *Live Demos*, *Frontend & UI*, *Games*, *C / Algorithms*, *Java & OOP*.
  - **Quick search** with instant keyboard shortcuts (`/` to focus search, `Escape` to clear/blur).
- **📝 Functional Contact Form**: Direct in-page message delivery powered by **Web3Forms** without needing an external backend server.
- **📋 1-Click Copy Interaction**: Quick-copy functionality for contact email and phone number with animated feedback toast.
- **📄 Interactive Resume & CV Viewer**: Clean overview of technical skill matrices, metrics, education, experience, and direct PDF download options.
- **🧭 Client-side Routing**: Built on **React Router v7** with clean URLs and SPA rewrite configuration (`vercel.json`).

---

## 📁 Project Structure

```text
Portfolio/
├── .github/
│   └── workflows/
│       └── sync-github-data.yml  # Daily 24h GitHub Actions workflow to sync repo data
├── api/
│   └── github-projects.js        # Vercel serverless function with 24-hour edge caching
├── public/
│   ├── Anik_Roy_CV.pdf           # Downloadable CV document
│   ├── resume.pdf                # Downloadable Resume document
│   ├── profile.jpg               # High-res profile avatar
│   └── assets/                   # Mockups and project visual assets
├── scripts/
│   └── sync-github-data.mjs      # CLI & CI script to refresh githubProjectsData.js
├── src/
│   ├── components/
│   │   ├── Banner.jsx            # Notification & announcement banner
│   │   ├── SiteBanner.jsx        # Top alert component
│   │   └── SocialBar.jsx         # Floating social icon navigation with tooltips
│   ├── data/
│   │   └── githubProjectsData.js # Curated & daily-synced project dataset
│   ├── hooks/
│   │   ├── useGithubSync.js      # 24-hour auto-syncing React hook for GitHub data
│   │   └── useReveal.jsx         # Custom intersection observer animation hook
│   ├── services/
│   │   └── githubSync.js         # 24h localStorage cache & API/GitHub sync manager
│   ├── utils/
│   │   └── githubProjectMapper.js # Shared repo normalization, categorization & merging
│   ├── pages/
│   │   ├── header/Header.jsx   # Floating frosted navbar with dark mode toggle
│   │   ├── footer/Footer.jsx   # Responsive footer with social links & branding
│   │   ├── Home.jsx            # Hero section with typing effect & featured projects
│   │   ├── About.jsx           # Bento grid bio, skills, IT training & education
│   │   ├── Projects.jsx        # Searchable, filterable project repository catalog
│   │   ├── Experience.jsx      # Glowing vertical timeline of work experience & training
│   │   ├── Education.jsx       # Academic background timeline
│   │   ├── Resume.jsx          # Comprehensive CV viewer, metrics & skill categories
│   │   ├── Service.jsx         # Development & consulting offerings
│   │   ├── Contact.jsx         # Web3Forms contact form & 1-click contact details
│   │   └── Extracurriculum.jsx # "Beyond the Code" hobbies, athletics & passions
│   ├── root/
│   │   └── RootLayout.jsx      # Master layout container with persistent nav & footer
│   ├── App.jsx                 # Route definitions and application entry tree
│   ├── index.css               # Tailwind CSS v4 directive and base design tokens
│   └── main.jsx                # DOM root mounting with BrowserRouter
├── .env.example                # Example environment variables template
├── eslint.config.js            # ESLint rules and configuration
├── package.json                # Project dependencies & scripts
├── vercel.json                 # Vercel deployment & SPA routing rewrites
└── vite.config.js              # Vite configuration with React & Tailwind plugins
```

---

## 🛠️ Tech Stack & Dependencies

| Area | Technologies |
| :--- | :--- |
| **Core Framework** | [React 19](https://react.dev/), [React DOM 19](https://react.dev/) |
| **Build Tooling** | [Vite 8](https://vitejs.dev/) with `@vitejs/plugin-react` |
| **Styling & Design** | [Tailwind CSS v4](https://tailwindcss.com/) via `@tailwindcss/vite` |
| **Routing** | [React Router DOM v7](https://reactrouter.com/) |
| **Analytics & Deployment** | [Vercel](https://vercel.com/), [@vercel/analytics](https://www.npmjs.com/package/@vercel/analytics) |
| **Forms & Inquiries** | [Web3Forms API](https://web3forms.com/) |
| **Linter & Code Quality** | ESLint 10, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` |

---

## 💻 Getting Started

Follow these instructions to set up the project locally on your machine.

### Prerequisites

Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (version `18.0.0` or higher recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/) / [pnpm](https://pnpm.io/)

### 1. Clone the Repository

```bash
git clone https://github.com/anikroy4/Portfolio.git
cd Portfolio
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` or `.env.local` file in the root directory (based on `.env.example`):

```bash
cp .env.example .env.local
```

Inside `.env.local`, set your **Web3Forms Access Key** for form submissions:

```env
# Get a free key instantly at https://web3forms.com
VITE_WEB3FORMS_ACCESS_KEY=your_web3forms_access_key_here

# Optional: GitHub username & token for daily sync / higher API rate limits
GITHUB_USERNAME=anikroy4
GITHUB_TOKEN=
```

### 4. Start Development Server

```bash
npm run dev
```

Open your browser and navigate to `http://localhost:5173`.

---

## 📜 Available Scripts

| Command | Action |
| :--- | :--- |
| `npm run dev` | Runs the Vite development server with Hot Module Replacement (HMR). |
| `npm run build` | Compiles and bundles production-ready assets into the `dist/` folder. |
| `npm run preview` | Starts a local server to preview the production build output. |
| `npm run lint` | Runs ESLint across the project to check for linting errors. |
| `npm run sync:github` | Manually syncs `src/data/githubProjectsData.js` with live GitHub repositories. |

---

## 🚢 Deployment

### Deploy to Vercel (Recommended)

This project includes a pre-configured `vercel.json` file for single-page routing:

```json
{
  "rewrites": [
    { "source": "/((?!api/).*)", "destination": "/index.html" }
  ]
}
```

1. Push your code to GitHub.
2. Go to [Vercel](https://vercel.com/) and click **"Add New Project"**.
3. Import your `Portfolio` repository.
4. Set the Framework Preset to **Vite**.
5. Add any environment variables (e.g. `VITE_WEB3FORMS_ACCESS_KEY`).
6. Click **Deploy**.

---

## 👤 Author

**Anik Roy**
- **Title**: MERN Stack & Front-End Developer | Founder & Lead Developer at CraftBit Tech BD
- **Education**: B.Sc. in Computer Science & Engineering, United International University (UIU)
- **Location**: Dhaka - 1000, Bangladesh
- **Email**: [anikroy.uiu.ac.bd@gmail.com](mailto:anikroy.uiu.ac.bd@gmail.com)
- **GitHub**: [@anikroy4](https://github.com/anikroy4)
- **LinkedIn**: [anik-roy-bd](https://www.linkedin.com/in/anik-roy-bd/)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
