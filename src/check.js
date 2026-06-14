
export function checkStar(str) {
  return /^(\*\*)(.*)\*$/.test(str);
}

export function replaceStar(str) {
  return str.replace(/^\*\*/, '').replace(/\*$/, '');
}
