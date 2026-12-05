## Findings

1. **Medium — prop state leaks across backward scrubs**  
   `02_previz_threejs/src/main.js:170-182`  
   Scenario: render 10E first (slot 0 letter gets `scale: 2.5`), then scrub/render 10A or 07D (same slot, attached to `M.handR`). The attach path resets position/rotation but not scale, so the held letter remains 2.5×. Output at a time depends on previously rendered time.  
   Minimal fix: in the `pr.attach` branch, reset `m.scale` (and preferably all local transform components) to the attached-prop defaults.

2. **Medium — recording duration/audio are truncated to rounded video-frame duration**  
   `tools/02_record.mjs:79-84`  
   Scenario: full project duration is 227.976688 s. `Math.round(duration * 24)` yields 5,471 frames = 227.958333 s; `-shortest` then truncates the requested 227.976688 s audio to the shorter video. The ending is ~18 ms early and the last fraction of song time is never sampled. Range exports have the same issue.  
   Minimal fix: derive one authoritative `videoDuration = n / fps`, use it for audio `-t` (and naming/reporting), or use `ceil` plus a deliberate final-frame/audio-trim policy.

3. **Low — documented `fx.fade` is never evaluated or rendered**  
   `02_previz_threejs/src/main.js:213-219`; contract: `project/previz.yaml:16`  
   Scenario: any valid blocking entry such as `fx: { fade: [0, 1] }` has no effect; only `whiteout` is applied. The current 05D `fade: [1,1]` happens to be visually neutral, masking the omission.  
   Minimal fix: compute fade opacity from `s.fx.fade` and apply a black overlay (or remove `fade` from the documented schema if unsupported).