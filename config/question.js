window.CONFIG = window.CONFIG || {};

// The question card (heart widget). Edit the texts freely.
CONFIG.question = {
  label: "For you",
  voiceSrc: "", // add your recorded voice file here, e.g. "audio/voice.mp3" or "audio/voice.m4a"
  voiceLabel: "Play my voice",
   
  text: `They say the ocean is endless, that beneath its surface lie worlds we'll never fully understand. Perhaps, that's how I feel about you.

There's so much of you I'd love to discover, so many shores I'd love to reach, and so many sunsets I'd love to watch beside you. I don't know where the tides will take us, but I'd love to begin this journey with you.

Of all the shores in this lifetime could lead me to, I hope yours is the one where I get to stay. Shall we make a home in each other's hearts? Will you let me love you, and be the love of your life, as I hope you'll be mine?`,

  yes: "HECK YESSSS",
  no: "NUH UH",
  noLines: ["Nuh uh", "Why did you click no?", "Think again…", "Click Yes", "BABY PLEASEEEE",], // text shown on the No button as it runs away ([] to keep "No")
  noDodgeLimit: 0, // 0 = No runs away forever; e.g. 12 = after 12 escapes it stays put, and clicking it makes the cat sad
  yesMessage: "Wait a moment...the cat got you flowers <3",
  noMessage: "The cat is very sad now…",
};
