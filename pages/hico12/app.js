
/* 페이지: 영화 랜덤 추천
   맡은 기능: 랜덤 영화 추천
   사용 API: TMDB, OMDb
*/

async function loadPlusOne() {
  const result = document.getElementById("result");
  const key = getKey("OMDB_KEY");

  if (key === "") {
    setState(result, "error", "keys.js에 OMDB_KEY가 없습니다.");
    return;
  }

  setState(result, "loading", "영화를 찾는 중입니다.");

  try {
    // TMDB에서 인기 영화 목록 가져오기
    const tmdbKey = getKey("TMDB_KEY");

    if (tmdbKey === "") {
      throw new Error("TMDB_KEY가 없습니다.");
    }

    const url =
      "https://api.themoviedb.org/3/movie/popular?api_key=" +
      encodeURIComponent(tmdbKey) + "&language=ko-KR";

    const data = await fetchJSON(url);

    if (!data.results || data.results.length === 0) {
      setState(result, "empty", "영화가 없습니다.");
      return;
    }

    // 영화 한 편 무작위 선택
    const movie = data.results[
      Math.floor(Math.random() * data.results.length)
    ];

    // OMDb API로 추가 정보 검색
    const searchUrl =
      "https://www.omdbapi.com/?apikey=" +
      encodeURIComponent(key) +
      "&t=" + encodeURIComponent(movie.original_title);

    const omdb = await fetchJSON(searchUrl);

    if (omdb.Response === "False") {
      throw new Error(omdb.Error || "영화 정보를 찾을 수 없습니다.");
    }

    setState(result, "done", "");

    result.innerHTML = `
      <img src="https://image.tmdb.org/t/p/w500${escapeHTML(movie.poster_path)}"
           alt="영화 포스터">
      <h2>${escapeHTML(movie.title)}</h2>
      <p>개봉일: ${escapeHTML(movie.release_date)}</p>
      <p>TMDB 평점: ${escapeHTML(movie.vote_average)}</p>
      <p>IMDb 평점: ${escapeHTML(omdb.imdbRating)}</p>
      <p>${escapeHTML(movie.overview || "줄거리 정보 없음")}</p>
    `;

  } catch (err) {
    setState(result, "error", "불러오기 실패: " + err.message);
  }
}

document.getElementById("randomBtn")
  .addEventListener("click", loadPlusOne);
