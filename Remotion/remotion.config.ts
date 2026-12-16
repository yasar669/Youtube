// Remotion ayarlari. Dizinler Kural 5 geregi PascalCase'dir; araclarin zorunlu dosya adlari
// (package.json, remotion.config.ts, tsconfig.json, node_modules) bu kuralin disindadir.
import {Config} from '@remotion/cli/config';

Config.setEntryPoint('./Kaynak/Index.ts');
Config.setPublicDir('./Public');
// Ara cikti formati (Kural 3): tek karelerde PNG, videolarda ProRes 4444 veya PNG sekansi
Config.setVideoImageFormat('png');
Config.setOverwriteOutput(true);
