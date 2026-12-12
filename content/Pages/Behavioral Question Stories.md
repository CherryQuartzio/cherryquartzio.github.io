---
publish: true
created: 2026-09-01
modified: 2026-12-12T08:04:35.823Z
---

Ready-to-deliver answers mapped to common prompts. Each is \~60–90 seconds spoken. **Bold** = anchor story to reuse across questions.

## Story index (reuse these 6 anchors)

| Anchor | Best for |
|---|---|
| **Boardman** | Conflict, challenge, reliability, internship, ambiguity, quality |
| **Horace** | Teamwork, leadership, iteration, technical depth |
| **Solorium** | Initiative, ownership, end-to-end, user focus |
| **Homarr** | Real users, Linux, OSS collaboration, initiative |
| **GNOME GPU** | Real users, Linux, polish, OSS, debugging |
| **Steam Engine** | Teamwork, learning fast, tradeoffs, leading peers |

---

## Teamwork & collaboration

### "Tell me about a time you worked with others."

**Use: Horace** (or Steam Engine if they want web/full-stack)

> For my undergrad Horace project, I led a team of three building a reinforcement-learning agent for Minecraft horse racing. We all liked Minecraft, but none of us had done RL in a custom environment before, so I split the work by strengths: I owned the environment spec, reward function, and training loop; one teammate focused on the Docker setup and world assets; another handled evaluation runs and logging.
>
> What made it work was agreeing early on how we'd measure success — not just "it moves," but a defined set of track scenarios we'd test against. I set up checkpoint save/load so anyone could reproduce a training run, and we did short syncs when reward shaping changed so nobody was debugging stale assumptions.
>
> We hit a **97% success rate** across those scenarios and shipped a reproducible pipeline the whole team could run. The main lesson for me was that clear interfaces between people matter as much as clear interfaces in code.

---

### "Tell me about a time you worked with people outside your immediate team."

**Use: Homarr** or **GNOME**

> When I contributed to the Homarr Home Assistant add-on, I wasn't on the core team that made the base application — I was a user hitting a real limitation. OIDC authentication existed in Homarr's Docker setup but wasn't exposed in the Home Assistant add-on UI, and there was already an open feature request for it.
>
> I read through how other HA add-ons bridge configuration to container env vars, studied Homarr's expected environment variables, and opened a PR with the full `config.yaml` schema, a `startup.sh` bashio bridge, and translated field labels so non-technical users could configure it.
>
> The maintainer merged it, and now anyone running Homarr in Home Assistant can enable OIDC or LDAP from the UI instead of forking the add-on. That experience taught me how to collaborate asynchronously with maintainers I’d never met — small PRs, clear testing notes, and matching their conventions.

---

## Conflict & disagreement

### "Tell me about a time you had conflict with others."

**Use: Boardman** (technical/process conflict, not personal)

> During my Deepiri internship on Boardman, a teammate had opened a PR with reliability improvements — a smarter JSON parser for LLM output and validation before writing to Plaky. It sat open while main kept moving, and when it was finally merged, a later merge **dropped** most of that work in favor of a simpler regex parser that broke on real model responses.
>
> The tension wasn't personal — it was that main had diverged and people assumed the features were already there because the prompts referenced them. I took the stale branch, rebased onto current main, and had to reconcile conflicts with other recent work like OpenRouter support.
>
> I restored the 3-stage parser and pre-write validation, added **8 tests** so it wouldn't get lost again, and documented what had happened in the PR. The conflict resolved by making the gap visible with tests rather than arguing about whose merge was "right." After that, silent failures — where the agent said a task was created but Plaky rejected it — became structured errors users could see.

---

### "Tell me about a time you disagreed with a teammate's technical approach."

**Use: Horace** (observation space) or **Steam Engine** (architecture)

> On Horace, we debated whether to train on raw pixels or a structured observation vector. One argument for pixels was that it's more "authentic" RL — the agent sees what a player sees. I pushed for structured observations: position, checkpoint progress, and a local block grid, without rendering frames.
>
> My reasoning was practical: we had one quarter, limited GPU time, and MineRL already made training slow. Structured obs would converge faster and make reward debugging interpretable — we could see *why* the agent failed a checkpoint instead of guessing from pixels.
>
> We prototyped both directions briefly; structured obs won on training time and debuggability. That choice is a big part of how we reached **97% success** on our test tracks. I learned to frame disagreements around constraints and measurable outcomes, not taste.

