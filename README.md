# 🎨 Håvard Hetland Vestbø - Portfolio

My portfolio, designed as a train journey across Norway: it leaves from the coast at Varhaug, where I grew up, and arrives in Oslo, where I work. Built with Next.js 16 and an ASP.NET Core API.

## ✨ Features

- **Living landscape**: The hero is a view of the Jæren coast that moves as you scroll and follows the pointer
- **Day and night**: The sun over the "å" switches the theme, by way of a sunset
- **Projects on a train**: Each project has a small interactive drawing in its own window
- **Route map**: My education and work, drawn as a line across a map of Norway
- **Drawn in code**: Everything except the portrait is drawn on canvas or with CSS, so there are no videos or heavy images
- **Accessible**: Works with a keyboard and a screen reader, and holds still for visitors who prefer reduced motion
- **Type Safety**: Built with TypeScript for robust development
- **SEO Ready**: Meta tags and structured data for better search visibility

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) with App Router
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: CSS Modules and [Tailwind CSS 4](https://tailwindcss.com/)
- **Animations**: Canvas and [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [React Icons](https://react-icons.github.io/react-icons/)
- **Development**: Turbopack for fast builds
- **Deployment**: Ready for Vercel deployment

## 📁 Project Structure

```
portfolio/
├── backend/                         # ASP.NET Core Web API (portfolio data service)
│   ├── Controllers/                 # REST controllers (single PortfolioController)
│   ├── Models/                      # Shared DTO/record definitions
│   ├── Services/                    # In-memory data provider
│   ├── tests/                       # Backend xUnit tests
│   ├── Dockerfile                   # Production container image for Render/Azure/etc.
│   └── Portfolio.Api.csproj         # .NET project file
├── my-portfolio/                    # Next.js 16 frontend application
│   ├── src/
│   │   ├── app/                     # Next.js app router pages
│   │   ├── entities/                # Domain models and API clients
│   │   ├── features/                # Isolated user-facing behavior
│   │   ├── shared/                  # Shared UI and utilities
│   │   └── widgets/                 # Page-level composition blocks
│   ├── public/                      # Static assets
│   └── .env.example                 # Sample environment variables
└── README.md                        # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- .NET SDK 8.0+
- npm, yarn, or pnpm

### Clone the repository

```bash
git clone https://github.com/havardhvestbo/portfolio.git
cd portfolio
```

### Backend (ASP.NET Core)

1. Install dependencies & run the API
   ```bash
   cd backend
   dotnet restore
   dotnet run
   ```
   The API listens on `http://localhost:5000` by default (see `Properties/launchSettings.json`).

### Frontend (Next.js)

1. Configure environment variables
   ```bash
   cd ../my-portfolio
   cp .env.example .env.local   # optional: adjust PORTFOLIO_API_BASE_URL if needed
   ```
2. Install dependencies and start the dev server
   ```bash
   npm install
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000) to browse the site.

## 📝 Customization

All portfolio data lives in the ASP.NET Core backend, with the service composed from domain-specific seed files.
Update the relevant seed file in `backend/Data/Seeds/` to change the content returned by the API, or replace the in-memory implementation with a database-backed service. The Next.js app is only the frontend and no longer carries its own duplicate content dataset.

Whenever you change backend data, restart `dotnet run` so the new snapshot is served to the frontend.

Backend data is organized by domain under `backend/Data/Seeds/`:
- `PersonalInfoSeed.cs`
- `SiteConfigSeed.cs`
- `NavigationSeed.cs`
- `ProjectsSeed.cs`
- `ExperiencesSeed.cs`
- `EducationSeed.cs`
- `SkillsSeed.cs`
- `CoursesSeed.cs`

### Journey map

Experience and education entries that have a `Location` become stops on the map, in the order they started. `Summary` is the sentence shown at the stop. The map knows the coordinates of the places listed in [norway.ts](my-portfolio/src/widgets/home/lib/norway.ts), so add new ones there.

### Project drawings

The drawings are matched to projects by `Id` in [scenes/index.ts](my-portfolio/src/entities/project/scenes/index.ts). A project without one gets a window with the passing landscape instead.

### Site URL

The site URL returned from the backend is configured via `Portfolio:SiteUrl` in appsettings, or `Portfolio__SiteUrl` as an environment variable in production.

## 📚 Available Scripts

**Backend**
- `dotnet run` (from `backend/`) – Start the ASP.NET Core API
- `dotnet build` – Compile the backend project
- `dotnet test backend/tests/Portfolio.Api.Tests/Portfolio.Api.Tests.csproj` – Run backend xUnit tests
- `docker build -t portfolio-api ./backend` – Build the backend container image

**Frontend**
- `npm run dev` – Start the Next.js dev server with Turbopack
- `npm run build` – Create a production build
- `npm run start` – Launch the production server
- `npm run lint` – Run ESLint for code quality
- `npm test` – Run frontend Vitest tests

## 🔌 API Endpoints

The backend exposes the following JSON endpoints under `/api/portfolio`:

- `/` – Complete portfolio snapshot (all sections in one payload)
- `/personal` – Personal information and social links
- `/config` – Site metadata (name, description, colors, social URLs)
- `/navigation` – Navigation items for the frontend
- `/projects` & `/projects/featured` – Full and featured project lists
- `/experiences` – Professional experience entries
- `/education` – Education history
- `/skills` – Skill matrix
- `/courses` – Course catalogue with credits/grades

Operational endpoint:
- `/healthz` – Lightweight health check for Render and other hosts

## 🎯 Pages

- **Homepage** (`/`) - The journey: landscape, projects, about, route map, skills and contact
- **About** (`/about`) - Background, how I like to work, and jobs outside software
- **Projects** (`/projects`) - Every project in detail, with its interactive drawing
- **Courses** (`/courses`) - Courses by semester, with filters for degree and subject
- **CV** (`/cv`) - Experience, education and skills, ready to print or save as PDF

## 🌐 Deployment

The frontend can be deployed on [Vercel](https://vercel.com/), but the ASP.NET Core backend in `backend/` must be deployed separately:

1. Deploy `backend/` to a .NET-capable host such as Render, Railway, Azure, or another ASP.NET hosting platform.
2. Configure backend CORS with `CORS_ALLOWED_ORIGINS=https://your-vercel-domain.vercel.app,https://your-domain.com`.
3. Set `Portfolio__SiteUrl=https://your-domain.com` on the backend host.
4. Set `PORTFOLIO_API_BASE_URL=https://your-backend-domain.com` in the Vercel project for `my-portfolio/`.
5. Deploy the Next.js frontend from `my-portfolio/`.

When a change touches both, deploy the backend first, so the frontend never asks for fields the API does not have yet.

Vercel does not run the ASP.NET Core backend folder for you. If the backend URL is missing or unreachable, the frontend now fails clearly instead of serving a second copy of the portfolio data.

### Backend on Render

The repository now includes `backend/Dockerfile`, so the easiest low-cost deployment path is a Docker-based Render web service.

1. Push the repo to GitHub.
2. In Render, create a new `Blueprint` from the repository root.
3. Render will detect [render.yaml](/Users/havardvestbo/Dokumenter/Projects/Portfolio/portfolio/render.yaml) and create the `portfolio-api` web service from it.
4. During the first Blueprint setup, provide values for the `sync: false` environment variables:
   - `CORS_ALLOWED_ORIGINS=https://your-vercel-project.vercel.app,https://your-domain.com`
   - `Portfolio__SiteUrl=https://your-domain.com`
5. Create the Blueprint and let Render deploy the backend.
6. Copy the deployed backend URL from Render, for example `https://portfolio-api.onrender.com`.
7. In the Vercel project for `my-portfolio/`, set:
   - `PORTFOLIO_API_BASE_URL=https://portfolio-api.onrender.com`
8. Redeploy the frontend on Vercel.

The Docker image binds to Render's injected `PORT` automatically, and the Blueprint uses `/healthz` as the service health check.

The default Blueprint settings are:
- `plan: free`
- `region: frankfurt`
- `rootDir: backend`
- `dockerfilePath: ./Dockerfile`
- `dockerContext: .`

If you want a permanently warm backend, change `plan` in [render.yaml](/Users/havardvestbo/Dokumenter/Projects/Portfolio/portfolio/render.yaml) before importing the Blueprint.

For local Docker testing:

```bash
docker build -t portfolio-api ./backend
docker run --rm \
  -p 5000:8080 \
  -e CORS_ALLOWED_ORIGINS=http://localhost:3000 \
  -e Portfolio__SiteUrl=http://localhost:3000 \
  portfolio-api
```

Render is a good hobby option, but its free web service spins down when idle. If you want the backend to stay warm and respond consistently, use a paid Render plan or Azure App Service instead.

Alternative backend platforms:
- [Render](https://render.com)
- [Railway](https://railway.app)
- [Azure App Service](https://azure.microsoft.com/products/app-service/)

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 📬 Contact

**Håvard Hetland Vestbø**
- GitHub: [@havardhvestbo](https://github.com/havardhvestbo)
- LinkedIn: [Håvard Hetland Vestbø](https://www.linkedin.com/in/h%C3%A5vard-hetland-vestb%C3%B8-0a9324151/)
- Email: havardvestbo@icloud.com
