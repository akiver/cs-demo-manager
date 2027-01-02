export function stripJsonComments(json: string) {
  // Strings are matched first and kept as is, because they may contain comment markers such as the # of a color.
  const stringOrComment = /("(?:\\.|[^"\\])*")|#.*|\/\/.*|\/\*[\s\S]*?\*\//g;

  return json.replace(stringOrComment, (_match, string?: string) => string ?? '');
}
