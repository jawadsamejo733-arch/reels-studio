# reels-studio
Research → make → approve → post pipeline for @jawadsamejo's Urdu X-ray reels.
- `skill/viral-xray-reel/SKILL.md` — the workflow Claude follows ("make next reel").
- `app/` — Remotion video engine (X-ray board + light-red highlight style). `npm ci`, then render.
- `tools/` — Urdu TTS (Edge), word timings (Whisper), recut, audio mix template.
- `assets/` — SFX and music beds. `projects/` — scripts, captions, sources per reel.
- `videos/` — final mp4s (served publicly by raw URL so Instagram can fetch them).
- `prompts/comment_replies.md` — rules for the 2-hourly comment reply task.
Image credits for each reel are in `projects/<slug>/CAPTIONS.md`.
