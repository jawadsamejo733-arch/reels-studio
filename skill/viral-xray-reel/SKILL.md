---
name: viral-xray-reel
description: Research, make and publish the next viral X-ray / orthopaedic Urdu reel for the user's Instagram (@jawadsamejo). Reads the account's own reel stats through Windsor.ai, researches what X-ray content goes viral elsewhere, picks the best topic, builds the video (openly licensed X-rays, light-red highlights, Urdu voice, music and SFX), writes the caption, hashtags and pinned comment, asks for approval, then posts now or after N hours, and keeps safe auto-replies to comments running. Use when the user says "make next reel", "next reel", "next X-ray video", "research and make a reel", or "post it after N hours".
---

# Viral X-ray reel

Home: the GitHub repo `jawadsamejo733-arch/reels-studio` (public). The cloud machine is wiped when idle, so
everything that must survive (code, project sources, final mp4s, research notes) is committed and pushed there.

Account: Windsor.ai connector `instagram`, account id `17841402407516016` (@jawadsamejo). Check with `get_connectors`.

## Hard rules
- **Never post without the user's explicit answer** to the approval question. "Post after N hours" is that answer:
  the scheduled post then runs without asking again.
- Images: only CC BY, CC BY-SA, CC0 or public domain (Cureus via Europe PMC, Wikimedia Commons). No NC/ND, no
  Radiopaedia, no screenshots of other creators' videos, no patient faces. Credit every image in the caption.
- Never claim an X-ray belongs to a celebrity or a named person unless a primary source proves it.
- Research other accounts for *ideas and formats only*; never copy their script, images, audio or video.
- Medical: educational framing, "not medical advice" line, no dosing advice, no diagnosis of viewers.
- Keep the user's email and any API keys out of files, commits and logs.

## 0. Setup (each fresh machine)
```bash
cd /home/user && git clone https://github.com/jawadsamejo733-arch/reels-studio && cd reels-studio/app && npm ci
pip install edge-tts faster-whisper scipy numpy pillow   # most are preinstalled
mkdir -p /root/.claude/skills && cp -r ../skill/viral-xray-reel /root/.claude/skills/
```
If the repo is not on the session, attach it with `add_repo` (owner `jawadsamejo733-arch`, repo `reels-studio`, access push).

## 1. Own performance (what works on THIS account)
`get_data` connector `instagram`, `date_preset: last_30dT` (trial limit), fields:
`date, media_id, media_caption, media_permalink, media_views, media_reach, media_reel_avg_watch_time,
media_reel_skip_rate, media_shares, media_saved`. (Do not ask for reposts/likes: Instagram Login returns errors/nulls.)
Per reel compute: share rate = shares/views, save rate, watch % = avg watch / video length, skip rate.
Rank by share rate first (shares drive reach), then watch %, then skip rate. Write `research/YYYY-MM-DD_perf.md`.
Baseline (Dec 2026): full-body hardware X-ray 14.6K views, 1.56 % shares, 29 % skip, 31 % watched;
Stone Man 8.6K, 0.19 % shares; other non-X-ray reels 200-1.9K views. X-ray "spectacle" content is the winner;
sad/educational stories get saves but few shares.

## 2. Research (what goes viral elsewhere)
Run several WebSearch queries in one turn (mode extended for trends): viral X-ray TikTok/Reels, swallowed objects,
"guess the X-ray", hardware/"count the screws" X-rays, rare bone disease cases, recent news X-ray cases (last 60 days).
Proven viral formats: (1) one-person hardware/injury X-ray "count the damage"; (2) swallowed/stuck object;
(3) guess-the-X-ray quiz with reveal at the end; (4) hidden finding ("the X-ray showed what doctors missed");
(5) child-safety warnings (button battery vs coin, magnets). Score each candidate 0-3 on:
spectacle in frame 1 · share trigger (warning / count / quiz / shock) · CC BY image available · not done before
(check `projects/`) · relevance to an Urdu/Pakistani audience. Pick the top topic plus 2 backups; write
`research/YYYY-MM-DD_topic.md` with the sources.

## 3. Images
Europe PMC REST (`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=...%20AND%20LICENSE:%22cc%20by%22`)
for open case reports (Cureus PDFs: `pdfimages -j`), or Wikimedia Commons thumbnails (User-Agent, space requests,
expect HTTP 429). Record author, journal, year, DOI, licence. Build one tall `board.jpg` (panels with 20 px gaps)
and `mask.png` (top-hat `im - grey_opening(size 25-41)`, threshold, RGBA (255,140,150), photos zeroed) into
`app/public/<slug>/`.

## 4. Script (55-65 s, Urdu)
- FIRST FRAME RULE (user, after the swallowed reel flopped at 278 views/80 min): frame 0 must read instantly as
  an X-ray of a BODY: wide view with spine/ribs/pelvis or a full limb, high contrast, black background, blue-grey
  like the winning reel. Never open on a tight grey crop or a highlighted detail; never show a later answer in it.
  Check frame 0 at phone size before rendering.
- 0-2 s: the single most shocking full image + the payoff line on screen (no slow build-up).
- Give the viewer a job: count, guess, or spot ("کتنے پیچ گنے؟", "بتائیں یہ کیا نگلا؟ 👇").
- Every 4-6 s a new reveal (box + label + SFX). Bilingual labels: Urdu title, English sub.
- ~65 % in: share line ("یہ ویڈیو کسی ڈاکٹر دوست کو بھیجیں"). End: quiz answer / lesson + comment prompt.
- About 140-160 Urdu words. Plain Urdu for TTS (no diacritics, no [tags]).

