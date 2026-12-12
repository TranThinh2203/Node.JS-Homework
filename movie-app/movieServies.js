const movies = require('./movies');

function findByTitle(keyword) {
  if (typeof keyword !== 'string' || keyword.trim() === '') {
    return [];
  }
  const normalizedKeyword = keyword.trim().toLowerCase();
  return movies.filter((movie) =>
    movie.title.toLowerCase().includes(normalizedKeyword)
  );
}

function filterByGenre(genre) {
  if (typeof genre !== 'string' || genre.trim() === '') {
    return [];
  }
  const normalizedGenre = genre.trim().toLowerCase();
  return movies.filter(
    (movie) => movie.genre.toLowerCase() === normalizedGenre
  );
}

module.exports = {
  findByTitle,
  filterByGenre
};