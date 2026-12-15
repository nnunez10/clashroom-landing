const NOTES = [
  {
    "id": "bad-guy",
    "question": "Where’d Billie get that tick in “bad guy”?",
    "publisher": "The Guardian",
    "url": "https://www.theguardian.com/music/2020/jan/28/billie-eilishs-grammy-award-winning-bad-guy-samples-australian-pedestrian-crossing",
    "answer": "Listen to the ticking in the chorus of Billie Eilish’s “bad guy.” She recorded it on her phone at a crosswalk in Sydney."
  },
  {
    "id": "blue-scuti",
    "question": "What happened when Blue Scuti beat Tetris?",
    "publisher": "The Tetris Company",
    "url": "https://play.tetris.com/news/blue-scuti-tetris-crasher-the-documentary",
    "answer": "Blue Scuti reached level 157 on NES Tetris. The game crashed. That was the finish line."
  },
  {
    "id": "saturn",
    "question": "Would Saturn sink in a giant bathtub?",
    "publisher": "NASA",
    "url": "https://science.nasa.gov/saturn/facts/",
    "answer": "Saturn’s average density is lower than water’s. That’s why NASA jokes it could float in a giant bathtub."
  },
  {
    "id": "lady-liberty",
    "question": "Who painted the Statue of Liberty green?",
    "publisher": "National Park Service",
    "url": "https://www.nps.gov/stli/learn/statue-of-liberty-facts.htm",
    "answer": "That green on the Statue of Liberty came from the copper itself. It changed color as it oxidized."
  },
  {
    "id": "brain",
    "question": "Are we really using just 10% of our brains?",
    "publisher": "BrainFacts",
    "url": "https://www.brainfacts.org/thinking-sensing-and-behaving/thinking-and-awareness/2010/10-percent-myth",
    "answer": "We use the whole brain. Which areas are active at any given moment depends on what we’re doing."
  },
  {
    "id": "orbit",
    "question": "Can you spot the Great Wall from the Moon?",
    "publisher": "NASA",
    "url": "https://www.nasa.gov/image-article/great-wall/",
    "answer": "You can’t see the Great Wall from the Moon. NASA’s photo was taken much closer, from the space station with a powerful lens."
  },
  {
    "id": "ticket-screenshot",
    "question": "My friend sent a screenshot of a ticket with a moving barcode. Will that get me in?",
    "publisher": "Ticketmaster Help",
    "url": "https://help.ticketmaster.com/hc/en-us/articles/26584309038353-Why-do-my-tickets-have-a-moving-barcode",
    "answer": "Wait, that Ticketmaster barcode moves. A screenshot won’t work. Can you transfer the ticket to me if the app lets you?"
  },
  {
    "id": "shorts-replays",
    "question": "My Short hit 10,000 views. Did 10,000 people see it?",
    "publisher": "YouTube Help",
    "url": "https://support.google.com/youtube/answer/10059070?hl=en",
    "answer": "One person can add more than one view to a YouTube Short. The view count alone can’t tell you how many people watched."
  },
  {
    "id": "instagram-map",
    "question": "I tagged a café in my Story. Did I just turn on location sharing?",
    "publisher": "Meta",
    "url": "https://about.fb.com/news/2025/08/new-instagram-features-help-you-connect/",
    "answer": "A place tag can put your Story on Instagram’s map. Sharing your last active location with friends is a separate setting."
  }
];

// Related reading is a topic lookup. It cannot confirm the selected statement.
function relatedNote(value, notes) {
  const text = value.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');
  return notes.find(note => {
    switch (note.id) {
      case 'shorts-replays': return /\b(?:youtube|shorts?)\b/.test(text) && /\b(?:views?|viewers?|replays?)\b/.test(text);
      case 'ticket-screenshot': return /ticketmaster/.test(text) && /barcode|screen ?shot/.test(text);
      case 'instagram-map': return /\b(?:ig|instagram)\b/.test(text) && /location|geotag|\bmap\b/.test(text);
      case 'orbit': return /great wall/.test(text) && /\bmoon\b/.test(text);
      case 'lady-liberty': return /statue of liberty/.test(text) && /green|copper|paint/.test(text);
      case 'brain': return /\bbrain\b/.test(text) && /(?:\b10\s*%|\b(?:10|ten) percent\b)/.test(text);
      case 'saturn': return /\bsaturn\b/.test(text) && /float|bathtub|density/.test(text);
      case 'blue-scuti': return /\btetris\b/.test(text) && /scuti|crash|157/.test(text);
      case 'bad-guy': return /\bbad guy\b/.test(text) && /billie|eilish|crosswalk/.test(text);
      default: return false;
    }
  });
}
function clock(seconds) {
  const s = String(seconds % 60).padStart(2,'0');
  return seconds < 3600 ? Math.floor(seconds/60)+':'+s :
    Math.floor(seconds/3600)+':'+String(Math.floor(seconds/60)%60).padStart(2,'0')+':'+s;
}
function lookupUrl(words) {
  const url = new URL('https://www.google.com/search');
  url.searchParams.set('q', words.trim());
  return url.href;
}