## 5. Voice
**Default: OpenRadio, voice "Ahmad"** (`elevenlabs_3T5Zbv3ekfwIvj6wyRNC`, model `eleven_v4`), the user's choice.
Key: extract at runtime only (never write it to a file, log or commit; mask `orv_…` in any output).
`python3 tools/openradio_tts.py vo_prep.txt takeOR.mp3` (~0.75 credit per character; one call per take, never retry blindly).
Script for Ahmad (`voice/vo_prep.txt`): zer/zabar/pesh on words that are easy to misread (نِگَل, مِقناطِیسی, آنتوں…),
emotion tags at the start of a sentence ([excited] [curious] [mysteriously] [shocked] [surprised] [serious] [urgently]
[warmly] [sadly] [relieved]) and "..." for dramatic pauses before each reveal. Check the take with Whisper before use.
Post: `ffmpeg -af "silenceremove=stop_periods=-1:stop_duration=0.35:stop_threshold=-38dB:stop_silence=0.3,atempo=1.18,loudnorm=I=-21:TP=-2"`
(Ahmad reads slowly with tags: expect ~1.35x the Edge length before tempo; keep atempo <= 1.2).
Fallback only if OpenRadio fails or is out of credits (tell the user): Edge `ur-PK-AsadNeural` via `tools/urdu_voice.py`
(plain text, NO diacritics, numbers as digits, simpler words: تلاش کا بٹن, کھانے کی نالی).
ElevenLabs only with the user's OK. Word timings: `python3 tools/wh.py take.wav` → `w.json`.
If the voice changes after the video is timed, warp instead of re-timing: map old anchor words to new times
(see `W_OLD/W_NEW` in `app/src/videos/swallowed/Swallowed.tsx` and `OLD/NEW` in `projects/swallowed/audio/mix.py`).

## 6. Video
Copy `app/src/videos/gs/` to `app/src/videos/<slug>/`, rename exports, register in `app/src/Root.tsx`.
Edit `CAMS` (camera keys), `ITEMS` (boxes + labels), `CAPS` (chips), `BREAKS`, credit line, all timed to `w.json`.
Colours: highlight `#ff8f9c`, amber boxes `#ffb53a`. Stills check (`npx remotion still ... --scale=0.25`, ≤4 in
parallel), then `COMP=<Id> node scripts/render.mjs out.mp4 0 <frames-1> 1 4` with `TEMP=TMP=/tmp/remotion-tmp`.
Gotcha: a composition's durationInFrames must cover every frame its child reads, or frames freeze.
Audio (voice-forward, user approved): compress the voice first (`highpass=f=70,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-24dB:ratio=4:attack=4:release=120:makeup=4`), music duck 0.9 at -25 dB, SFX -7 dB, voice +6 dB (see `projects/swallowed/audio/mix.py`). Audio: adapt `tools/mix_template.py` (voice + ducked music from `assets/music/` + SFX from `assets/sfx/`, loudnorm
-11 LUFS). Mux: `ffmpeg -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v libx264 -crf 17 -af "alimiter=limit=0.8:level=false" -c:a aac -b:a 192k -movflags +faststart -shortest final.mp4`.
QA: frame count, ebur128 ≈ -11 LUFS, `blackdetect=d=0.2`, `freezedetect=n=0.003:d=1` (none), contact sheet look.

## 7. Texts → `projects/<slug>/CAPTIONS.md`
Instagram caption: Urdu first, then English, ≤2,200 chars, hook line first, 4 emoji bullets, share/comment ask,
"⚠️ تعلیمی ویڈیو ہے، طبی مشورہ نہیں / For education only", image credits, 10-15 hashtags.
Plus: pinned comment, YouTube title + tags (<500 chars), full source list with licences.

## 8. Approval (always)
Commit + push the project. SendUserFile the mp4, show the caption, then ask (AskUserQuestion):
**Post now** · **Post after N hours** · **Post as Trial Reel** · **Change something**. Wait for the answer.

## 8b. Posting time
Audience: India, Pakistan, Bangladesh (UTC+5 to +6). Best slot so far: 19:30-22:30 PKT (14:30-17:30 UTC); the X-ray reel
(posted 00:42 PKT) and Stone Man (03:17 PKT) went big at night, morning/daytime posts stayed < 700 views.
**Growth check before every post** (user's rule): pull the last reels' views; if the newest reel is still climbing fast
(> ~1,500 new views since the last check and accelerating), wait ~12 h so the two reels don't compete. Put this check
into the scheduled-post message as step 0.

## 9. Publish
1. `cp final.mp4 videos/<slug>.mp4`, commit, push. URL:
   `https://raw.githubusercontent.com/jawadsamejo733-arch/reels-studio/main/videos/<slug>.mp4` —
   check `curl -sI` gives 200 and the right content-length (mp4 must be < 100 MB).
2. Now: `instagram_create_video_post` (account `17841402407516016`, video_url, caption; `trial_params`
   `{graduation_strategy: "SS_PERFORMANCE"}` for a Trial Reel), then `instagram_create_comment` with the pinned-comment
   text (the API cannot pin; tell the user to pin it in the app).
3. After N hours: `send_later` (delay_minutes = N×60, initiation `human_request`, name "Post <slug> reel") with a
   message that contains everything needed without context: account id, video URL, the full caption text, the
   comment text, "the user already approved this post". When it fires: post, comment, report the permalink.
4. Append the post (date, slug, permalink) to `projects/posted.md`, commit, push.

## 10. Comment replies
One recurring scheduled task named **"Reel comment replies"** (check `list_triggers` first; never create a second).
Every 2 hours, fresh session, Windsor connector, prompt = `prompts/comment_replies.md` (self-contained rules).
