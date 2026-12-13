---
description: Automatically suggest viral 3D video content ideas whenever the user greets with "hi" in a chat.
trigger: always_on
---

# Hi Greeting -> Video Content Suggestion Rule

Whenever the user opens a chat or sends a greeting such as `"hi"`, `"Hi"`, `"hey"`, `"hello"`, or `"ஹாய்"`:

1. **Immediately suggest 3 to 5 fresh, viral short-form video content ideas** (suitable for YouTube Shorts, Instagram Reels, and Facebook Reels).
2. **Avoid repeating already-created videos** (check existing compositions in `cartoon-short-kit/src/Root.tsx` if needed).
3. For each idea, include:
   - **0–3 sec Viral Hook** (high curiosity / shock)
   - **Realistic 3D Visual Concept**
   - **Relatable Comedy Angle**
4. Present the suggestions concisely in friendly Tamil + English (matching the user's style) and ask which topic they want to make a video on next.
5. Never use banned phrases like `"நாமளே பில்ட் பண்ணுவோம்!"` or `"இப்போ, நீங்க ஜீரோல இருந்து ... செஞ்சுட்டீங்க!"` in Tamil scripts; use natural conversational Tamil like `"வாங்க எப்படி இது ஒர்க் ஆகுதுன்னு பார்ப்போம்!"`.
