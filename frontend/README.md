# DevPilot web

React + TypeScript + Vite frontend for DevPilot (GitHub repo indexing and AI chat over your code).
Ported 1:1 from the Claude Design canvas.

```bash
npm install
npm run dev        # http://localhost:5173  (proxies /api to http://localhost:8080)
npm run build      # typecheck + production build
```

## Routes

| Path | Page |
| --- | --- |
| `/` | Landing (animated hero, pipeline demo, feature wheel) |
| `/login` | Sign in with GitHub (animated background, mascot) |
| `/auth/callback` | OAuth hand-off screen (animated background) |
| `/overview` | Workspace overview |
| `/repositories` | Repository cards: search, visibility and status filters, sync, start indexing |
| `/repositories/:id` | Repository details, indexing progress and steps |
| `/repositories/:id/chat` | Repo-scoped AI chat with citations and code references |
| `/settings` | GitHub profile, session, preferences, log out |

Main navigation is Overview, Repositories and Settings. Chat is only reachable from a repository.

## Layout

```
src/
  pages/<Page>/
    <Page>.tsx        markup (generated from the design, then hand-edited)
    <Page>.css        page-scoped styles + keyframes (prefixed with the page name)
    use<Page>.ts      state and view-model for the page
  services/           auth, repository and streaming chat API clients
  lib/sx.ts           CSS-string -> style object helper for runtime-dependent styles
public/               mascot images
```

Each page renders from a view-model returned by its `use<Page>` hook, so the markup contains no logic.

## Backend integration

- Auth and repository operations call the Spring Boot API through the Vite `/api` and `/oauth2` proxies.
- Repository indexing progress is polled from the backend every two seconds while a job is active.
- Chat sends questions to `POST /api/chat/ask` and displays the returned answer and citations. Source links open the cited commit and line range on GitHub.
- Chat uses a token-by-token SSE endpoint; citation sources are sent after the answer stream completes.
- Landing page illustrations may show sample code as product previews; workspace repository and chat data come from the API.

## CSS notes

- Static inline styles from the design were extracted to `.uN` classes at the bottom of each page's CSS. Their selector uses the page class twice (`.pg-x.pg-x .uN`) so they keep winning over the hover/helper rules above them, as inline styles did.
- Animated backgrounds exist only on Login and AuthCallback (plus the Landing hero, as in the design).
- `prefers-reduced-motion` disables all animation.
