# DealDock first-half demo

The revised `outputs/dealdock-half-v2.mp4` is a 15-second 1080×1920 visual and sound-effects demo. It adds an animated draft-reply scene. It is not the full launch film and contains no voiceover or music. Product interface and messages are illustrative. The source is `../../src/DealDockDemo.tsx` and the scene plan is `storyboard.json`. Check final audio and representative stills alongside the output. Dialogue and full-film production remain pending.

To create the requested ElevenLabs sample securely, set `ELEVENLABS_API_KEY` in the ignored `studio/.env` file or process environment and run `node --env-file-if-exists=.env jobs/dealdock-launch-demo/voice-sample.mjs`. It makes one paid text-to-speech request and chooses an available account voice. Do not put credentials in source or chat.

Sound effects: Whoosh by qubodup (https://freesound.org/people/qubodup/sounds/60013/) and POP SFX Neutral by ethernel0 (https://freesound.org/people/ethernel0/sounds/776016/), both CC0; source pages verified 2026-10-30. No music used; beat-grid analysis is not applicable. Sound-pass approach credited to Voxyz (@Voxyz_ai): https://x.com/Voxyz_ai/status/2109358372873183564.
