/* All the words, songs, rhythms and stories. Edit this file to add more; no other code has to change. */
SA.W = {
  /* Talk board. The order IS the position on screen: keep it fixed so his hands learn where words live. */
  board: [
    ['I want', '🙋🏾‍♂️', 'who'], ['more', '➕', 'do'], ['go', '🟢', 'do'], ['stop', '✋🏾', 'do'],
    ['help', '🆘', 'do'], ['all done', '🏁', 'say'], ['yes', '👍🏾', 'say'], ['no', '👎🏾', 'say'],
    ['eat', '🍽️', 'do'], ['drink', '🥤', 'do'], ['play', '🧸', 'do'], ['music', '🎵', 'thing'],
    ['up', '⬆️', 'how'], ['open', '📦', 'do'], ['look', '👀', 'do'], ['bathroom', '🚽', 'thing'],
    ['happy', '😀', 'how'], ['sad', '😢', 'how'], ['mad', '😠', 'how'], ['hurt', '🤕', 'how'],
    ['tired', '🥱', 'how'], ['too loud', '🙉', 'how'], ['break', '🛋️', 'thing'], ['hug', '🤗', 'say']
  ],
  /* Say and Go: lead-in, then a pause for him, then the thing happens. */
  /* Copy the Sound: fun sounds come before first words. Any sound he makes counts. */
  sounds: [
    { s: 'moo', lead: 'The cow says', pic: '🐄', act: 'wiggle' },
    { s: 'woof', lead: 'The dog says', pic: 'dog', act: 'wiggle' },
    { s: 'vroom', lead: 'The car goes', pic: 'car', act: 'drive' },
    { s: 'pop', lead: 'Bubbles go', pic: 'bubbles', act: 'pop' },
    { s: 'quack', lead: 'The duck says', pic: 'duck', act: 'wiggle' },
    { s: 'whee', lead: 'Ace goes', pic: 'ace', act: 'up' },
    { s: 'beep beep', lead: 'The truck goes', pic: 'truck', act: 'drive' },
    { s: 'baa', lead: 'The sheep says', pic: '🐑', act: 'wiggle' },
    { s: 'boom', lead: 'The drum goes', pic: 'drum', act: 'boom' },
    { s: 'uh oh', lead: 'The box fell down.', pic: 'box', act: 'open' },
    { s: 'meow', lead: 'The kitty says', pic: '🐱', act: 'wiggle' },
    { s: 'choo choo', lead: 'The train goes', pic: 'train', act: 'drive' },
    { s: 'mmm', lead: 'The cookie is yummy.', pic: 'cookie', act: 'bounce' },
    { s: 'roar', lead: 'The lion says', pic: '🦁', act: 'boom' },
    { s: 'buzz', lead: 'The bee says', pic: '🐝', act: 'wiggle' },
    { s: 'splash', lead: 'The water goes', pic: 'water', act: 'bounce' }
  ],
  /* short-vowel (CVC) words for the learning games, and the picture for each */
  pics: {'dog': 'dog', 'bus': 'bus', 'hat': 'hat', 'box': 'box', 'cat': 'pet:kitten:sit', 'pup': 'pet:pup:sit', 'pig': '🐷', 'sun': '☀️', 'cup': '🥤', 'bed': '🛏️', 'fox': '🦊', 'bug': '🐛', 'hen': '🐔', 'van': '🚐', 'jet': '✈️', 'map': '🗺️', 'pen': '🖊️', 'pot': '🍲', 'net': '🥅', 'bat': '🦇', 'rat': '🐀', 'bag': '👜', 'cap': '🧢', 'can': '🥫', 'mug': '☕', 'tub': '🛁', 'log': '🪵', 'hut': '🛖', 'web': '🕸️', 'nut': '🥜', 'jam': '🍯', 'ham': '🍖', 'yam': '🍠', 'pan': '🍳', 'mom': '👩🏾', 'dad': '👨🏾', 'kid': '🧒🏾', 'leg': '🦵🏾', 'lip': '👄', 'cab': '🚕', 'pin': '📌', 'six': '6️⃣', 'ten': '🔟', 'zap': '⚡', 'gas': '⛽', 'sad': '😢', 'mad': '😠', 'run': '🏃🏾', 'nap': '😴', 'cut': '✂️', 'dig': '⛏️', 'red': '🔴', 'hot': '🔥'},
  go: [
    { w: 'bus', lead: 'Here comes the', pic: 'bus', act: 'drive' },
    { w: 'pop', lead: 'Bubbles go', pic: 'bubbles', act: 'pop' },
    { w: 'hop', lead: 'Bunny, bunny,', pic: 'pet:bunny:dance', act: 'bounce' },
    { w: 'dog', lead: 'Woof woof! It is a', pic: 'dog', act: 'wiggle' },
    { w: 'cat', lead: 'Meow! It is a', pic: 'pet:kitten:sit', act: 'wiggle' },
    { w: 'box', lead: 'Who is in the', pic: 'box', act: 'open' },
    { w: 'hat', lead: 'Put on your', pic: 'hat', act: 'bounce' },
    { w: 'sun', lead: 'Good morning,', pic: '☀️', act: 'up' },
    { w: 'pig', lead: 'Oink oink! It is a', pic: '🐷', act: 'wiggle' },
    { w: 'zap', lead: 'Ace turns on the light. Ready, set,', pic: 'light', act: 'on' },
    { w: 'yum', lead: 'Cookies! Yum, yum,', pic: 'cookie', act: 'more' },
    { w: 'hug', lead: 'Rex wants a', pic: 'pet:dino:wave', act: 'wiggle' },
    { w: 'bug', lead: 'Look! A little', pic: '🐛', act: 'wiggle' },
    { w: 'run', lead: 'Ready, set,', pic: '🏃🏾', act: 'drive' }
  ],
  /* Beat and Say: two beats, two drums, low note then high note. */
  /* Beat and Say: two short-vowel words, one drum beat each */
  beats: [
    ['pop', 'pop', 'bubbles'], ['hop', 'hop', 'pet:bunny:dance'], ['big', 'dog', 'dog', 1], ['red', 'bus', 'bus', 1], ['hot', 'sun', '☀️', 1], ['red', 'hat', 'hat', 1], ['big', 'pig', '🐷', 1], ['tap', 'tap', 'drum'], ['yum', 'yum', 'cookie'], ['run', 'run', '🏃🏾'], ['hug', 'mom', '👩🏾', 1], ['get', 'box', 'box', 1], ['cat', 'nap', 'pet:kitten:sit', 1], ['zap', 'zap', 'light'], ['dig', 'dig', '⛏️']
  ],
  /* Songs. Each line: lead-in, target word, picture (name from assets/obj or assets/ace, or an emoji/text). */
  songs: [
    { id: 'go', name: 'Ready Set Go', pic: 'car', c: '#2f9e6e', bpm: 76, root: 33, mel: [0, 7, 3, 10], lines: [['Ready, set', 'go', 'car'], ['Give me some', 'more', 'cookie'], ['Turn it', 'up', '⬆️'], ['Bring it', 'down', '⬇️'], ['Bubbles', 'pop', 'bubbles'], ['Now we', 'stop', '✋🏾']] },
    { id: 'count', name: 'Count It Up', pic: 'ball', c: '#d9603b', bpm: 80, root: 31, mel: [0, 3, 7, 12], lines: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'].map((w, i) => [['Here comes', 'Now we got', 'Bass says', 'Clap for'][i % 4], w, '#' + (i + 1)]) },
    { id: 'abc', name: 'Letter Drip', pic: 'bus', c: '#c98a12', bpm: 78, root: 36, mel: [0, 5, 7, 10], lines: [['A is for', 'Ace', 'wave'], ['B is for', 'ball', 'ball'], ['C is for', 'car', 'car'], ['D is for', 'dog', 'dog'], ['L is for', 'light', 'light'], ['W is for', 'water', 'water']] },
    { id: 'body', name: 'Move It', pic: 'cheer', c: '#1f8f9c', bpm: 84, root: 34, mel: [0, 3, 5, 7], lines: [['Clap your', 'hands', '👏🏾'], ['Stomp your', 'feet', '🦶🏾'], ['Touch your', 'nose', '👃🏾'], ['Tap your', 'head', 'wave'], ['Reach up', 'high', 'cheer'], ['Now sit', 'down', 'calm']] },
    { id: 'feel', name: 'Feelings Flow', pic: 'calm', c: '#4a6fc4', bpm: 70, root: 29, mel: [0, 7, 12, 3], lines: [['Sunny day, I feel', 'happy', '😀'], ['Rainy day, I feel', 'sad', '😢'], ['Big hot face, I feel', 'mad', '😠'], ['Long, long day, I feel', 'tired', '🥱'], ['Deep, deep breath, I feel', 'calm', 'calm'], ['Any day at all, I am', 'loved', '💚']] },
    { id: 'help', name: 'Hero Words', pic: 'listen', c: '#8a5a33', bpm: 74, root: 32, mel: [0, 10, 7, 3], lines: [['When it is hard, I say', 'help', '🆘'], ['When I am finished,', 'all done', '🏁'], ['When it is too much,', 'break', '🛋️'], ['When I like it,', 'yes', '👍🏾'], ['When I do not,', 'no', '👎🏾'], ['When I see a friend,', 'hi', 'wave']] },
    { id: 'pets', name: 'Hero Pet Party', pic: 'pet:pup:dance', c: '#2a6f86', bpm: 88, root: 31, mel: [0, 4, 7, 9], lines: [['Puppy on the beat goes', 'woof', 'pet:pup:sit'], ['Kitty on the beat goes', 'meow', 'pet:kitten:sit'], ['Dino on the beat goes', 'roar', 'pet:dino:dance'], ['Bunny on the beat goes', 'hop', 'pet:bunny:sit'], ['Ducky on the beat goes', 'quack', 'duck'], ['Fishy on the beat goes', 'blub', 'fish']] },
    { id: 'color', name: 'Color Flow', pic: 'truck', c: '#7a3f8f', bpm: 82, root: 35, mel: [0, 3, 7, 5], lines: [['Fire truck is', 'red', 'truck'], ['Train on the track is', 'blue', 'train'], ['Duck in the tub is', 'yellow', 'duck'], ['Ace has a suit that is', 'green', 'wave'], ['Fish in the sea is', 'orange', 'fish'], ['Puppy is my friend, he is', 'brown', 'pet:pup:sit']] },
    { id: 'night', name: 'Night Night City', pic: 'pet:dino:sleep', c: '#28406b', bpm: 62, root: 29, mel: [0, 7, 4, 2], lines: [['The sun goes', 'down', '⬇️'], ['The moon comes', 'up', '🌙'], ['The bus says', 'bye', 'bus'], ['The puppy says', 'night night', 'pet:pup:sleep'], ['Rex goes to', 'sleep', 'pet:dino:sleep'], ['Super Ace says', 'shh', 'calm']] }
  ],
  /* Full songs made with Gemini: drop an MP3 in assets/songs and add a line here. words = buttons he can tap along with. */
  tracks: [
    { name: 'Your Hero Power', file: 'your-hero-power.mp3', pic: 'sing', c: '#b5482a', bpm: 75, words: [['go', 'car'], ['more', 'cookie'], ['up', '⬆️'], ['down', '⬇️'], ['pop', 'bubbles'], ['stop', '✋🏾']] },
    { name: 'Vroom Vroom Go', file: 'vroom-go.mp3', pic: 'car', c: '#b5482a', bpm: 96, words: [['go', 'car'], ['stop', '✋🏾'], ['fast', '🏎️'], ['slow', '🐢'], ['beep', 'bus'], ['vroom', 'truck']] },
    { name: 'Bubble Pop Party', file: 'bubble-pop.mp3', pic: 'bubbles', c: '#2a6f86', bpm: 92, words: [['pop', 'bubbles'], ['more', '➕'], ['up', '⬆️'], ['down', '⬇️'], ['big', '🎈'], ['bye', 'wave']] },
    { name: 'Hero Words Song', file: 'hero-words.mp3', pic: 'cheer', c: '#4a6fc4', bpm: 88, words: [['help', '🆘'], ['yes', '👍🏾'], ['no', '👎🏾'], ['more', '➕'], ['all done', '🏁'], ['hi', 'wave']] }
  ],
  stories: [
    { id: 'beat', name: 'The Lost Beat', pic: 'bot', c: '#1f8f9c', pages: [
      { ace: 'wave', t: 'This is Super Ace. He lives in Beat City.', w: 'hi' },
      { ace: 'listen', obj: 'bot', t: 'Boom Bot lost his beat. Ace listens.', w: 'oh no' },
      { ace: 'fly', t: 'Ace can fly! Up he goes.', w: 'up' },
      { ace: 'listen', obj: 'bus', t: 'Is the beat in the bus? Beep beep!', w: 'beep' },
      { ace: 'listen', obj: 'dog', t: 'Is the beat with the puppy? Yes! The puppy has it.', w: 'yes' },
      { ace: 'cheer', obj: 'bot', t: 'Boom Bot has his beat back!', w: 'boom' }] },
    { id: 'loud', name: 'The Too-Loud Day', pic: 'listen', c: '#4a6fc4', pages: [
      { ace: 'wave', obj: 'bus', t: 'Super Ace rides the bus into the city.', w: 'go' },
      { ace: 'listen', t: 'Honk! Beep! Clang! The city is too loud today.', w: 'too loud' },
      { ace: 'listen', t: 'Ace puts his hero headphones on.', w: 'on' },
      { ace: 'listen', obj: 'bot', t: 'He tells Boom Bot, I need a break.', w: 'break' },
      { ace: 'calm', t: 'They find a quiet spot. Breathe in. Breathe out.', w: 'ahh' },
      { ace: 'cheer', t: 'Ace feels better. Taking a break is a hero move.', w: 'yay' }] },
    { id: 'help', name: 'Help, Boom Bot!', pic: 'cookie', c: '#8a5a33', pages: [
      { ace: 'wave', obj: 'cookie', t: 'Super Ace sees a cookie. Mmm!', w: 'mmm' },
      { ace: 'listen', obj: 'cookie', t: 'It is way up high. He cannot reach it.', w: 'up' },
      { ace: 'sing', obj: 'bot', t: 'Heroes ask for help. Ace asks Boom Bot.', w: 'help' },
      { ace: 'fly', obj: 'cookie', t: 'Boom Bot gives him a boost. Ready, set...', w: 'go' },
      { ace: 'cheer', obj: 'cookie', t: 'They got it! One for Ace. One more for Boom Bot.', w: 'more' },
      { ace: 'calm', t: 'Yum. The cookies are gone.', w: 'all done' }] },
    { id: 'rex', name: 'Rex Wants to Play', pic: 'pet:dino:wave', c: '#d9603b', pages: [
      { ace: 'wave', obj: 'pet:dino:wave', t: 'Rex is a dino. Rex wants to play!', w: 'play' },
      { ace: 'cheer', obj: 'pet:dino:run', t: 'Ace throws the ball. Ready, set...', w: 'go' },
      { ace: 'listen', obj: 'pet:dino:run', t: 'Rex brings it back. He wants it again.', w: 'more' },
      { ace: 'listen', obj: 'pet:dino:eat', t: 'Now Rex is hungry. Chomp, chomp.', w: 'eat' },
      { ace: 'cheer', obj: 'pet:dino:hug', t: 'Rex gives Ace a big dino hug.', w: 'hug' },
      { ace: 'calm', obj: 'pet:dino:sleep', t: 'Shh. Rex is sleeping.', w: 'shh' }] },
    { id: 'train', name: 'The New Train', pic: 'train', c: '#2f9e6e', pages: [
      { ace: 'wave', t: 'Today is different. Ace always takes the bus.', w: 'bus' },
      { ace: 'listen', obj: 'train', t: 'Today there is no bus. Today it is a train.', w: 'oh' },
      { ace: 'calm', t: 'New things can feel big. Ace takes a slow breath.', w: 'ahh' },
      { ace: 'listen', obj: 'pet:pup:sit', t: 'Bolt sits next to him. Bolt will help.', w: 'help' },
      { ace: 'cheer', obj: 'train', t: 'Here we go! The train says...', w: 'choo' },
      { ace: 'cheer', obj: 'pet:pup:dance', t: 'Ace did a new thing!', w: 'yay' }] }, { id: 'gray', name: 'The Gray Cloud', pic: 'light', c: '#28406b', pages: [
      { ace: 'wave', t: 'It is a sunny day in Beat City.', w: 'hi' },
      { ace: 'listen', obj: '☁️', t: 'Uh oh. A big gray cloud covers the sun.', w: 'uh oh' },
      { ace: 'listen', obj: 'light', dark: 1, t: 'It is dark. The city needs a...', w: 'light' },
      { ace: 'sing', obj: 'light', t: 'Hero words have power. Ace turns the light...', w: 'on' },
      { ace: 'fly', obj: '☁️', t: 'Who can help Ace push the cloud?', pick: [['puppy', 'pet:pup:run', 'Bolt pushes with his nose!'], ['robot', 'bot', 'Boom Bot blows it away!']] },
      { ace: 'cheer', obj: '☀️', t: 'Bye bye, cloud! Here comes the sun!', w: 'bye' }] },
    { id: 'runaway', name: 'The Runaway Train', pic: 'train', c: '#b5482a', pages: [
      { ace: 'wave', obj: 'train', t: 'The train goes down the track.', w: 'choo' },
      { ace: 'listen', obj: 'train', t: 'It is going too fast! It cannot stop!', w: 'oh no' },
      { ace: 'fly', t: 'Super Ace flies to help. Ready, set...', w: 'go' },
      { ace: 'fly', obj: 'train', t: 'Ace holds up his hand. He says...', w: 'stop' },
      { ace: 'cheer', obj: 'train', t: 'The train stopped! Everyone is safe.', w: 'yay' },
      { ace: 'calm', obj: 'train', t: 'Now the train can go nice and slow.', w: 'slow' }] },
    { id: 'bubble', name: 'Bubble Trouble', pic: 'bubbles', c: '#1f8f9c', pages: [
      { ace: 'wave', obj: 'bot', t: 'Boom Bot made a bubble machine.', w: 'bubble' },
      { ace: 'listen', obj: 'bubbles', t: 'More bubbles. And more. And more!', w: 'more' },
      { ace: 'fly', obj: 'bubbles', t: 'There are bubbles all over the city!', w: 'oh no' },
      { ace: 'sing', obj: 'bubbles', t: 'Ace knows what to do. The bubbles go...', w: 'pop' },
      { ace: 'listen', obj: 'bot', t: 'How do we turn the machine off?', pick: [['button', '🔴', 'Beep! Ace pushed the button.'], ['help', '🆘', 'Boom Bot helps. Click! It is off.']] },
      { ace: 'cheer', obj: 'bot', t: 'Good work, team! The bubbles are...', w: 'all done' }] },
    { id: 'robot', name: 'The New Robot', pic: 'bot', c: '#4a6fc4', pages: [
      { ace: 'wave', obj: '🤖', t: 'There is a new robot in Beat City. His name is Dot.', w: 'hi' },
      { ace: 'listen', obj: '🤖', t: 'Dot does not say words. Dot says...', w: 'beep' },
      { ace: 'listen', obj: '🤖', t: 'Ace listens. Ace waits. Dot points to the ball.', w: 'ball' },
      { ace: 'cheer', obj: 'ball', t: 'Dot wants to play! They play all day.', w: 'play' },
      { ace: 'sing', obj: '🤖', t: 'Beep means yes. Boop means no. Now everyone knows.', w: 'yes' },
      { ace: 'cheer', obj: '🤖', t: 'Heroes listen in every way. Dot is a hero too.', w: 'yay' }] },
    { id: 'moon', name: 'Moon Mission', pic: '🚀', c: '#7a3f8f', pages: [
      { ace: 'wave', obj: '🚀', t: 'Super Ace has a rocket. Where will it go?', pick: [['moon', '🌙', 'To the moon!'], ['star', '⭐', 'To a big gold star!']] },
      { ace: 'listen', obj: '🚀', t: 'Three, two, one...', w: 'go' },
      { ace: 'fly', obj: '🚀', t: 'The rocket goes up, up...', w: 'up' },
      { ace: 'calm', obj: '🌙', t: 'It is so quiet up here. Ace can float.', w: 'ahh' },
      { ace: 'cheer', obj: 'pet:kitten:wave', t: 'Look! A space kitten! It says...', w: 'meow' },
      { ace: 'calm', obj: 'pet:kitten:sleep', t: 'Time to go home. Night night, moon.', w: 'night night' }] },
    { id: 'storm', name: 'The Big Storm', pic: '⛈️', c: '#2a6f86', pages: [
      { ace: 'listen', obj: '⛈️', t: 'Rain falls on the city. The thunder goes...', w: 'boom' },
      { ace: 'listen', obj: 'pet:bunny:sit', t: 'Bunny is scared. Bunny wants a...', w: 'hug' },
      { ace: 'calm', obj: 'pet:bunny:hug', t: 'What will help Bunny feel safe?', pick: [['music', '🎵', 'Soft music. That is nice.'], ['light', 'light', 'A little light. That is nice.']] },
      { ace: 'calm', t: 'Breathe in. Breathe out. The storm is far away.', w: 'ahh' },
      { ace: 'cheer', obj: '🌈', t: 'The rain stopped. Look up!', w: 'up' },
      { ace: 'cheer', obj: 'pet:bunny:dance', t: 'Bunny feels better. Let us go...', w: 'play' }] },
    { id: 'grumble', name: 'Captain Grumble', pic: '😠', c: '#8a4a8f', pages: [
      { ace: 'listen', obj: '😠', t: 'Captain Grumble took all the toys in Beat City!', w: 'oh no' },
      { ace: 'fly', t: 'Super Ace goes to find him.', w: 'go' },
      { ace: 'listen', obj: '😠', t: 'Captain Grumble has the ball, the car, and the drum. But he is...', w: 'mad' },
      { ace: 'sing', obj: '😢', t: 'Nobody plays with me, he says. He is not mean. He is...', w: 'sad' },
      { ace: 'wave', obj: 'ball', t: 'Ace has a hero idea. What can he say?', pick: [['play', '🧸', 'Come play with us!'], ['hug', '🤗', 'Captain Grumble gets a big hug.']] },
      { ace: 'cheer', obj: '😀', t: 'He gives the toys back. Now Captain Grumble is...', w: 'happy' }] }
  ],
  /* Hero Missions. type: any, long, again, word, city, pick, two. Every level stays open; stars only show what he has played. */
  levels: [
    { name: 'Wake Up, City', type: 'any', pic: 'wave', c: '#2f9e6e', say: 'Every sound turns on a light!', tag: 'Any sound', turns: 6 },
    { name: 'Rocket Fuel', type: 'long', pic: '🚀', c: '#d9603b', say: 'Make a long sound!', tag: 'A long sound', turns: [.6, 1, 1.5, 2] },
    { name: 'Knock Knock', type: 'again', pic: '🚪', c: '#8a5a33', say: 'Make two sounds!', tag: 'Two and three sounds', turns: [[2, 'pet:pup:wave'], [2, 'pet:dino:wave'], [3, 'pet:kitten:wave'], [3, 'bot'], [3, 'pet:bunny:dance']] },
    { name: 'Animal Safari', type: 'word', pic: 'dog', c: '#3d7a3a', say: 'Who is it?', tag: 'Animal words', turns: [['dog', 'dog', 'Woof woof! It is a'], ['cat', 'pet:kitten:sit', 'Meow! It is a'], ['pig', '🐷', 'Oink oink! It is a'], ['hen', '🐔', 'Cluck cluck! It is a'], ['pup', 'pet:pup:sit', 'Yip yip! It is a'], ['bug', '🐛', 'Buzz! It is a'], ['fox', '🦊', 'Look! It is a']] },
    { name: 'Light Power', type: 'city', pic: 'light', c: '#c98a12', say: 'Zap! Turn on the light!', tag: 'One word: zap', turns: 6 },
    { name: 'Hero Words', type: 'word', pic: 'fly', c: '#1f8f9c', say: 'Hero words have power.', tag: 'First words', turns: [['bus', 'bus', 'Here comes the', 'drive'], ['pop', 'bubbles', 'Bubbles go', 'pop'], ['hop', 'pet:bunny:dance', 'Bunny, bunny,', 'bounce'], ['box', 'box', 'Who is in the', 'open'], ['hat', 'hat', 'Put on your', 'bounce'], ['sun', '☀️', 'Good morning,', 'up'], ['yum', 'cookie', 'Cookies! Yum, yum,', 'more'], ['run', '🏃🏾', 'Ready, set,', 'drive']] },
    { name: 'You Choose', type: 'pick', pic: 'listen', c: '#4a6fc4', say: 'Ready, set, go!', tag: 'Picking with a word', turns: [[['dog', 'dog'], ['cat', 'pet:kitten:sit']], [['bus', 'bus'], ['van', '🚐']], [['hat', 'hat'], ['cap', '🧢']], [['pig', '🐷'], ['hen', '🐔']], [['box', 'box'], ['bag', '👜']], [['sun', '☀️'], ['bug', '🐛']]] },
    { name: 'Two-Word Power', type: 'two', pic: 'cheer', c: '#8a4a8f', say: 'Hero words have power.', tag: 'Two words together', turns: [['big', 'dog', 'dog', 'wiggle'], ['red', 'bus', 'bus', 'drive'], ['hot', 'sun', '☀️', 'up'], ['get', 'box', 'box', 'open'], ['hug', 'pup', 'pet:pup:wave', 'wiggle'], ['red', 'hat', 'hat', 'bounce'], ['big', 'pig', '🐷', 'wiggle'], ['yum', 'jam', '🍯', 'more']] }
  ]
};
