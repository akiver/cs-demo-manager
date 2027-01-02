function quotePath(path: string, isWindows: boolean) {
  if (isWindows) {
    return `"${path}"`;
  }

  return `'${path.replaceAll("'", String.raw`'\''`)}'`;
}

export function buildVideoCliCommand(configFilePath: string, isWindows: boolean) {
  // oxlint-disable-next-line lingui/no-unlocalized-strings
  return `csdm video --config-file ${quotePath(configFilePath, isWindows)}`;
}
