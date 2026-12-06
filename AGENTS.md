<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->
- Grades, exam subjects, levels and exam years come only from src/lib/exam-catalog.ts — single place to edit the exam list.
- Learning tasks live in Supabase; authenticated server functions read owner-scoped attempts with pagination, while narrow service-only RPCs record atomic graded attempts and aggregate privacy-limited leaderboards to prevent client-written XP.
- Existing public learning surfaces load private data only inside client-only suspense queries; signed-out queries return no private data, avoiding SSR bearer-token failures while retaining existing URLs and auth flows.
- Task drafts: admin access is checked server-side via user_roles + has_role (RLS on tasks); students only see status='approved' tasks — never gate admin by client checks.
- Duels: server creates the duel row (questions + opponent fixed at start); the server function grades and service-only finish_graded_duel stores the result; XP = public.compute_xp (10 per solved task + duel xp_awarded) so every XP write goes through it.
- Task selection and answer/explanation endpoints share eligibleTasks plus database profile-scope guards; both grade and selected exam level must match to prevent alternate-path access.
- Simulator parts use exam_part rather than difficulty; starting_difficulty only prioritizes initial study tasks so CE structure stays independent of difficulty.
- Onboarding diagnostics persist ten server-selected auto-graded task IDs in owner-readable diagnostic_runs and grade them server-side before completing onboarding; this prevents client-supplied scores.
- All grading (attempts, simulator, duels, diagnostic) goes through checkAnswer/earnedPoints in src/lib/answer-check.ts, which also holds the per-type task data contract; the RPCs record_graded_attempt and finish_graded_duel only store server-graded results, so correctness is defined in one place.
- Task solutions (answer, explanation, steps) never reach the browser before grading: eligibleTasks/eligibleTask read only PUBLIC_TASK_COLUMNS with the user client, the signed-in role has no SELECT on those three columns, and graders add them with withSolutions (src/lib/task-access.ts, service client). saveAttempt returns the solution with the result and grades already solved tasks as practice without saving.
- Open (written) answers are graded by the AI against the model solution and steps (src/lib/open-grading.ts); the student's text is passed as tagged data, the score is clamped to the task's points, and each grading counts against the tutor's daily AI limit (use_tutor_message). There is no self-assessment for XP.
- Answer inputs for every task type render through src/components/TaskInput.tsx; server-graded screens send options through clientOptions() so an "order" task never ships its correct order.
- Exam-sheet visuals (task sheet, lettered choices, square progress, stamps, pen marks, notebook covers) come only from src/components/exam-ui.tsx and tokens in src/styles.css, so pages never restyle these by hand.
- Profile columns the signed-in role cannot write (starting_difficulty, xp, streak) are written only in server functions with the service client, scoped to the caller's id — column grants reject them from the user client.
- Onboarding skips the diagnostic only when diagnosticSubjects() finds no chosen exam with 10 quick tasks; the server function and the profiles trigger both re-check it so a client cannot skip an available test.
- eligibleTasks queries only the profile's subjects and levels, and single-task endpoints use eligibleTask — never load the whole tasks table per request.
- Page motion (section entrance, scroll reveal with a pen stroke, reading-progress line, active-nav tick) lives in src/components/PageMotion.tsx plus the "Page motion" block at the end of src/styles.css; AppShell mounts it, so every signed-in page gets it. .card-surface is revealed automatically; mark other blocks with data-reveal-item. It all switches off under prefers-reduced-motion.
- Topographic contour lines come from one file, public/contours.svg, used as a CSS mask filled with var(--primary) so they follow the theme colours; the utilities .contour-page (fixed page background, mounted in AppShell), .contour-card and .contour-corner live in the "Topographic contour lines" block of src/styles.css. Use them on dashboard-style surfaces only; task screens keep the notebook look (paper-grid, exam-ui).
- Fonts: Fraunces (display/headings), Geist (body), Geist Mono (numbers, labels) and Caveat (font-hand, only for short handwritten margin notes), loaded in src/routes/__root.tsx and mapped in the @theme tokens of src/styles.css.
- The Sākums dashboard is two columns (work on the left, progress rail on the right from xl up). Its logic (greeting, continueTarget, dailyMission, weekSquares, ceRoad, examDates) is pure in src/lib/dashboard.ts and its blocks are presentational in src/components/DashboardParts.tsx, so they can be checked with sample data. The daily mission counts what was done today plus what is still open, so finished items get ticked rather than disappearing; seen Īsie are counted per Riga day in localStorage (markShortSeen in src/lib/shorts.ts).
- Quick search (Ctrl/⌘+K, src/components/QuickSearch.tsx) is mounted by AppShell and lists AppShell's pages plus the subjects and topics from the learning data; the phone tab bar's centre "Sākt" button opens continueTarget.
- Navigation lists (sidebar, phone tab bar, "Vairāk" sheet) are defined once in src/components/AppShell.tsx, which every signed-in page wraps itself in, so a new page is added to the menus in one place.
- /macibas keeps the open subject, tab and auto-started topic in the URL search (prieksmets, skats, tema) so the dashboard and the Kartītes menu item can deep-link into it.
- The AI tutor chat is one panel (src/components/TutorPanel.tsx) lazy-mounted in __root and opened with openTutor() from src/lib/tutor-store.ts, because fullscreen sessions render outside AppShell; its prompt, limits and history size live in src/lib/tutor.ts.
- askTutor counts each message through the service-only RPC use_tutor_message before calling the model and adds the correct answer to the prompt only when a saved attempt exists for that task, so neither the daily limit nor the answer can be unlocked from the client.
- Chat surfaces are composed from src/components/ai-elements (installed AI Elements), styled with the project tokens rather than hand-built message or composer primitives.
- public.has_role is SECURITY INVOKER: RLS on user_roles limits it to the caller's own roles, so never make it SECURITY DEFINER again or call it to check another user from a signed-in client.
- Exam days live only in the schedule tables in src/lib/exam-catalog.ts; countdowns use nextExam(), which returns null when a chosen level has no centralized exam and flags years after the schedule's own as estimates.
- Flashcards and essay prompts are scoped by subject + stored level (no grade list): content_matches_profile in RLS and matchesContent in server code, the same mapping as tasks.
- Flashcard scheduling is nextReview in src/lib/flashcards.ts; the service-only RPC record_flashcard_review only stores it and enforces access, the due date, the daily new-card limit and the XP cap, and compute_xp sums flashcard_days — so flashcard XP cannot be written from the client.
- gradeEssay reserves a daily grading by saving the submission through the service-only RPC start_essay_submission before calling the model and deletes it when grading fails, so parallel requests cannot pass the limit and failed gradings do not count.
- FlashcardDeck and EssayWorkspace are presentational (data + callbacks); their containers hold the queries, so the screens can be rendered with sample data when no signed-in session is available.
- Night light uses one root overlay and a shared local preference store; the head bootstrap reuses its pure normalization/opacity functions so saved settings apply before paint on every route.
- The Examio logo is rendered only through src/components/ExamioLogo.tsx (mark + wordmark, entrance animation gated by the head bootstrap flag), and the files in public/ (favicon, PWA icons) are generated from the same mark, so a logo change happens in one place.
- Learning persona and badges: computePersona (src/lib/persona.ts) and BADGES (src/lib/achievements.ts) are pure; getPersona/checkBadges in src/lib/persona.functions.ts award badges with the service client scoped to the caller, so badges cannot be written from the client.
- Weekly leagues need no tables: getLeague derives tier from profiles.xp and this week's XP from attempts, flashcard_days and duels (the same sources compute_xp sums); groups of 20 are a stable hash of user id + Riga week (src/lib/league.ts). Only "Vārds U." names are shown.
- Īsie (TikTok-style micro-lessons) content lives in src/content/shorts.ts (no table); likes and seen state stay in localStorage.
- Klases cīņa uses Supabase Realtime broadcast + presence on channel examio-battle-<code> (no tables); the host grades all answers per question through battleCheck, which accepts only a task with the HMAC ticket battleQuestions signed for that host, and the battle never gives XP.
- CE prognoze (src/lib/prediction.ts) is a deterministic estimate: recent accuracy × (0.4 + 0.6 × topic coverage); keep it labelled as approximate.
- Friends and teams (friendships, teams, team_members; migration 20261205182810 applied directly in Supabase with the owner's consent while Lovable credits were out): signed-in users can only SELECT rows that involve them (my_team_id() avoids recursive RLS); every write goes through src/lib/social.functions.ts with the service client. Friend codes are the first 8 hex digits of the user id; team codes come from teamCode() (crypto random, never Math.random) in src/lib/social.ts. Weekly XP for leagues, friends and teams comes from weeklyXpByUser (src/lib/weekly-xp.server.ts).