---

### "Tell me about a time you were wrong."

**Use: Horace** (reward shaping) or **Boardman** (assuming merge preserved code)

> Early in Horace, I over-weighted checkpoint crossing rewards without enough penalty for going off the centerline. The agent learned to trigger checkpoints by cutting corners through terrain and getting stuck — high episodic reward, useless behavior.
>
> I was wrong that "more reward for progress" would naturally produce good paths. After watching replays, I rebalanced toward centerline distance, added stall penalties, and tuned checkpoint rewards relative to lap completion.
>
> Success rate jumped after that iteration. Being wrong was actually useful because we had logging and fixed evaluation tracks — I could compare versions numerically instead of arguing from intuition.

---

## Leadership & ownership

### "Tell me about a time you took ownership of something end-to-end."

**Use: Solorium**

> Solorium Agent is the only project on my resume I built entirely from scratch. I noticed AI chat on websites becoming common, and my Ghost blog was growing to the point where visitors couldn't easily find answers scattered across posts.
>
> I owned everything: RAG pipeline design, Ghost content indexing with Chroma and local embeddings, hybrid guardrails to stay on-topic, Docker deployment, and webhook-driven re-index when I publish. I also defined the API contract the frontend needs — SSE streaming, model selection, citation in the done event.
>
> The result is a stateless service I actually run against my site — not a class assignment. Visitors get answers grounded in my content, and I don't maintain a manual FAQ as I add posts.

---

### "Tell me about a time you led a project."

**Use: Horace** or **Steam Engine**

> I led Steam Engine, a three-person undergrad team building a Steam game recommender. None of us had used Angular or Express before, so leadership meant more than assigning tasks — I had to set architecture early enough that we could learn in parallel.
>
> I chose a split: PostgreSQL + Express API for search and recommendations, Angular frontend, Docker Compose so anyone could boot the stack with one command. I implemented the core IR pieces — full-text search, similarity scoring, playtime-weighted genre vectors — and paired with teammates on UI and data ingestion.
>
> We shipped against **120,000+ games** with personalized recommendations and CI that ran tests and container builds on every push. Leading that project taught me to make decisions that reduce coordination cost, especially when the team is learning the stack at the same time.

---

## Failure, mistakes & learning

### "Tell me about a time you failed."

**Use: Horace** (early training) — frame as learning, not project failure

> The Horace project didn't fail overall, but my first reward design failed. The agent hit checkpoints inconsistently and exploited the reward by taking bad paths that looked like progress on paper.
>
> I treated that as a failed hypothesis, not a dead end. I added structured evaluation across multiple track layouts, watched failure modes directly, and redesigned rewards around centerline following and lap completion rather than sparse checkpoint spikes.
>
> We ended at **97% success** on our test suite, but the real outcome was learning that RL failures are usually observable if you invest in eval infrastructure early — which I now do before tuning hyperparameters.

---

### "Tell me about a time you received hard feedback."

**Use: OSS PR feedback** (Homarr/GNOME) or **Deepiri code review**

> On open-source PRs, feedback is public and direct. For my Homarr add-on PR, early review pushed me to match Home Assistant conventions more closely — bashio patterns, translation files for every config field, and Dockerfile structure using the official HA base image for bashio rather than hacking env vars in a shell script.
>
> Initially I had a working prototype that "worked on my machine," but it wasn't something a maintainer could support long-term. I refactored the startup bridge, added `translations/en.yaml`, and cleaned up the README so the add-on looked native to HA.
>
> It merged, and the feedback made me a better contributor — I now read existing add-ons before writing new code instead of shipping the first thing that runs.

---

### "What would you do differently?"

**Use: Horace** or **Steam Engine**

> On Horace, I'd invest in automated eval earlier. We got to **97%** through manual test runs across scenarios, but a scripted eval harness from week two would have made reward iterations faster and less subjective.
>
> The environment and Docker setup were the right calls; what I'd change is process — fixed benchmark tracks, logged metrics per checkpoint version, so the team could compare runs without me being the bottleneck.

---

## Challenge & problem-solving

### "Tell me about the hardest technical problem you solved."

**Use: Boardman**

