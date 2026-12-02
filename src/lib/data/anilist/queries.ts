// Light fields for cards and lists
const LIST_FIELDS = `
  id
  type
  format
  status
  title { romaji english native }
  coverImage { large color }
  episodes
  chapters
  averageScore
  genres
  countryOfOrigin
  isAdult
  seasonYear
  startDate { year }
`;

// Full fields for a single title's detail page
const DETAIL_FIELDS = `
  id
  type
  format
  status
  title { romaji english native }
  coverImage { large extraLarge color }
  bannerImage
  description(asHtml: false)
  episodes
  chapters
  volumes
  averageScore
  genres
  countryOfOrigin
  isAdult
  seasonYear
  startDate { year }
`;

export const SEARCH_MEDIA = `
  query (
    $search: String, $type: MediaType, $page: Int, $perPage: Int, $sort: [MediaSort],
    $isAdult: Boolean, $country: CountryCode, $status: MediaStatus, $statusNot: MediaStatus,
    $formatNot: MediaFormat, $startAfter: FuzzyDateInt, $season: MediaSeason, $seasonYear: Int,
    $genre: String, $genreNotIn: [String], $startLike: String
  ) {
    Page(page: $page, perPage: $perPage) {
      pageInfo { total currentPage hasNextPage }
      media(
        search: $search, type: $type, sort: $sort, isAdult: $isAdult, countryOfOrigin: $country,
        status: $status, status_not: $statusNot, format_not: $formatNot,
        startDate_greater: $startAfter, season: $season, seasonYear: $seasonYear,
        genre: $genre, genre_not_in: $genreNotIn, startDate_like: $startLike
      ) {
        ${LIST_FIELDS}
      }
    }
  }
`;

// Trending titles with wide banner art + synopsis, for the hero carousel on the browse pages
export const SPOTLIGHT_MEDIA = `
  query (
    $type: MediaType, $perPage: Int, $isAdult: Boolean, $country: CountryCode,
    $genreNotIn: [String], $formatNot: MediaFormat
  ) {
    Page(page: 1, perPage: $perPage) {
      media(
        type: $type, sort: [TRENDING_DESC], status: RELEASING, isAdult: $isAdult,
        countryOfOrigin: $country, genre_not_in: $genreNotIn, format_not: $formatNot
      ) {
        ${LIST_FIELDS}
        bannerImage
        description(asHtml: false)
      }
    }
  }
`;

export const MEDIA_BY_ID = `
  query ($id: Int, $type: MediaType) {
    Media(id: $id, type: $type) {
      ${DETAIL_FIELDS}
    }
  }
`;

export const LATEST_EPISODES = `
  query ($page: Int, $perPage: Int, $from: Int, $to: Int) {
    Page(page: $page, perPage: $perPage) {
      airingSchedules(notYetAired: false, airingAt_greater: $from, airingAt_lesser: $to, sort: TIME_DESC) {
        episode
        airingAt
        media {
          ${LIST_FIELDS}
        }
      }
    }
  }
`;

export const AIRING_WINDOW = `
  query ($page: Int, $perPage: Int, $from: Int, $to: Int) {
    Page(page: $page, perPage: $perPage) {
      airingSchedules(airingAt_greater: $from, airingAt_lesser: $to, sort: TIME) {
        episode
        airingAt
        media {
          ${LIST_FIELDS}
        }
      }
    }
  }
`;