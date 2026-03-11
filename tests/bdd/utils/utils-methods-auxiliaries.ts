
export function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}


// Uso:

// const randomUser = getRandomItem(this.usersResponse);
// this.id = String(randomUser.id);