const imagePath = (filename: string) =>
  `${import.meta.env.BASE_URL}src/assets/images/${filename}`;

export const GAME_ASSETS = {
  heroBanner: imagePath('hero_adventure_banner_1797857439876.jpg'),
  robotByte: imagePath('robot_guide_byte_1797857441740.jpg'),
  worldTechIsland: imagePath('world_tech_island_1797857442750.jpg'),
  worldSafetyIsland: imagePath('world_safety_island_1797857443129.jpg'),
  championshipTrophy: imagePath('championship_trophy_1797857444275.jpg'),
} as const;
