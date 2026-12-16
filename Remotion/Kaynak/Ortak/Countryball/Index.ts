// Countryball animation toolkit (shared infrastructure, Rule 9). A video imports from here:
//   Script.ts   the script language (cast, stage and timed lines)
//   Motion.ts   the motion engine: comic timing, seeded variation, idle life, automatic effects
//   Ball.tsx    the actor on top of UlkeTopu: brows, tears, blush, anger, head marks
//   Bubble.tsx  speech bubbles (say, shout, think, whisper) in three looks
//   Flags.tsx   flag library -> ball surfaces
//   Stages.tsx  meadow and map stages
//   Scene.tsx   compiles a script and draws it with audio
export * from './Script';
export * from './Motion';
export * from './Flags';
export * from './Ball';
export * from './Bubble';
export * from './Stages';
export * from './Scene';
