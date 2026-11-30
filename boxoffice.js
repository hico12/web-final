/* 페이지: 박스오피스(boxoffice.html)   만든 사람: hico12
   맡은 기능: 필수 6 KOBIS 박스오피스 + TMDB 영화 포스터 매칭
   수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: README.md의 생성형 AI 사용 내역에 기록 */

// boxoffice.js : KOBIS 어제 박스오피스 불러오기(board.js의 기본형과 같은 짜임)
async function loadBoxOffice() {
  const list = document.getElementById("boxoffice");
  setState(list, "loading", "어제 박스오피스를 불러오는 중입니다.");
  try {
    const data = await fetchJSON(kobisUrl("boxoffice/searchDailyBoxOfficeList", { targetDt: yesterday() }));
    setState(list, "done", "");
    renderBoxOffice(data.boxOfficeResult.dailyBoxOfficeList);   // KOBIS 응답 경로
  } catch (err) {
    setState(list, "error", "박스오피스를 불러오지 못했습니다(" + err.message + ")");
  }
}
loadBoxOffice();

// renderBoxOffice : KOBIS 박스오피스 배열 ⇒ 순위 목록을 그림(반환값 없음)
// KOBIS는 숫자도 글자로 줍니다("152340"). 계산하거나 쉼표를 넣을 때는 Number()로 바꿉니다.
function renderBoxOffice(movies) {
  const list = document.getElementById("boxoffice");
  let html = "";
  for (const m of movies) {
    html += `
      <li class="bo-item">
        <span class="bo-rank">${escapeHTML(m.rank)}</span>
        <div class="bo-poster"><div class="poster-fallback">${escapeHTML(m.movieNm[0])}</div></div>
        <div class="bo-info">
          <h2>${escapeHTML(m.movieNm)}</h2>
          <p>개봉 ${escapeHTML(m.openDt.trim() || "정보 없음")}</p>
          <p>누적 관객 ${formatNumber(m.audiAcc)}명(어제 ${formatNumber(m.audiCnt)}명)</p>
          <p class="bo-change">순위 변동 ${changeText(m)}</p>
        </div>
      </li>`;
  }
  list.innerHTML = html;
  if (movies.length === 0) {
    setState(list, "empty", "어제 박스오피스 자료가 없습니다.");
    return;
  }
  // 필수 6: TMDB 영화 포스터 매칭 호출
  matchPosters(movies);
}

// matchPosters : 박스오피스 영화 목록을 순회하며 TMDB 포스터를 찾아 채움
async function matchPosters(movies) {
  const posterBoxes = document.querySelectorAll("#boxoffice .bo-poster");
  for (let i = 0; i < movies.length; i++) {
    const m = movies[i];
    const box = posterBoxes[i];
    if (!box) {
      continue;
    }
    try {
      // 1. 찾기: 영화명으로 TMDB 검색
      const data = await fetchJSON(tmdbUrl("search/movie", { query: m.movieNm }));
      const results = data.results || [];
      const kobisYear = m.openDt ? m.openDt.trim().slice(0, 4) : "";

      // 2. 고르기 & 3. 확인: 개봉 연도가 같은 첫 번째 결과의 poster_path 찾기
      let matchedPath = null;
      for (const item of results) {
        if (!item.poster_path) {
          continue;
        }
        const tmdbYear = item.release_date ? item.release_date.slice(0, 4) : "";
        if (!kobisYear || !tmdbYear || kobisYear === tmdbYear) {
          matchedPath = item.poster_path;
          break;
        }
      }

      // 4. 넣기: 찾았으면 포스터 이미지로 교체, 못 찾으면 기존 대체 표지 유지
      if (matchedPath) {
        box.innerHTML = `<img class="poster" src="${posterUrl(matchedPath, "w342")}" alt="${escapeHTML(m.movieNm)} 포스터">`;
      }
    } catch (err) {
      // 오류 발생 시 대체 표지를 그대로 둠
    }
  }
}

// formatNumber : 숫자(글자도 됨) ⇒ 천 단위 쉼표 글자(#2, #3과 같음)
function formatNumber(n) {
  return Number(n).toLocaleString("ko-KR");
}

// changeText : 박스오피스 영화 한 편 ⇒ 순위 변동 글자(새로 들어옴 NEW, 올라감 ▲, 내려감 ▼, 그대로 -)
function changeText(m) {
  if (m.rankOldAndNew === "NEW") {
    return "NEW";
  }
  const n = Number(m.rankInten);     // 어제보다 몇 계단 올랐나("2" 올라감, "-1" 내려감, "0" 그대로)
  if (n > 0) {
    return "▲ " + n;
  }
  if (n < 0) {
    return "▼ " + (-n);
  }
  return "-";
}
