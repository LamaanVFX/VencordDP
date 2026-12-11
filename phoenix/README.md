# VencordDP — Phoenix development

This branch retains upstream Vencord's Electron implementation. The separate Phoenix target uses the open-source Sunbird runtime, pinned to commit 71b4dc52398213834d0b6846f29a9125d7bd046d (EUPL-1.2). Vencord and Sunbird keep their respective licenses; no Vencord code is linked into the native runtime at this stage.

## First milestone

Build the Windows runtime and an offline rail/workspace diagnostic tool. The diagnostic identifies the native rail entry renderer, virtual-list renderer, width getter, and callers needed for a true horizontal rail. It never modifies Discord.exe. The workflow uploads development binaries only, not an installable Vencord port.

Target: Discord Phoenix 2.0.101321, Windows x64. Desired UI: one horizontal row at the top, 50px icons and 3px gap by default, adjustable, native icons/folders/badges/drag and drop preserved. No remote token access, no shortcuts substituted for the actual rail.

## Status

- Native runtime build: CI pending.
- Native horizontal rail: not implemented.
- Vencord API compatibility: not implemented.
- SilentTyping: available in upstream Sunbird.
- MutualGroupDMs: not implemented in this target.

The workflow checks out upstream at the fixed commit, copies the diagnostic module into the upstream source, builds on Windows, and archives the pinned source license and build metadata with the output. Do not replace an existing Sunbird loader with these development binaries. The offline diagnostic can be run as `sigscan.exe "path/to/Discord.exe" rail-plan` and only prints information about the executable's native code.
