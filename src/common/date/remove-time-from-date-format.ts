// The tokens are the ones of the "format" function of date-fns, which ignores the text between single quotes.
const partRegex = /'(?:''|[^'])*'|[A-Za-z]+|[^A-Za-z']+/g;
const tokenRegex = /([A-Za-z])\1*o?/g;
const timeTokenRegex = /[abBhHKkmsSXxOztTp]/;

// Turns a format such as "dd/MM/yyyy HH:mm" into "dd/MM/yyyy", so that a period can be displayed with the date format of
// the user's settings.
export function removeTimeFromDateFormat(dateFormat: string) {
  let format = '';
  let separator = '';

  for (const part of dateFormat.match(partRegex) ?? []) {
    if (!/^[A-Za-z]/.test(part)) {
      separator += part;
      continue;
    }

    for (const token of part.match(tokenRegex) ?? []) {
      if (timeTokenRegex.test(token[0])) {
        // Keeps a unit written after the date, such as 日 in "yyyy年MM月dd日 HH:mm".
        format += /^\p{L}*/u.exec(separator)?.[0] ?? '';
      } else {
        format += format === '' ? token : separator + token;
      }
      separator = '';
    }
  }

  return format === '' ? '' : format + separator;
}
