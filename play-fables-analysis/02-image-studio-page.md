# Image Studio Page Analysis (/image-studio)

**URL**: https://play.fables.gg/image-studio
**Date**: 2026-02-23

---

## Page Structure

### Header

- **Title**: "Image Studio" (h1)
- **Credit Display**: "Credit 5" button showing available credits

### Top Navigation Tabs

1. **Create** (selected) - Text to image generation
2. **Edit** - Image editing capabilities
3. **Combine** - Image combination/merging
4. **Remove BG** - Background removal

---

## Create Tab Content

### Form Fields

#### Prompt Input

- **Type**: Textarea
- **Label**: "Prompt"
- **Placeholder**: "Describe the image you want to create..."

#### Model Selector

- **Type**: Combobox/Dropdown
- **Label**: "Model"
- **Options**:
  - **Sana** (with "Free" badge)
  - **Nano Banana** (seen in generations)
- **Default**: Sana

#### Size Options

- **Type**: Button group
- **Options**:
  1. **Square** (1:1)
  2. **Landscape 4:3** (4:3)
  3. **Portrait 3:4** (3:4)
  4. **Wide 16:9** (16:9)
  5. **Tall 9:16** (9:16)

### Action Buttons

- **Generate Image (Free)** - Primary action
- **Reset** - Clear form

---

## Recent Generations Section

### Section Header

- **Title**: "Recent Generations" (h2)

### Generation Cards

Each card contains:

#### Image Preview

- Thumbnail of generated image
- Clickable to view full size

#### Image Actions

- Download button
- Delete button (likely)

#### Metadata

- **Type Label**: One of:
  - `text to image` - New generation
  - `image to image` - Edit based on existing image
  - `combine` - Combined from multiple images
- **Timestamp**: Relative time (e.g., "9 days ago")
- **Prompt**: Full prompt text (expandable button)
- **Model Used**: Model name (Sana, Nano Banana)

### Sample Prompts Observed

1. "RE test: combine into one coherent fantasy scene, no text"
2. "RE test: slight style change, keep composition, no text"
3. "RE test: square fantasy character portrait, cinematic lighting, no text"
4. "digital illustration, fantasy art style. A character portrait, full body shot. Appearance: long silver hair, green tunic. cinematic lighting, 8K resolution, highly detailed."

---

## Key Observations

1. **Credit System**: Shows remaining credits (5 available)
2. **Free Tier**: Sana model is marked as "Free"
3. **Multiple Modes**: Create, Edit, Combine, Remove BG tabs
4. **Size Flexibility**: 5 aspect ratio options
5. **Generation History**: Recent generations are persisted and browsable
6. **Type Classification**: Each generation is tagged with its type

---

## Components Needed

1. `ImageStudioHeader` - Title + credit display
2. `ImageStudioTabs` - Tab navigation (Create/Edit/Combine/Remove BG)
3. `PromptInput` - Large textarea for image prompts
4. `ModelSelector` - Dropdown with model options + free badges
5. `AspectRatioSelector` - Button group for size selection
6. `GenerateButton` - Primary action with cost indicator
7. `GenerationCard` - Image card with metadata
8. `GenerationGrid` - Grid layout for recent generations
9. `ImagePreview` - Full-size image modal
10. `PromptExpander` - Collapsible prompt text

---

## API Endpoints (Inferred)

- `POST /api/image/generate` - Create new image
- `POST /api/image/edit` - Edit existing image
- `POST /api/image/combine` - Combine images
- `POST /api/image/remove-bg` - Remove background
- `GET /api/image/recent` - Get recent generations
- `DELETE /api/image/{id}` - Delete generation
