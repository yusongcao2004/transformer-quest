/** The sentence used throughout the course. */
export const SENTENCE = ['The', 'robot', 'opens', 'the', 'door'];

export const tokenAssembly = {
  text: 'The robot opens the door.',
  correct: ['The', 'robot', 'opens', 'the', 'door', '.'],
  // Fixed order so the lesson looks the same on every visit.
  pool: ['the', 'door.', 'robot', 'The', '.', 'opens', 'robot opens', 'door', 'open']
};
