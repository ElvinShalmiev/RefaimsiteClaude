// Everything that changes on the site: people, releases, videos, photographs, press and shows.
// A pair in place of a text is [English, Hebrew]. Only confirmed, public details belong here.
const band = {
  email: "refaim.music@gmail.com",
  bandcamp: "https://refaim.bandcamp.com/",
  spotify: "https://open.spotify.com/artist/6e7l3GftyEvEyTCDAnUQTh",

  // [name, role]
  players: [
    [["Yuval Manor", "יובל מנור"], ["Guitar & vocals", "גיטרה ושירה"]],
    [["Roni G", "רוני ג׳י"], ["Drums & vocals", "תופים ושירה"]],
    [["Elvin Shelly", "אלווין שלי"], ["Bass", "בס"]],
    [["Tomer Ben", "תומר בן"], ["Guitar", "גיטרה"]],
  ],

  // Newest first. The order of the tracks is the order of the signs on the wheel.
  // Each track is [title, Bandcamp track number, length in seconds]. `album` is the Bandcamp album number.
  // `url` is the page that sells the album; `formats` says what is on sale there.
  releases: [
    {
      id: "olam-ha-tal",
      cover: "olam-ha-tal-400.webp",
      title: "Olam Ha Tal",
      label: ["EP · 2026", "מיני־אלבום · 2026"],
      note: [
        "Released in October 2026, this four-track EP takes its name from a haiku by Japanese poet Kobayashi Issa about the fleeting nature of life.",
        "״עולם הטל״, מיני־אלבום בן ארבעה קטעים, יצא באוקטובר 2026. שמו לקוח משיר הייקו על ארעיות הקיום מאת המשורר היפני קוביאשי איסה.",
      ],
      tracks: [
        ["Olam Ha Tal", "1601430060", 159],
        ["Klemantina", "3693939302", 514],
        ["Tsiur O Chalom", "599843694", 308],
        ["Tan Katan", "2355374461", 232],
      ],
      album: "1426302537",
      url: "https://refaim.bandcamp.com/album/olam-ha-tal",
      formats: ["Digital", "דיגיטלי"],
      apple: "https://music.apple.com/us/album/olam-ha-tal-ep/6824051506",
    },
    {
      id: "heut",
      cover: "heut.webp",
      title: "Heut",
      label: ["LP · 2025", "אלבום · 2025"],
      note: [
        "Heut takes its title from the Hebrew word for being. The Greek label Sound Effect Records released Refaim’s debut album in 2025.",
        "״היות״, אלבום הבכורה של רפאים, יצא ב־2025 בלייבל היווני Sound Effect Records.",
      ],
      tracks: [
        ["Kadma", "1300978951", 134],
        ["Heut", "1749165604", 338],
        ["Tehom Haneshia", "1522796358", 345],
        ["Iboga", "2344066583", 272],
        ["Tchusha", "1067068422", 335],
        ["Shir Le Tayo", "1398507901", 318],
        ["Sivuv", "1314475461", 219],
        ["Uttarakuru", "2631517740", 337],
        ["Or Va Zel", "3380173300", 350],
      ],
      album: "3935706200",
      url: "https://refaim.bandcamp.com/album/heut-3",
      formats: ["Vinyl · Digital", "ויניל · דיגיטלי"],
      apple: "https://music.apple.com/us/album/heut/6813790930",
    },
  ],

  // The first video is the featured session. It is also the last sign on the wheel.
  videos: [
    {
      title: ["Tchusha (Live at Rehem)", "תחושה (לייב ברחם)"],
      label: ["Live session", "ביצוע חי"],
      youtube: "y5NXs6S0v8s",
      poster: "film-tchusha.webp",
    },
    {
      title: "Sivuv",
      label: ["Official video", "קליפ רשמי"],
      youtube: "9WK80OMeil8",
      poster: "film-sivuv.webp",
    },
    {
      title: "Iboga",
      label: ["Official video", "קליפ רשמי"],
      youtube: "gYy49ivNc_c",
      poster: "film-iboga.webp",
    },
  ],

  // Numbers of the photographs in the viewer. The page shows the first seven.
  photos: ["33", "64", "03", "11", "05", "58", "08", "02", "24", "30", "13", "38"],

  // [title, source, date, URL, optional replay URL]
  press: {
    articles: [
      [["Olam Ha Tal EP stream", "האזנה למיני־אלבום עולם הטל"], "Prog Rock Journal", "29 Nov 2026", "https://progrockjournal.com/news-refaim-unveil-official-full-stream-for-new-four-track-ep-olam-ha-tal/"],
      ["Slice of Gathering & Iboga", "Izraelinfo", "12 Jun 2026", "https://izraelinfo.com/2026/06/12/heti-klipzur-izraeli-koncertajanlo-meridiano-asaf-avidan-ipo/"],
      [["Live in Munich", "הופעה במינכן"], "Kulturforum", "14 Nov 2025", "https://gerhardemmerkunst.wordpress.com/2025/11/14/refaim-schmierestehen-stattpark-olga-munchen-2025-11-13/"],
      [["Sivuv premiere & debut album Heut", "בכורה לקליפ סיבוב ואלבום הבכורה Heut"], "It’s Psychedelic Baby Magazine", "Apr 2025", "https://www.psychedelicbabymag.com/2025/04/sivuv-by-refaim-new-album-heut.html"],
    ],
    radio: [
      ["Such a Weird Memory", "KZradio", "21 Nov 2026", "https://www.kzradio.net/shows/asaf-kaplan-show/70466"],
      ["Mental Skull", "KZradio", "26 Oct 2026", "https://www.kzradio.net/shows/migdalor/70159"],
      ["Blue Velvet · באולפן עם רפאים", "KZradio", "3 Mar 2026", "https://www.kzradio.net/shows/blue-velvet/67988"],
      [["Shaking Dust from Indienegev", "מנערים אבק מאינדינגב"], "KZradio", "17 Nov 2025", "https://www.kzradio.net/shows/or-bazaviot/66802", "https://kzradio.podbean.com/e/uri-zer-aviv-shaking-dust-from-indienegev-17-11-25/"],
    ],
  },

  // Past dates disappear from the page by themselves. Tickets are optional.
  shows: [
    // { date: "YYYY-MM-DD", city: "City", venue: "Venue", tickets: "https://…" },
  ],
};
