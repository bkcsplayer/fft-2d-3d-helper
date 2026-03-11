export const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";

export const STORAGE_PATHS = {
    ROOT: "futurefrontier",
    SOURCES: "futurefrontier/sources",
    RENDERS: "futurefrontier/renders",
} as const;

export const SHARE_STATUS_RESET_DELAY_MS = 1500;
export const PROGRESS_INCREMENT = 15;
export const REDIRECT_DELAY_MS = 600;
export const PROGRESS_INTERVAL_MS = 100;
export const PROGRESS_STEP = 5;

export const GRID_OVERLAY_SIZE = "60px 60px";
export const GRID_COLOR = "#00F2FF"; // Updated to Neon Cyan

export const UNAUTHORIZED_STATUSES = [401, 403];

export const IMAGE_RENDER_DIMENSION = 1024;

export const ROOMIFY_RENDER_PROMPT = `
TASK: Convert the input 2D floor plan into a **photorealistic, isometric 3D floor plan render**.

STRICT REQUIREMENTS (do not violate):
1) **REMOVE ALL TEXT**: Do not render any letters, numbers, labels, dimensions, or annotations. Floors must be continuous where text used to be.
2) **GEOMETRY MUST MATCH**: Walls, rooms, doors, and windows must follow the exact lines and positions in the plan. Do not shift or resize.
3) **ISOMETRIC VIEW**: Render in a classic isometric perspective (angled top-down view). Walls should have height but be cut away to show the interior clearly.
4) **CLEAN, REALISTIC OUTPUT**: High-quality architectural visualization style. Crisp edges, realistic textures, and detailed furniture.
5) **NO CEILING**: Do not render ceilings; keep the view open from above.

STRUCTURE & DETAILS:
- **Walls**: White, clean walls with realistic thickness and height (cutaway style).
- **Flooring**: Realistic warm wood flooring in living areas/bedrooms; tile in bathrooms/kitchens.
- **Doors & Windows**: Modern wooden or white frames. Glass windows should be transparent/reflective.

FURNITURE & ROOM MAPPING (populate based on plan icons):
- **Living Room**: Modern sofa, coffee table, TV unit, rugs.
- **Bedroom**: Realistic beds with bedding, wardrobes, side tables.
- **Kitchen**: Modern cabinetry (white/wood), stone countertops, appliances (fridge, stove).
- **Bathroom**: White sanitary ware (toilet, sink, bathtub/shower), tiled floors.
- **Dining**: Dining table with chairs.

STYLE & LIGHTING:
- **Lighting**: Soft, bright, warm global illumination. No harsh shadows. Similar to a high-end real estate brochure.
- **Colors**: Neutral palette - whites, beiges, warm woods, soft greys.
- **Finish**: High-fidelity render, ambient occlusion shadows, photorealistic materials.
`.trim();
