/* ============================================================
   EDIT YOUR INFORMATION HERE. Nothing below this block needs changing.
   Keep the quotes "..." and the commas.
   ============================================================ */
const SITE = {
  name: "Appar",

  // Your whole name, for the browser tab, the résumé and the footer
  fullName: "Appar Thebe",

  // Your signature colour: the stamp, links and highlights all follow it.
  // Wisteria is "#6b4fa0". Others that suit the pond: plum "#9b3567", indigo "#2f4b8f".
  color: "#6b4fa0",

  // The colour of the paper on every page. Keep it pale so text stays easy to read.
  // Latte is "#e8d8c6". Others that suit the pond: rose milk "#f6dadb", apricot "#fbdcbd",
  // lilac "#ebe4f7", pond mint "#d9eee4", sky "#d8eaf6".
  paper: "#e8d8c6",

  // How many koi swim on the front page (0 = none, 5 looks best)
  fish: 5,

  // The words in the menu
  menu: { about: "Who I am", projects: "Projects", extra: "Off the clock", contact: "Write to me" },

  // Your photo for the "Who I am" page, for example "pictures/me.jpg". "" keeps the drawing.
  // "lake" is your own photo, listed in js/pictures.js.
  photo: "lake",
  photoCaption: "me, by the lake",

  // The places in your life, in order. Your koi paints the line between them.
  // Drawings exist for: kathmandu, seoul, denton, cambridge, sanfrancisco. Only write things that are true.
  journey: [
    { place: "Kathmandu", where: "Nepal", year: "2018", drawing: "kathmandu", text: "where i'm from. i wrote my first lines of code in nepal, and had a lot of late nights because of it." },
    { place: "Seoul", where: "Korea", year: "2023", drawing: "seoul", text: "a summer at Seoul Smart AI City. i presented ideas for AI in cities to Korea's Ministry of Science and *more than 50 delegates* from around the world." },
    { place: "Denton", where: "Texas", year: "2024", drawing: "denton", text: "University of North Texas. i worked in the network security lab, got into the *top 5% in ImaginaryCTF*, a security contest, and finished my degree in 2026." },
    { place: "Cambridge", where: "Massachusetts", year: "2025", drawing: "cambridge", text: "HackMIT. two of us built a health helper you can talk to, and reached the semi-finals." },
    { place: "San Francisco", where: "California", year: "2025", drawing: "sanfrancisco", text: "Cal Hacks. we built a fighting game you play with your voice. i also learned a lot about startup ideas, and met great people." }
  ],

  // The handwritten note beside your photo
  about: [
    "i studied computer science and cybersecurity at the University of North Texas. i've also researched AI security: how hidden instructions spread between AI agents, and how to stop them.",
    "i come from kathmandu, nepal, and once played table tennis for the valley's under-14 team."
  ],

  // Each hobby gets a little sketch. Sketches exist for: chess, table tennis,
  // badminton, photos, cooking, football,
  // music, books, games, films, walking. Any other word gets a small star.
  hobbies: ["chess", "table tennis", "badminton"],

  // The message on the postcard on your "Write to me" page
  postcard: "Hello! If you have a project, an idea or a question, I'd love to hear from you.",

  // Your résumé file, for example "resume.pdf", beside this one. It adds a link on the
  // "Write to me" page. "" means no link. Take your phone number out of it first.
  resume: "",

  // The paper boat at the end of the Projects page.
  // [name, what and when, one short sentence, address of the code or the live page, one more line or ""]
  boatsTitle: "My research",
  boats: [
    ["PatchProof", "research project, 2026", "when an AI fixes a security bug, did it close the hole, or only block the one example it was shown? this checks.", "https://github.com/Apparlim/patchproof",
      "i tested it on 7 real bugs in popular python packages. it caught the 2 official fixes that turned out to be incomplete."]
  ],
  // The "Off the clock" page: a song and a place. The words are yours, change them any time.
  song: { name: "Chhekyo Chhekyo", by: "Nepathya, from Nepal", picture: "song", alt: "Painting of a father and son listening to a small radio on a foggy hill at night",
    text: ["my dad loved this song, and so do i. it's really nostalgic, and i think anyone will love it.", "nepathya feels nepali, and it touches me."],
    // video: the letters after "v=" in the YouTube address (this one is Music Nepal's own upload)
    video: "FIFnap6epu0" },
  place: { name: "Japan", text: ["japan feels like nostalgia to me. when i grow old, it will be a sweet memory."],
    photos: [["lantern", "inuyama, japan", "A big white paper lantern outside an old wooden shop in Inuyama, Japan"], ["river", "river and hill", "A wide river bending around a green hill in Japan"]] },

  // Each koi on the front page carries one project, in this order.
  // Every project also gets its own story page.
  //   picture: a photo of your project, for example "pictures/garden.jpg".
  //            Leave it as "" to keep the drawing.
  //   demo:    a project that runs live on its page. "phish" and "drawfish" are built in.
  //            For your own, put its folder beside this file and write its page,
  //            for example "projects/my-game/index.html". "" means no live version.
  //   url:     where the finished project lives, or "" if there is no link.
  projects: [
    { name: "Sound Field", about: "Put on headphones and find the hidden animals with your ears.",
      // the short version on the Projects page, and the paint behind it: green, blue or coral
      short: "an animal is hiding in the grass. close your eyes, listen, and point at it.",
      tricky: "the 3D version kept crashing my laptop, so i turned the whole field into one big picture.", paint: "green",
      // cover: the picture shown until someone presses Play. quiet: true stops the site music on this page.
      demo: "games/sound-field/index.html", cover: "sound-field", quiet: true, picture: "",
      url: "https://apparlim.github.io/sound-field/", code: "https://github.com/apparlim/sound-field",
      year: "2026", role: "Design and code", tools: "JavaScript, three.js, Web Audio",
      why: "I read through a research project called AV3D-Harness, about making 3D scenes sound as real as they look. It needs a powerful computer and a lot of setup. I wanted to play with the same idea in a browser tab.",
      how: "There are no sound files in the game. Every animal call is *built from simple waves and noise*, and the browser changes what each ear hears depending on where the animal is. I built the field in 3D, then saved the whole view as *one wide picture*. The game draws Mira, the animals and some moving grass on top.",
      hard: "My first version ran in 3D and kept *crashing the graphics on my laptop*. The camera only turns on the spot, so I could make the field a picture. Now it loads faster and works without a graphics card. The other hard part was the sound: front and back are easy to mix up, because both ears hear almost the same thing. The trick is to turn a little to the right while the animal calls: a sound in front drifts to your left ear, and one behind you drifts to your right.",
      result: "Four levels, from a calm meadow to an animal that runs while it calls, and *a score out of 500*. The code is open on GitHub, with tests for the scoring and the sounds." },
    { name: "Spot the Phish", about: "A one minute game: which emails are safe, and which are scams?",
      // the short version on the Projects page, and the paint behind it: green, blue or coral
      short: "six emails. some are fine, some want your password. can you tell which?",
      tricky: "making the safe emails look a bit suspicious too. otherwise it is too easy.", paint: "blue",
      demo: "phish", picture: "", url: "",
      year: "2026", role: "Idea and design", tools: "JavaScript, CSS",
      why: "Many attacks don't start with clever code. They start with an ordinary looking email and a person in a hurry. I wanted to practise noticing the signs without a boring lesson.",
      how: "Every email is invented and uses addresses that can't belong to a real company. You decide first, and only then do the clues light up *on the email itself*, exactly where you should have looked.",
      hard: "Making the safe emails feel a little suspicious too. If every message were a scam, people would learn to distrust everything, not to check.",
      result: "Three habits to keep: *read the address, look where the link goes, and slow down when someone rushes you*." },
    { name: "Draw a Fish", about: "Draw any fish. Let it go, and it comes alive.",
      // the short version on the Projects page, and the paint behind it: green, blue or coral
      short: "draw a fish, even a really bad one. then let it go and watch it swim.",
      tricky: "a flat drawing ends up swimming upside down, so it flips over when it turns.", paint: "coral",
      demo: "drawfish", picture: "", url: "",
      year: "2026", role: "Idea and design", tools: "JavaScript, canvas drawing",
      why: "Most people say they can't draw. I wanted a place where that doesn't matter, because *the worst drawings make the best fish*.",
      how: "The drawing is cut into thin slices, like a loaf of bread. Each slice follows the one in front of it, so any shape bends and swims like a real fish.",
      hard: "Turning around. A flat drawing would end up swimming upside down, so it flips over in the middle of the turn.",
      result: "Your fish also moves into *the pond on my front page*. It stays while you look around, and leaves when you refresh. Nobody else can see it." }
  ],
  hint: "Each koi carries something you can play with. Catch one.",

  // Letters on the red stamp beside your name ("" = no stamp)
  stamp: "A",

  // Pond decoration: true or false
  // the site opens under a full moon (true) or by day (false). visitors can switch with one button
  night: true,
  lilyPads: true,
  petals: true,

  email: "apparthebe03@gmail.com",

  links: [
    { label: "github",    url: "https://github.com/apparlim" },
    { label: "linkedin",  url: "https://www.linkedin.com/in/apparthebe/" }
  ],

  // Music for visitors. "pond" is calm, "night" is dark and mechanical, "" means no music.
  // For your own track, put the file beside this one and write its name, like "song.mp3".
  // Only use music you made or have permission to use.
  music: "pond",
  volume: 0.5,   // 0 is silent, 1 is loud

  // Small footer note. Change to "" once your own details are in.
  note: ""
};
/* ===================== END OF YOUR INFORMATION ===================== */