> The hardest problem on Boardman was silent agent failures. The LangChain agent would call a tool to create a Plaky task, tell the user it succeeded, and the write would fail later — wrong field key, invalid option value, or malformed JSON in the model output. Users trusted the chat; the board was wrong.
>
> I attacked it on two layers. First, a **3-stage JSON parser** — whole-text parse, markdown fence extraction, then balanced-bracket scan — because LLMs rarely return clean arrays. Second, **pre-write validation** against the live Plaky schema so bad field values return structured warnings before anything is queued.
>
> I added **8 tests** around both paths after reviving a stale PR that had been dropped in a merge. That turned a fuzzy "the agent feels unreliable" problem into deterministic failures we could catch in CI.

---

### "Tell me about a time you had to learn something quickly."

**Use: Steam Engine**

> Steam Engine was my first serious Angular and Express project — three teammates, same experience level, hard deadline. I learned by narrowing scope: get Docker Compose working first, seed a minimal games table so the API was testable, then layer search before recommendations.
>
> I leaned on patterns from class — IR algorithms, SQL — for the parts I understood, and paired on framework idioms with teammates. Within a few weeks we had full-text search, a recommendation scorer blending Jaccard similarity and genre vectors, and CI running tests on every push.
>
> The project shipped. The lesson was to learn just enough of the framework to unblock the team, then deepen knowledge where the product actually needed it — search and ranking, not every Angular feature.

---

### "Tell me about a time you debugged a difficult issue."

**Use: GNOME GPU** or **Boardman JSON parser**

> On the GPU Profile Selector GNOME extension, profile switches use `envycontrol` via `pkexec` and can take up to a minute. The extension fired the command and immediately showed "reboot needed," even when the user cancelled auth or selected the profile they were already on.
>
> I replaced fire-and-forget spawns with `Gio.Subprocess` and a completion callback, tracked in-flight state to block duplicate switches, and compared the profile before and after to decide whether a restart prompt was actually warranted.
>
> The PR merged into an extension with **70,000+ installs**. It was a good reminder that "buggy UI" on Linux often means async lifecycle — you have to model the real command, not the happy path.

---

## Ambiguity & changing requirements

### "Tell me about a time requirements were unclear or kept changing."

**Use: Boardman** (internship) or **Deepiri** broadly

> Boardman during my internship was an active open-source repo — webhooks, agent tools, and Plaky schema rules kept evolving while I was reviving a stale PR. Requirements weren't a spec doc; they were "main moved, this PR is stale, we still need validation and parsing."
>
> I treated main as the source of truth, listed what the stale branch was supposed to add versus what main actually had, and wrote tests for the gap. That became my requirements: parser handles fenced JSON, validation rejects bad Plaky fields, agent surfaces warnings.
>
> Shipping that cluster without regressing OpenRouter or repo-tag work meant defining done as "tests pass and behaviors match prompts" rather than waiting for a formal ticket.

### "Tell me about a time you questioned a requirement."

**Use: Homarr** (user-initiated) or **Horace** (structured vs pixels)

> For Homarr, the "requirement" from the add-on was effectively: run with SQLite and credentials auth only. But Homarr itself already supported OIDC and LDAP — the limitation was the add-on wrapper, not the product.
>
> I questioned whether that restriction was intentional or just unfinished work. The open GitHub issue confirmed users wanted OIDC from the HA UI. So I didn't ask for permission to change product direction — I implemented the bridge maintainers would need and opened a PR.
>
> It merged. Questioning the requirement meant reading the upstream project, not assuming the thinnest wrapper was the final design.

---
## Quality, reliability & users

### "Tell me about a time you improved reliability or caught a bug before it shipped."

**Use: Boardman** or **Deepiri CI**

> On Boardman I revived validation that had been lost in a merge. Without it, the agent could queue Plaky writes with invalid field keys — failures showed up later or not at all. I reintroduced schema validation before write, structured error responses, and **8 tests** covering bad options, unknown keys, and tool behavior.
>
> Separately during the internship I reviewed **10+ PRs** and maintained PyTest and GitHub Actions pipelines — catching issues like rate-limit gaps and CI misconfiguration before they hit main.
>
> The theme for me is closing the loop between "the software said it worked" and "the system actually did the thing."

### "Tell me about a time your work affected real users."

**Use: Homarr** or **GNOME**

