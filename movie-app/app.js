const { findByTitle, filterByGenre } = require('./movieService');

function displayResult(label, result) {
  console.log(label);
  if (result.length === 0) {
    console.log('Không tìm thấy phim');
  } else {
    console.log(result);
  }
  console.log('---');
}

const foundByTitle = findByTitle('dark');
displayResult('Tìm theo từ khóa "dark":', foundByTitle);

const notFoundByTitle = findByTitle('avatar');
displayResult('Tìm theo từ khóa "avatar":', notFoundByTitle);

const filteredByGenre = filterByGenre('sci-fi');
displayResult('Lọc theo thể loại "sci-fi":', filteredByGenre);