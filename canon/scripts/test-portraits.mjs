import assert from "node:assert/strict";
import {
  displayPersonName,
  fallbackSongAnecdote,
  imageKey,
  anecdoteFits,
  isPlaceholderCredit,
  isSongAnecdote,
  pickAnecdote,
  searchName,
  songAnecdoteOrFallback,
  splitCredits,
  titleFitsName,
  uniqueImages,
  enlargeImageUrl,
} from "../src/portraits.js";

assert.deepEqual(splitCredits("The Weeknd"), ["The Weeknd"]);
assert.deepEqual(splitCredits("DJ Snake ft. Justin Bieber"), ["DJ Snake", "Justin Bieber"]);
assert.deepEqual(splitCredits("Jay-Z and Kanye West"), ["Jay-Z", "Kanye West"]);
assert.deepEqual(splitCredits("Tones and I"), ["Tones and I"]);
assert.deepEqual(splitCredits("Swedish singer and songwriter Zara Larsson"), [
  "Swedish singer and songwriter Zara Larsson",
]);
assert.deepEqual(splitCredits("Calvin Harris, Justin Timberlake, Halsey and Pharrell"), [
  "Calvin Harris",
  "Justin Timberlake",
  "Halsey",
  "Pharrell",
]);
assert.deepEqual(splitCredits("—"), []);
assert.deepEqual(splitCredits("Not listed"), []);
assert.equal(isPlaceholderCredit("Various / ceremonial performers"), true);
assert.equal(searchName("Swedish singer and songwriter Zara Larsson"), "Zara Larsson");
assert.equal(displayPersonName("Swedish pop duo Roxette"), "Roxette");

const note = pickAnecdote(
  "First sentence is short. Second sentence adds the story of the recording session. Third sentence is extra color that can wait."
);
assert.match(note, /First sentence/);
assert.match(note, /Second sentence/);

const fallback = fallbackSongAnecdote({
  name: "Blinding Lights",
  singer: "The Weeknd",
  band: "—",
  year: 2019,
  releaseCountry: "Canada",
  genre: "synth-pop",
});
assert.match(fallback, /Blinding Lights/);
assert.match(fallback, /The Weeknd/);
assert.equal(
  isSongAnecdote(
    { name: "Blinding Lights", singer: "The Weeknd" },
    "Blinding Lights is a song by Canadian singer the Weeknd. It was released through XO and Republic Records."
  ),
  true
);
assert.equal(
  isSongAnecdote(
    { name: "Yellow", singer: "Coldplay", band: "—" },
    "Yellow is a color between green and orange on the spectrum of light. It is evoked by light with a dominant wavelength of roughly 575–585 nm."
  ),
  false
);
assert.equal(
  isSongAnecdote(
    { name: "Yellow", singer: "Coldplay", band: "—" },
    '"Yellow" is a song by the British rock band Coldplay. The band wrote the song and co-produced it with British record producer Ken Nelson for their debut album, Parachutes.'
  ),
  true
);
assert.equal(
  isSongAnecdote(
    { name: "Slow Dancing (song)", singer: "V" },
    '"Slow Dancing" is a song recorded by South Korean singer V of BTS for his debut EP Layover. It was released by Big Hit Music on September 8, 2023.'
  ),
  true
);
assert.match(
  songAnecdoteOrFallback(
    { name: "Yellow", singer: "Coldplay" },
    "Yellow is a color between green and orange on the spectrum of light."
  ),
  /recording by Coldplay|Coldplay/
);
assert.equal(
  isSongAnecdote({ name: "Yellow", singer: "Coldplay" }, fallbackSongAnecdote({ name: "Yellow", singer: "Coldplay" })),
  true
);
assert.equal(isSongAnecdote({ name: "Blinding Lights", singer: "The Weeknd" }, fallback), true);

