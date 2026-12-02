**`README.md`**

  ```markdown
  # 페이지 이름
  - 한 줄 소개 : 영화를 고르기 힘든 사람들을 위해 랜덤으로 골라주는 페이지
  - 만든 사람 : hico12

## 쓰는 API

| API 이름 | 제공기관 | 대표 요청 주소 | 키 이름 | 발급처와 승인 시간 |
|---|---|---|---|---|
| TMDB | The Movie Database | https://api.themoviedb.org/3/movie/popular?api_key=KEY | TMDB_KEY | TMDB 발급 페이지 |
| OMDb | OMDb API | https://www.omdbapi.com/?apikey=KEY | OMDB_KEY | OMDb 발급 페이지 |

## 가져가는 법
1. PR을 확인하고 Merge합니다.
2. config.js의 PAGES에 추가합니다.
3. keys.js는 별도 수정할 필요가 없습니다.

## 출처
- TMDB API
- OMDb API
- TMDB 영화 포스터