/**
 * Two playlists for the radio. Songs are Apple's own 30-second previews,
 * looked up and streamed live from the iTunes Store: nothing is downloaded or
 * stored here. To swap a song, take the number after `i=` in its Apple Music link.
 */
export interface Song { id: number; title: string; artist: string }
export type PlaylistId = "breakup" | "changa";
export interface Playlist { id: PlaylistId; name: string; note: string; songs: Song[] }

export const playlists: Playlist[] = [
  {
    id: "breakup", name: "Had a breakup?", note: "tissues are in the washroom",
    songs: [
      { id: 1117363556, title: "Darmiyaan", artist: "Shafqat Amanat Ali, Clinton Cerejo" },
      { id: 1071074558, title: "Agar Tum Saath Ho", artist: "Alka Yagnik, Arijit Singh" },
      { id: 1070912818, title: "Kabira", artist: "Tochi Raina, Rekha Bhardwaj" },
      { id: 1123241921, title: "Kun Faya Kun", artist: "A.R. Rahman, Javed Ali, Mohit Chauhan" },
      { id: 1073359419, title: "Tum Hi Ho", artist: "Mithoon, Arijit Singh" },
      { id: 1854466376, title: "Khat", artist: "Navjot Ahuja" },
      { id: 1710464678, title: "Choo Lo", artist: "The Local Train" },
      { id: 1603393584, title: "Dooron Dooron", artist: "Paresh Pahuja" },
      { id: 1123241929, title: "Tum Ho", artist: "Mohit Chauhan" },
      { id: 1877889284, title: "Faasle", artist: "Kaavish, Quratulain Balouch" },
    ],
  },
  {
    id: "changa", name: "Sab changa c?", note: "windows down, volume up",
    songs: [
      { id: 1714131801, title: "Kinni Kinni", artist: "Diljit Dosanjh" },
      { id: 1748567106, title: "Jhol", artist: "Maanu, Annural Khalid" },
      { id: 1795667819, title: "Pal Pal", artist: "Afusic, AliSoomroMusic" },
      { id: 1700880858, title: "With You", artist: "AP Dhillon" },
      { id: 1835425944, title: "Haaray", artist: "Abdul Hannan" },
      { id: 1686671955, title: "Nadiyon Sa", artist: "Mitraz" },
      { id: 1692685146, title: "Tu Aake Dekhle", artist: "King" },
      { id: 1611369502, title: "Akhiyaan", artist: "Mitraz" },
      { id: 1581006912, title: "Lover", artist: "Diljit Dosanjh" },
      { id: 1413202726, title: "Brown Rang", artist: "Yo Yo Honey Singh" },
    ],
  },
];
