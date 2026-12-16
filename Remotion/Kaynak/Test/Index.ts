// Media-free entry point for the platform checks (Tests/PipelineTests.mjs, .github/workflows/Platforms.yml).
// The video compositions in Kok.tsx import media that is not in the repo, so CI renders this entry instead.
import {registerRoot} from 'remotion';
import {PlatformTestRoot} from './PlatformTest';

registerRoot(PlatformTestRoot);
