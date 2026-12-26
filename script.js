(() => {
  "use strict";

  const WORDS = {
    Verbs: [
      ["RUN","Move quickly using your legs"],["JUMP","Push yourself off the ground"],["SING","Make music with your voice"],
      ["READ","Look at and understand written words"],["WRITE","Put words on paper"],["DANCE","Move rhythmically to music"],
      ["THINK","Use your mind"],["LAUGH","Make a happy sound"],["BUILD","Make something by putting parts together"],
      ["CREATE","Bring something new into existence"],["EXPLORE","Travel to learn about a place"],["WHISPER","Speak very softly"]
    ],
    Animals: [
      ["LION","A large wild cat"],["ZEBRA","An African animal with stripes"],["TIGER","A big striped cat"],
      ["PANDA","A black and white bear"],["RABBIT","A small animal with long ears"],["DOLPHIN","A clever sea mammal"],
      ["GIRAFFE","The tallest land animal"],["ELEPHANT","A huge animal with a trunk"]
    ],
    Fruits: [
      ["MANGO","A sweet tropical fruit"],["APPLE","A crisp fruit often red or green"],["GRAPE","A small fruit that grows in bunches"],
      ["PEACH","A soft fruit with fuzzy skin"],["PAPAYA","A tropical fruit with orange flesh"],["ORANGE","A citrus fruit"]
    ],
    Food: [
      ["BREAD","A baked food made from flour"],["PIZZA","A round dish with toppings"],["PASTA","An Italian food made from wheat"],
      ["CHEESE","A dairy product"],["BURGER","A sandwich with a patty"],["NOODLE","A long thin strip of dough"]
    ],
    Countries: [
      ["INDIA","A country in South Asia"],["JAPAN","An island country in East Asia"],["NEPAL","A Himalayan country"],
      ["FRANCE","A country in western Europe"],["BRAZIL","A country in South America"],["CANADA","A country in North America"]
    ],
    Science: [
      ["ATOM","A basic unit of matter"],["CELL","The basic unit of life"],["LASER","A focused beam of light"],
      ["ENERGY","The ability to do work"],["PLANET","A large object orbiting a star"],["OXYGEN","A gas needed for breathing"]
    ],
    Sports: [
      ["CRICKET","A bat-and-ball game"],["TENNIS","A racket sport"],["HOCKEY","A sport played with sticks"],
      ["SOCCER","A game also called football"],["BOXING","A combat sport using fists"]
    ],
    Technology: [
      ["MOUSE","A computer pointing device"],["ROBOT","A programmable machine"],["SCREEN","The display of a device"],
      ["CODING","Writing instructions for computers"],["BROWSER","Software used to visit websites"]
    ],
    Vegetables: [
      ["ONION","A vegetable that can make you cry"],["CARROT","An orange root vegetable"],["POTATO","A starchy tuber"],
      ["PEPPER","A vegetable that can be sweet or hot"],["SPINACH","A leafy green vegetable"]
    ],
    "General Knowledge": [
      ["OCEAN","A very large body of salt water"],["MOUNTAIN","A very high natural landform"],["RAINBOW","A colourful arc in the sky"],
      ["LIBRARY","A place where books are kept"],["COMPASS","A tool that shows direction"]
    ]
  };

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const $ = id => document.getElementById(id);
  const state = {
    level: 1, wins: 0, diamonds: 20, word: null, category: null,
    guessed: [], mistakes: 0, paused: false, ended: false,
    used: []
  };

  function loadSave() {
    try {
      const saved = JSON.parse(localStorage.getItem("wordMasterSave") || "{}");
      state.level = Math.max(1, Number(saved.level) || 1);
      state.wins = Math.max(0, Number(saved.wins) || 0);
      state.diamonds = Math.max(0, Number(saved.diamonds ?? 20));
    } catch (_) {}
  }
  function save() {
    localStorage.setItem("wordMasterSave", JSON.stringify({
      level: state.level, wins: state.wins, diamonds: state.diamonds
    }));
    $("diamonds").textContent = state.diamonds;
    $("wins").textContent = state.wins;
  }
  function pickWord() {
    const categories = Object.keys(WORDS);
    const available = [];
    categories.forEach(category => WORDS[category].forEach(item => {
      const key = category + ":" + item[0];
      if (!state.used.includes(key)) available.push({ category, item, key });
    }));
    if (!available.length) state.used = [];
    const pool = available.length ? available : categories.flatMap(category =>
      WORDS[category].map(item => ({ category, item, key: category + ":" + item[0] }))
    );
    // Gradually favour longer words as the player advances.
    const targetLength = Math.min(10, 3 + Math.floor((state.level - 1) / 2));
    const suitable = pool.filter(x => x.item[0].length >= targetLength - 1);
    const choice = (suitable.length ? suitable : pool)[Math.floor(Math.random() * (suitable.length ? suitable : pool).length)];
    state.used.push(choice.key);
    state.word = choice.item[0];
    state.category = choice.category;
    state.hint = choice.item[1];
    state.guessed = [];
    state.mistakes = 0;
    state.ended = false;
    state.paused = false;
    render();
  }
  function render() {
    $("level").textContent = "LEVEL " + state.level;
    $("category").textContent = state.category.toUpperCase();
    $("wordArea").innerHTML = "";
    [...state.word].forEach(letter => {
      const slot = document.createElement("span");
      slot.className = "letter-slot";
      slot.textContent = state.guessed.includes(letter) ? letter : "";
      $("wordArea").appendChild(slot);
    });
    document.querySelectorAll(".person .part").forEach((part, i) => part.classList.toggle("visible", i < state.mistakes));
    $("keyboard").innerHTML = "";
    alphabet.forEach(letter => {
      const key = document.createElement("button");
      key.className = "key";
      key.textContent = letter;
      key.type = "button";
      key.disabled = state.guessed.includes(letter) || state.ended || state.paused;
      if (state.guessed.includes(letter)) key.classList.add(state.word.includes(letter) ? "correct" : "wrong");
      key.addEventListener("click", () => guess(letter));
      $("keyboard").appendChild(key);
    });
    $("hintBtn").disabled = state.ended || state.paused;
    $("message").textContent = state.mistakes ? `${6 - state.mistakes} attempts remaining. Hint: ${state.hint}` : `Hint: ${state.hint}`;
    $("diamonds").textContent = state.diamonds;
    $("wins").textContent = state.wins;
  }
  function guess(letter) {
    if (state.ended || state.paused || state.guessed.includes(letter)) return;
    state.guessed.push(letter);
    if (!state.word.includes(letter)) state.mistakes++;
    render();
    if ([...state.word].every(ch => state.guessed.includes(ch))) win();
    else if (state.mistakes >= 6) lose();
  }
  function win() {
    state.ended = true;
    state.wins++;
    state.level++;
    state.diamonds += 10;
    save(); render();
    showDialog("🎉", "Brilliant! You got it!", `The word was ${state.word}. You earned 10 diamonds.`, [
      ["Next level", () => { hideDialog(); pickWord(); }]
    ]);
  }
  function lose() {
    state.ended = true; render();
    showDialog("💔", "Nice try!", `The word was ${state.word}. Give it another shot.`, [
      ["Try again", () => { hideDialog(); pickWord(); }],
      ["Continue anyway", () => { hideDialog(); pickWord(); }, true]
    ]);
  }
  function showDialog(icon, title, message, actions) {
    $("dialogIcon").textContent = icon;
    $("dialogTitle").textContent = title;
    $("dialogText").textContent = message;
    $("dialogActions").innerHTML = "";
    actions.forEach(([label, callback, alt]) => {
      const button = document.createElement("button");
      button.textContent = label;
      if (alt) button.className = "alt";
      button.addEventListener("click", callback);
      $("dialogActions").appendChild(button);
    });
    $("overlay").classList.remove("hidden");
  }
  function hideDialog() { $("overlay").classList.add("hidden"); }
  function hint() {
    if (state.ended || state.paused) return;
    if (state.diamonds < 10) {
      $("message").textContent = "Not enough diamonds! Win a level to earn more.";
      return;
    }
    const hidden = [...new Set([...state.word].filter(ch => !state.guessed.includes(ch)))];
    if (!hidden.length) return;
    state.diamonds -= 10;
    state.guessed.push(hidden[Math.floor(Math.random() * hidden.length)]);
    save(); render();
    if ([...state.word].every(ch => state.guessed.includes(ch))) win();
  }
  function pause() {
    if (state.ended) return;
    state.paused = true; render();
    showDialog("⏸️", "Game paused", "Take a break. Your current word is safe.", [
      ["Resume", () => { state.paused = false; hideDialog(); render(); }]
    ]);
  }

  $("hintBtn").addEventListener("click", hint);
  $("newGameBtn").addEventListener("click", () => {
    if (!state.ended) showDialog("🔄", "Start a new word?", "Your current round will end.", [
      ["New word", () => { hideDialog(); pickWord(); }],
      ["Keep playing", hideDialog, true]
    ]);
    else pickWord();
  });
  $("pauseBtn").addEventListener("click", pause);
  $("exitBtn").addEventListener("click", () => showDialog("👋", "Keep practising!", "You can start a fresh word whenever you're ready.", [
    ["Continue", hideDialog]
  ]));

  loadSave(); save(); pickWord();
})();
