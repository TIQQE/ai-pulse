# Next.js Frontend Template

A modern, production-ready Next.js 16 template with authentication, beautiful UI components, and best practices built-in.

## ✨ Features

- 🎨 **Beautiful UI**: Modern design with shadcn/ui components
- 🌓 **Dark/Light Mode**: Seamless theme switching with next-themes
- 🔐 **Flexible Authentication**: Mock auth for development + Google OAuth for production
- 📱 **Responsive Design**: Mobile-first responsive sidebar and layouts
- ⚡ **Fast & Modern**: Built with Next.js 16 and Turbopack
- 🎯 **Type-Safe**: Full TypeScript support
- 🧹 **Clean Code**: Formatted and linted with Biome
- 🚀 **Ready to Deploy**: AWS Amplify configuration included
- 📚 **Interactive Docs**: Built-in documentation pages to help you get started

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm or yarn

### Installation

1. **Clone or download this template**

2. **Install dependencies:**
```bash
npm install
```

3. **Copy environment variables:**
```bash
cp .env.example .env.local
```

4. **Run the development server:**
```bash
npm run dev
```

5. **Open [http://localhost:3000](http://localhost:3000)**

That's it! The app uses mock authentication by default, so you can sign in with any email address.

## 🔐 Authentication

This template supports two authentication modes:

### Mock Authentication (Default)

Perfect for development and testing without setting up OAuth credentials.

- Already configured with `AUTH_MODE=mock`
- Sign in with any email/name combination
- No external setup required

### Google OAuth (Production)

For production use with real Google authentication:

1. Create OAuth credentials at [Google Cloud Console](https://console.cloud.google.com/)
2. Update `.env.local`:
```env
AUTH_MODE=google
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
```
3. Generate a secure AUTH_SECRET: `openssl rand -base64 32`
4. Restart your development server

## 📁 Project Structure

```
nextjs-frontend-template/
├── app/
│   ├── (dashboard)/              # Protected routes (requires auth)
│   │   ├── getting-started/      # Getting started guide
│   │   ├── authentication/       # Auth setup documentation
│   │   ├── customization/        # Customization guide
│   │   ├── deployment/           # Deployment guide
│   │   ├── settings/             # User settings page
│   │   ├── layout.tsx            # Dashboard layout with sidebar
│   │   └── page.tsx              # Dashboard overview
│   ├── api/
│   │   └── auth/[...nextauth]/   # NextAuth API routes
│   ├── login/                    # Login page
│   ├── layout.tsx                # Root layout with theme provider
│   └── globals.css               # Global styles
├── components/
│   ├── ui/                       # shadcn/ui components
│   ├── app-sidebar.tsx           # Application sidebar
│   ├── mobile-header.tsx         # Mobile navigation header
│   ├── theme-provider.tsx        # Theme context provider
│   └── theme-toggle.tsx          # Dark/light mode toggle
├── lib/
│   └── utils.ts                  # Utility functions
├── auth.ts                       # NextAuth configuration
├── .env.example                  # Environment variables template
├── .cursorrules                  # Cursor AI rules
├── .cursor/
│   └── mcp.json                  # MCP server config (shadcn)
└── amplify.yml                   # AWS Amplify deployment config
```

## 🛠️ Customization

### Update Branding

**Sidebar & Mobile Header:**
- Edit `components/app-sidebar.tsx` and `components/mobile-header.tsx`
- Change "My App" to your app name
- Replace the logo SVG
- Update navigation items

**Login Page:**
- Edit `app/login/page.tsx`
- Update title and logo

**Metadata:**
- Edit `app/layout.tsx`
- Update page title and description

### Add New Pages

Create a new page in `app/(dashboard)/your-page/page.tsx`:

```tsx
export default function YourPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Your Page</h1>
      {/* Your content */}
    </div>
  )
}
```

Add it to the sidebar in `components/app-sidebar.tsx`:

```tsx
const navigation = [
  // ... existing items
  {
    title: "Your Page",
    url: "/your-page",
    icon: YourIcon,
  },
]
```

### Add UI Components

This template uses [shadcn/ui](https://ui.shadcn.com/). Add more components:

```bash
npx shadcn@latest add [component-name]
```

## 📜 Available Scripts

- `npm run dev` - Start development server (with Turbopack)
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run Biome linter
- `npm run lint:fix` - Auto-fix linting issues
- `npm run format` - Format code with Biome

## 🎨 Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Authentication**: [NextAuth.js v5](https://next-auth.js.org/)
- **Theme Management**: [next-themes](https://github.com/pacocoursey/next-themes)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Type Checking**: [TypeScript](https://www.typescriptlang.org/)
- **Code Quality**: [Biome](https://biomejs.dev/)

## 🚀 Deployment

### AWS Amplify (Recommended)

This template includes `amplify.yml` configuration:

1. Push your code to GitHub/GitLab/Bitbucket
2. Connect your repository to AWS Amplify
3. Add environment variables in Amplify Console
4. Deploy!

### Vercel

1. Push your code to a Git repository
2. Import to Vercel
3. Add environment variables
4. Deploy!

### Other Platforms

This template works with any platform that supports Next.js 16:
- Netlify
- Railway
- Render
- Self-hosted with Node.js

## 📝 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `AUTH_SECRET` | Secret for encrypting sessions | Yes |
| `AUTH_MODE` | `mock` or `google` | Yes |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth Client ID | For Google auth |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret | For Google auth |
| `NEXT_PUBLIC_API_URL` | Your backend API URL | No |

## 🤖 Cursor IDE Setup

This template includes Cursor-specific configurations:

### `.cursorrules`
Project rules that help Cursor AI understand the codebase:
- Framework and tech stack context
- Code style guidelines
- File structure conventions
- Available commands

### `.cursor/mcp.json`
MCP (Model Context Protocol) server configuration for shadcn/ui:
- Enables the shadcn MCP tool in Cursor
- Add components by asking: "Add a dialog component" or "Add a table component"

After cloning, restart Cursor to load the MCP configuration.

## 📄 License

MIT

---

**Built with ❤️ using Next.js 16**
