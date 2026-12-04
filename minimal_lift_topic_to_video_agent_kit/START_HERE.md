# Minimal Lift — Topic-to-Video Agent Kit

This package turns a short topic and explanation into a guided, AI-assisted video production workflow.

## What you do

1. Upload/extract this kit into the root of a coding-agent workspace that has access to files and a terminal (for example, Claude Code or Codex).
2. Open `AGENT_INSTRUCTIONS.md`.
3. Give the agent only:
   - **Topic:** your video idea
   - **Explanation:** one or two sentences describing what you want to communicate
4. The agent must interview you conversationally about the production settings before creating anything.
5. After your answers, it creates a story, storyboard, assets and code-driven video.
6. It shows you a draft for review. It must not render the final export until you approve it.

## Important capability note

This is an instruction and project-specification kit for a coding agent with filesystem and terminal access. Uploading the ZIP to an ordinary chat-only model does not itself give that model the ability to install packages, run a renderer or create a finished MP4. Use it in a coding-agent environment that can work with a local project.

## Default creative direction

Hybrid storytelling: cinematic illustrated scenes mixed with premium minimalist motion graphics, typography, data visualisations and authentic Minimal Lift app footage.

## Default technical direction

- TypeScript
- HyperFrames as the first renderer candidate
- Remotion as a benchmark / fallback candidate
- SVG, CSS and browser animation for graphics
- FFmpeg / FFprobe for media processing and validation
- Local project and asset storage
- Human approval before final render

The agent must inspect the current environment and official documentation before installing or choosing dependencies. It must not assume a package API or silently select a licence-incompatible tool.
