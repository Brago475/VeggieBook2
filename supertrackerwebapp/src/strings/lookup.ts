// Website Look up text.

export const LOOKUP = {
  addFood: 'Add food',
  searchTo: (meal: string) => `Search a food to add to ${meal}`,
  tapToAdd: (meal: string) => `Tap + to add to ${meal}`,
  of: 'of',
  goalReached: 'Goal reached',
  toGo: (left: string, unit: string) => `${left} ${unit} to go`,
  flat: 'Flat',
  graph: 'Graph view',
  plateHint: 'Drag to turn, click a section',
  stageLabel: "Today's plate. Drag or use the arrow keys to turn it.",
  showFoods: (name: string) => `Show ${name} foods`,
  amount: (eaten: string, goal: string, unit: string) => (unit ? `${eaten} of ${goal} ${unit}` : `${eaten} of ${goal}`),
  recipesTitle: 'VeggieBook recipes',
  recipesCount: (from: number, to: number, total: number) => `${from}-${to} of ${total}`,
  prevRecipes: 'Previous recipes',
  nextRecipes: 'Next recipes',
  openRecipe: 'Open recipe',
  recipeMeta: (cal: string, serves: string) => (serves ? `${cal} cal, serves ${serves}` : `${cal} cal`),
}