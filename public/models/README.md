# Avatar Models Directory

Place Ready Player Me (RPM) `.glb` avatar files here.

## Naming Convention

| File | Role |
|------|------|
| `agent-ceo.glb` | CEO / Executive |
| `agent-marketing.glb` | Marketing |
| `agent-sales.glb` | Sales |
| `agent-content.glb` | Content Creator |
| `agent-research.glb` | Research |
| `agent-strategy.glb` | Strategy |
| `agent-reception.glb` | Receptionist |
| `agent-it.glb` | IT / Server |
| `agent-default.glb` | Default fallback |

## How to Get RPM Avatars

1. Go to https://readyplayer.me
2. Create a free account
3. Build an avatar using the editor
4. Download as `.glb` and place here

Alternatively, use the direct URL format:
`https://models.readyplayer.me/YOUR_ID.glb`

Set the URL in `src/features/retro-office/config/agentsAvatarConfig.ts`.

## Animation Files

Place Mixamo-converted animation .glb files in the `anims/` subfolder:
- `anims/idle.glb`
- `anims/walk.glb`  
- `anims/typing.glb`
- `anims/talking.glb`

Download animations from https://mixamo.com as .fbx then convert to .glb
using tools like `fbx2gltf` or Blender.
