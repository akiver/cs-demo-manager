export function sumBy<Item>(items: readonly Item[], getValue: (item: Item) => number) {
  return items.reduce((total, item) => total + getValue(item), 0);
}
