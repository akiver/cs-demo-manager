// Marks a string as Tailwind classes so the linter and the editor autocomplete detect them outside a className.
export function tw(strings: TemplateStringsArray) {
  return strings[0];
}