const images = uniqueImages(
  [
    { src: "https://example.com/a.jpg", alt: "A" },
    { src: "https://example.com/a.jpg", alt: "dup" },
    { src: "https://example.com/b.jpg", alt: "B" },
    { src: "https://example.com/c.jpg", alt: "C" },
  ],
  3
);
assert.equal(images.length, 3);
assert.equal(titleFitsName("DJ Snake", "Sade (singer)"), false);
assert.equal(titleFitsName("DJ Snake", "Snakefinger"), false);
assert.equal(titleFitsName("DJ Snake", "DJ Snake"), true);
assert.equal(titleFitsName("Pop Smoke", "Spike (musician)"), false);
assert.equal(titleFitsName("Pop Smoke", "Smokey Robinson"), false);
assert.equal(titleFitsName("Pop Smoke", "Pop Smoke"), true);
assert.equal(titleFitsName("2NE1", "2001 Singer Sri Lankan Airlines Rugby 7s"), false);
assert.equal(titleFitsName("Billy Joel", "Billy Joel"), true);
assert.equal(titleFitsName("Beyonce", "Beyoncé"), true);
assert.equal(titleFitsName("Dean", "James Dean"), false);
assert.equal(titleFitsName("Dean", "Dean Corll"), false);
assert.equal(titleFitsName("Dean", "Dean (singer)"), true);
assert.deepEqual(splitCredits("Booker T. & the M.G.'s"), ["Booker T. & the M.G.'s"]);
assert.equal(searchName("Galantis Dilshadilu07celebrity's"), "Galantis");
assert.equal(searchName("DJ Snake"), "DJ Snake");
assert.equal(searchName("Pop Smoke"), "Pop Smoke");
assert.equal(searchName("Swedish pop duo Roxette"), "Roxette");
assert.equal(anecdoteFits("The Weeknd", "Abel Tesfaye, known professionally as the Weeknd"), true);
assert.equal(
  imageKey("https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/The_Weeknd_Portrait.jpg/330px-The_Weeknd_Portrait.jpg"),
  "the_weeknd_portrait"
);
assert.equal(
  imageKey("https://commons.wikimedia.org/wiki/Special:FilePath/The_Weeknd_Portrait.jpg?width=800"),
  imageKey("https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/The_Weeknd_Portrait.jpg/1280px-The_Weeknd_Portrait.jpg")
);
assert.equal(
  imageKey("https://commons.wikimedia.org/wiki/Special:FilePath/Dido_listening_(cropped).jpg?width=800"),
  imageKey("https://commons.wikimedia.org/wiki/Special:FilePath/Dido_listening.jpg?width=800")
);
assert.equal(
  imageKey("https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/Dido_2019_%28cropped_2%29.jpg/330px-Dido_2019_%28cropped_2%29.jpg"),
  imageKey("https://commons.wikimedia.org/wiki/Special:FilePath/Dido_2019_(cropped).jpg?width=800")
);
assert.notEqual(
  imageKey("https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/aa/bb/cc/source/600x600bb.jpg"),
  imageKey("https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/dd/ee/ff/source/600x600bb.jpg")
);

const sized = uniqueImages(
  [
    { src: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/The_Weeknd_Portrait.jpg/330px-The_Weeknd_Portrait.jpg", alt: "small" },
    { src: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/The_Weeknd_Portrait.jpg/1280px-The_Weeknd_Portrait.jpg", alt: "large" },
    { src: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Other.jpg/1280px-Other.jpg", alt: "other" },
  ],
  9
);
assert.equal(sized.length, 2);
assert.match(sized[0].src, /1280px-/);
assert.equal(sized[0].alt, "large");
assert.match(
  enlargeImageUrl("https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/X.jpg/330px-X.jpg"),
  /1920px-X\.jpg/
);

const croppedPair = uniqueImages(
  [
    { src: "https://commons.wikimedia.org/wiki/Special:FilePath/Dido_mic_(cropped).jpg?width=800", alt: "crop" },
    { src: "https://commons.wikimedia.org/wiki/Special:FilePath/Dido_mic.jpg?width=800", alt: "full" },
    { src: "https://commons.wikimedia.org/wiki/Special:FilePath/Dido_and_Rollo_Armstrong_in_studio.jpg?width=800", alt: "studio" },
  ],
  9
);
assert.equal(croppedPair.length, 2);

console.log("portrait helper tests ok");
