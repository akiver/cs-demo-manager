import path from 'node:path';
import { getAppFolderPath } from 'csdm/node/filesystem/get-app-folder-path';

export function getCfgFolderLocation() {
  return path.join(getAppFolderPath(), 'cfg');
}

export function defineCfgFolderLocation(cfgFolderPath?: string) {
  // This env variable tells CS to save user's config (keybindings, video...) in the specified folder.
  // It allows us to not override user's config when starting CS from the application.
  // Env variables are case-sensitive on Linux and each game reads a different name:
  // - CS:GO reads the hardcoded name "USRLOCALCSGO"
  // - CS2 reads "USRLOCAL" + the game folder name it was started with, which is lowercase ("csgo")
  const folderPath = cfgFolderPath ?? getCfgFolderLocation();
  process.env.USRLOCALCSGO = folderPath;
  process.env.USRLOCALcsgo = folderPath;
}
