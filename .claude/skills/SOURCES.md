# Installed skills — sources

Installed 2026-12-01. Each was cloned at the commit below, its SKILL.md and bundled files were reviewed, and only the needed folders were copied. To update: re-clone, review the diff, copy again.

| Folder here | Source repo @ commit | License | Notes |
|---|---|---|---|
| threejs-fundamentals, threejs-animation, threejs-geometry, threejs-lighting, threejs-materials, threejs-postprocessing | CloudAI-X/threejs-skills @ 0e18186 | MIT | unchanged |
| blender-camera-cinematography, blender-animation, blender-lighting, blender-scene-assembly, blender-rendering | arjun988/blender-skills @ 904f095 | MIT | **renamed** from `camera-cinematography`, `animation`, `lighting`, `scene-assembly`, `rendering` (folder + `name:`) to avoid ambiguity |
| blender-director | arjun988/blender-skills @ 904f095 | MIT | unchanged; routes to other pack skills that are not installed |
| ffmpeg-skill | kajisho5/ffmpeg-skill @ 6337b6e | MIT | copied SKILL.md, scripts/, references/, templates/. Scripts are stdlib Python calling local ffmpeg; no network imports found |
| higgsfield | OSideMedia/higgsfield-ai-prompt-skill @ e90ed07 | MIT | copied SKILL.md, reference .md files, skills/ (sub-skills, markdown), specs/, scripts/higgsfield_memory.py. Not copied: repo `.claude/settings.json`, tests, other maintainer scripts |
| film-director-video, film-director-image | smixs/visual-skills @ 61a60d3 | CC-BY-4.0 (attribution: smixs/visual-skills) | **renamed** from `video`, `image` |
| shortfilm-prompt | jnMetaCode/ai-shortfilm-prompts @ d5f9df1 | MIT | unchanged |
| viral-hooks, viral-short-form, viral-short-form-ideas, viral-instagram-reels, viral-youtube-shorts, viral-tiktok-content, viral-captions-and-ctas | vyralcontent/content-skills @ 349e495 | MIT | unchanged |

Considered, not installed: heygen-com/hyperframes `music-to-video` (built for HyperFrames compositions and high-energy tracks), rediumvex/ai-video-generator-claude (marketing ad templates), OpenMontage (AGPL, full system). Deferred to Stage 4: official higgsfield-ai/skills + Higgsfield MCP.
- hyperframes, hyperframes-cli: npx skills add heygen-com/hyperframes (copied 2026-12-05)