> My Homarr PR addressed a real community feature request — OIDC and LDAP from the Home Assistant configuration tab. Before that, homelab users who wanted SSO had to fork the add-on or hand-edit environment variables inside the container.
>
> I use Homarr myself, but the impact isn't just personal: the PR merged upstream, so anyone on the add-on gets the same configuration surface Homarr's Docker docs describe, without leaving HA's UI.
>
> Similarly, the GNOME GPU extension PR landed in a project with **70,000+ installs** — small UX fixes, but on software people run daily on their laptops.

---

## Initiative & going above and beyond

### "Tell me about a time you went above and beyond."

**Use: Solorium** or **Homarr/GNOME** (scratch your own itch)

> Homarr is a good example of beyond the assignment — no one asked me to build it. I hit a limitation as a user, confirmed others had the same issue, and shipped a full solution: schema, startup bridge, Dockerfile refactor, translations, docs.
>
> Solorium is the same pattern at a larger scale: I designed and deployed an entire RAG backend for my blog because I wanted visitors to ask questions as content grew — not because it was coursework.
>
> Both are open source. I tend to go deep when I'm also the user.

### "Tell me about something you did without being asked."

**Use: Deepiri** — setup script + AGENTS.md

> At Deepiri, beyond feature work on Boardman, I added an environment setup script ([#217 on deepiri-platform](https://github.com/Team-Deepiri/deepiri-platform/pull/217)) that walks new contributors through dependencies and team-specific install steps, and AGENTS.md/CLAUDE.md ([#39](https://github.com/Team-Deepiri/deepiri-boardman/pull/39)) so coding agents — and humans — had accurate repo context.
>
> Onboarding was slowing people down and docs were drifting from the code. No one ticket said "fix this," but it was blocking the team. I scripted the happy path and added a rule to keep agent instructions synced when features change.

---

## Time pressure & prioritization

### "Tell me about a time you had a tight deadline."

**Use: Horace** or **Steam Engine**

> Horace had a fixed semester end date and MineRL Docker builds alone take \~15 minutes. I prioritized a vertical slice early: custom world loads, agent mounts horse, completes one checkpoint — before fancy reward tuning.
>
> That let us fail fast on environment bugs. Once the slice worked, I invested in reward shaping and the **97%** eval suite. We cut scope on pixel-based policies and macro actions that weren't paying off.
>
> Deadline pressure forced explicit "what proves done" — defined test tracks, not open-ended "make it smarter."

---

## SpaceX-flavored variants

### "Tell me about a time you owned software through real-world performance."

**Use: Homarr** or **Solorium** or **GNOME**

> I try to close the loop between what I ship and how it behaves outside my laptop. On Solorium, that meant Docker deployment, webhook re-index when I publish, guardrails so off-topic queries don't hallucinate, and rate limits — not just a notebook demo.
>
> On Homarr and the GNOME GPU extension, I was the user on real Linux hardware. Bugs showed up in daily use — OIDC not exposed, profile switch UI lying about state — and I fixed them upstream where other people hit the same issues.

### "Tell me about a time you worked close to the OS / Linux."

**Use: Homarr + GNOME** (combine briefly if needed)

> Two examples: the Homarr add-on bridges Home Assistant's bashio config layer to a container's environment at startup — Dockerfile multi-stage with the HA Alpine base, startup script mapping OIDC/LDAP/database settings.
>
> The GNOME extension wraps `envycontrol` and `pkexec` on Fedora — subprocess lifecycle, polkit auth cancellation, quick-settings UI on GNOME 48. Both are Linux desktop/homelab software used by real people, not sandboxed web apps.

---

## Quick picker before an interview

| If they ask…    | Open with…                        |
| --------------- | --------------------------------- |
| Teamwork        | Horace or Steam Engine            |
| Conflict        | Boardman stale PR                 |
| Leadership      | Solorium or Steam Engine          |
| Failure / wrong | Horace reward iteration           |
| Hardest problem | Boardman silent failures          |
| Learn quickly   | Steam Engine                      |
| Initiative      | Solorium or Homarr                |
| Real users      | Homarr or GNOME                   |
| Reliability     | Boardman + Deepiri CI             |
| Linux / systems | Homarr + GNOME                    |
| Internship      | Boardman + setup script + reviews |

## Practice note

You do **not** need memorized word-for-word scripts. Know for each anchor:
1. **Situation** (one sentence — why you cared)
2. **Your specific action** (what *you* did, not "we" for everything)
3. **Result** (number or concrete outcome)
4. **One sentence lesson**

If stuck, say: *"Let me think of the best example"* — then pick from the table above.
