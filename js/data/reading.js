// Reading material. All passages are original and self-contained: every answer is in the text,
// so they test reading, not general knowledge. In each question the FIRST option is the right one
// (the game shuffles them).
const ReadingData = {
  passages: [
    {
      id: 'lighthouse', title: 'The Last Keeper',
      text: 'For forty years, Marta Lind kept the lighthouse on Gull Rock. Every evening at dusk she climbed the ninety-two steps to light the lamp, and every morning she wrote the weather in a green notebook. When the lighthouse was made automatic, the town expected her to move to the mainland. Instead, she asked to stay on as a guide. Now, on summer weekends, she leads small groups up the same steps. She lets children read from her old notebooks, which record storms, ships in trouble, and one winter when the sea froze far enough out that a fox walked to the island. Marta says the lamp no longer needs her, but the stories do.',
      questions: [
        { q: 'What did Marta do every morning?', options: ['Wrote the weather in a notebook', 'Climbed the steps to light the lamp', 'Took a boat to the mainland'] },
        { q: 'What happened when the lighthouse became automatic?', options: ['She asked to stay on as a guide', 'She moved to the mainland', 'The lighthouse was closed'] },
        { q: 'What walked to the island one winter?', options: ['A fox', 'A deer', 'A group of children'] },
        { q: 'What does Marta mean when she says "the stories do"?', options: ['People still need someone to share the history', 'The notebooks need to be rewritten', 'The lamp still breaks sometimes'] },
      ],
    },
    {
      id: 'bees', title: 'A Rooftop Hive',
      text: 'When the Arden Hotel put two beehives on its roof, the staff worried that guests would complain. The opposite happened. The hotel now offers a short tour where guests wear a veil and watch the beekeeper, Omar, lift out frames heavy with honey. Omar explains that a healthy hive in summer can hold over forty thousand bees, almost all of them female workers. In a good year the rooftop produces about sixty jars of honey, which the kitchen uses at breakfast. The hotel does not sell the honey. Omar says that keeping it rare makes guests value it more, and that the bees, not the hotel, decide how much there will be.',
      questions: [
        { q: 'What did the staff first worry about?', options: ['That guests would complain', 'That the bees would die', 'That the roof would leak'] },
        { q: 'In a good year, how much honey does the roof produce?', options: ['About sixty jars', 'About forty jars', 'About six hundred jars'] },
        { q: 'What does the hotel do with the honey?', options: ['Uses it at breakfast', 'Sells it in the lobby', 'Gives it to the beekeeper'] },
        { q: 'Why doesn\'t the hotel sell the honey, according to Omar?', options: ['Keeping it rare makes guests value it more', 'It is against the law', 'There is not enough to fill one jar'] },
      ],
    },
    {
      id: 'map', title: 'The Wrong Map',
      text: 'Theo was proud of planning the hike himself. He printed a trail map, packed water and sandwiches, and set off with his sister Ana before sunrise. After two hours the path they were following ended at a fence. Ana pointed out that the map showed a bridge, but there was only a river in front of them. Theo checked the corner of the page and went quiet: the map was from twelve years earlier. They walked back to the parking lot and asked a ranger, who showed them the new route on a board by the entrance. The new trail was shorter but steeper. They reached the top by noon, and Theo decided that next time he would check the date first.',
      questions: [
        { q: 'Who went on the hike with Theo?', options: ['His sister Ana', 'His friend Omar', 'A park ranger'] },
        { q: 'What was wrong with the map?', options: ['It was twelve years old', 'It was for a different park', 'It was printed upside down'] },
        { q: 'How was the new trail different?', options: ['Shorter but steeper', 'Longer but flatter', 'Closed for repairs'] },
        { q: 'What lesson did Theo take from the day?', options: ['Check when information was made', 'Never hike before sunrise', 'Always hike alone'] },
      ],
    },
    {
      id: 'sleep', title: 'Why Naps Feel Strange',
      text: 'Sleep moves in cycles that last roughly ninety minutes. Early in each cycle, sleep is light and easy to wake from. Later it becomes deep, and waking up during deep sleep can leave a person groggy and slow for a while. This is why a short nap of about twenty minutes often feels refreshing, while a nap of fifty or sixty minutes can make you feel worse than before. The longer nap tends to end in the middle of deep sleep. A full ninety-minute nap can also work well, because it lets the body finish a complete cycle. The trick is not how long you sleep, but where in the cycle you wake up.',
      questions: [
        { q: 'About how long is one sleep cycle?', options: ['Ninety minutes', 'Twenty minutes', 'Sixty minutes'] },
        { q: 'Why can a sixty-minute nap make you feel worse?', options: ['It often ends during deep sleep', 'It is too short to rest', 'It finishes a complete cycle'] },
        { q: 'Which nap does the passage say often feels refreshing?', options: ['About twenty minutes', 'About fifty minutes', 'About three hours'] },
        { q: 'What is the main idea?', options: ['When you wake in the cycle matters most', 'Longer naps are always better', 'Naps should be avoided'] },
      ],
    },
    {
      id: 'market', title: 'The Night Market',
      text: 'Every Thursday the car park behind the old train station turns into a night market. By six o\'clock, about thirty stalls are set up under strings of yellow bulbs. The most popular stall belongs to the Okafor family, who sell spicy grilled corn. Their queue is so long that they hand out numbered tickets so nobody loses their place. A rule set by the organisers says every stall must offer at least one item for under two pounds, so students and families can always afford something. When it rains, the market moves into the station hall, which is smaller, so only the first twenty stalls to arrive can trade.',
      questions: [
        { q: 'Where is the market held?', options: ['In a car park behind the old train station', 'Inside a shopping centre', 'On a closed main street'] },
        { q: 'Why do the Okafors hand out tickets?', options: ['So people keep their place in the long queue', 'To give discounts', 'To count how much corn they sell'] },
        { q: 'What must every stall offer?', options: ['At least one item under two pounds', 'A vegetarian dish', 'Free samples'] },
        { q: 'What happens when it rains?', options: ['Only the first twenty stalls can trade', 'The market is cancelled', 'All stalls move to a park'] },
      ],
    },
    {
      id: 'octopus', title: 'An Escape Artist',
      text: 'Staff at a small seaside aquarium kept finding that crabs were vanishing from one tank overnight. No glass was broken and the lids were closed. A keeper finally set up a camera. The footage showed the aquarium\'s octopus pushing open the lid of its own tank, sliding across the floor, climbing into the crab tank, eating, and then returning home before morning. The whole trip took under fifteen minutes. Octopuses have no bones, so they can squeeze through any gap larger than their beak, the only hard part of their body. The aquarium fitted a heavier lid with a lock, and the keepers started giving the octopus puzzle boxes with food inside to keep it busy.',
      questions: [
        { q: 'What problem did the staff notice?', options: ['Crabs disappearing from a tank', 'Broken glass every morning', 'The octopus would not eat'] },
        { q: 'How did they find out what was happening?', options: ['They set up a camera', 'A visitor told them', 'They stayed up all night'] },
        { q: 'Why can octopuses fit through small gaps?', options: ['They have no bones except a hard beak', 'They can shrink their beak', 'They are covered in slippery shells'] },
        { q: 'Why were puzzle boxes given to the octopus?', options: ['To keep it busy', 'To train it for shows', 'To weigh how much it ate'] },
      ],
    },
    {
      id: 'library', title: 'Borrow a Tool',
      text: 'The town library in Westford lends more than books. Five years ago a librarian named Grace noticed that people kept asking where they could borrow a ladder or a drill for a single job. She started a tool library in a back room with twenty donated items. Today it lends over four hundred, from sewing machines to tents. Members borrow for one week at a time and pay nothing, but late returns earn a small fine that goes toward repairs. The most borrowed item is not a power tool at all. It is a carpet cleaner, which goes out almost every week, especially in spring.',
      questions: [
        { q: 'What gave Grace the idea?', options: ['People asked where to borrow tools for one job', 'The library had spare money', 'A shop closed down nearby'] },
        { q: 'How many items did the tool library start with?', options: ['Twenty', 'Four hundred', 'Five'] },
        { q: 'What are late fines used for?', options: ['Repairs', 'Buying new books', 'Paying staff'] },
        { q: 'What is the most borrowed item?', options: ['A carpet cleaner', 'A drill', 'A ladder'] },
      ],
    },
    {
      id: 'chess', title: 'The Slow Champion',
      text: 'Lena joined her school chess club expecting to lose every game, and at first she did. The other players moved quickly and seemed to know every opening. Lena noticed, though, that the fast players often made the same mistake: they left a piece unprotected after an exchange. She made herself a rule. Before every move, she asked one question: "What did my opponent\'s last move make possible?" Her games became slower, and the club leader had to buy a chess clock for her matches. But by the end of the year, Lena had the best record in the club. She still was not the fastest player. She just made the fewest mistakes.',
      questions: [
        { q: 'What mistake did the fast players often make?', options: ['Leaving a piece unprotected after an exchange', 'Forgetting the rules of castling', 'Running out of time'] },
        { q: 'What question did Lena ask before every move?', options: ['What did my opponent\'s last move make possible?', 'Which piece is worth the most?', 'How fast can I finish?'] },
        { q: 'Why did the club leader buy a chess clock?', options: ['Lena\'s games became slower', 'Lena kept losing', 'The club entered a tournament'] },
        { q: 'Why did Lena end with the best record?', options: ['She made the fewest mistakes', 'She became the fastest player', 'She learned every opening'] },
      ],
    },
    {
      id: 'bridge', title: 'The Bridge That Sang',
      text: 'When the new footbridge over the Calder River opened, walkers noticed a low humming sound on windy days. Engineers found that the wind was making the thin steel cables vibrate, like strings on a guitar. The sound was harmless, and the bridge was perfectly safe, but people living nearby said it kept them awake. The engineers tried wrapping the cables in a spiral of plastic tape, which broke up the steady flow of air around them. The humming stopped. Some local musicians were disappointed. They had recorded the bridge on a stormy night and used the sound in a song, which they now play at the bridge\'s birthday every spring.',
      questions: [
        { q: 'What caused the humming?', options: ['Wind making the cables vibrate', 'Traffic underneath the bridge', 'Loose bolts in the deck'] },
        { q: 'Why did the engineers act?', options: ['Neighbours said the sound kept them awake', 'The bridge was unsafe', 'The cables were rusting'] },
        { q: 'What fixed the problem?', options: ['A spiral of plastic tape around the cables', 'Thicker steel cables', 'A wall to block the wind'] },
        { q: 'How did the musicians feel about the fix?', options: ['Disappointed', 'Relieved', 'Angry enough to protest'] },
      ],
    },
    {
      id: 'garden', title: 'Three Sisters',
      text: 'Some farmers grow corn, beans and squash together in the same patch, a method sometimes called the three sisters. Each plant helps the others. The tall corn gives the beans a pole to climb. The beans add nitrogen to the soil, which feeds the corn and squash. The squash spreads wide, prickly leaves across the ground, shading out weeds and keeping the soil moist. Planted on its own, each crop needs more water, more fertiliser or more weeding. A gardener named Rosa tried the method in her backyard after a dry summer ruined her tomatoes. She says her biggest surprise was how little time she spent pulling weeds.',
      questions: [
        { q: 'What do the beans use the corn for?', options: ['A pole to climb', 'Shade from the sun', 'Protection from insects'] },
        { q: 'What do the squash leaves do?', options: ['Shade out weeds and keep soil moist', 'Add nitrogen to the soil', 'Hold up the corn'] },
        { q: 'Why did Rosa try the method?', options: ['A dry summer ruined her tomatoes', 'Her neighbour asked her to', 'She wanted taller corn'] },
        { q: 'What surprised Rosa most?', options: ['How little weeding she had to do', 'How fast the corn grew', 'How many beans she picked'] },
      ],
    },
    {
      id: 'bus', title: 'Route 9',
      text: 'Dev drives the number 9 bus, which crosses the city from the hospital to the harbour. He has driven it for eleven years and knows most of his morning passengers by name. A few years ago he noticed an elderly man, Mr. Hale, missing for three days in a row. On the fourth day Dev mentioned it to the hospital stop\'s security guard, who checked and found that Mr. Hale had fallen at home and could not reach his phone. He recovered, and he now rides the 9 again every morning. The bus company later started a program encouraging drivers to report when regular passengers stop appearing. Dev says he only did what any neighbour would do.',
      questions: [
        { q: 'Where does the number 9 bus go?', options: ['From the hospital to the harbour', 'From the airport to the station', 'Around the city centre'] },
        { q: 'What did Dev notice?', options: ['A regular passenger was missing for days', 'The bus was running late', 'Someone left a phone on the bus'] },
        { q: 'What had happened to Mr. Hale?', options: ['He had fallen at home', 'He had moved away', 'He had started driving'] },
        { q: 'What did the bus company do afterwards?', options: ['Started a program for drivers to report missing regulars', 'Gave Dev a new route', 'Added more buses to Route 9'] },
      ],
    },
    {
      id: 'ice', title: 'Why Ice Floats',
      text: 'Most substances get denser when they freeze, so their solid form sinks in the liquid. Water is unusual. As it cools toward freezing, its molecules arrange themselves into an open, six-sided pattern with lots of space inside. That makes ice less dense than liquid water, so it floats. This matters enormously for life in lakes. In winter, ice forms on the surface and acts like a lid, slowing further heat loss. The water below stays liquid, and fish survive under the ice. If ice sank, lakes in cold places could freeze from the bottom up, and many would stay solid for much of the year.',
      questions: [
        { q: 'What happens to most substances when they freeze?', options: ['They become denser and sink', 'They become lighter and float', 'They turn into gas'] },
        { q: 'Why is ice less dense than liquid water?', options: ['Its molecules form an open pattern with space inside', 'It contains trapped air from the wind', 'It is colder than the water'] },
        { q: 'How does surface ice help fish?', options: ['It acts like a lid and slows heat loss', 'It gives them food', 'It lets more sunlight in'] },
        { q: 'What might happen if ice sank?', options: ['Lakes could freeze from the bottom up', 'Lakes would never freeze', 'Fish would swim faster'] },
      ],
    },
    {
      id: 'violin', title: 'Ten Minutes a Day',
      text: 'At forty-five, Priya decided to learn the violin. She had no musical background, a full-time job and two children, so she expected to quit within a month. A teacher gave her one piece of advice: practise for ten minutes every single day, and stop even if it is going well. Priya thought ten minutes sounded too small to matter, but she followed it. On busy days she practised in the car before work. After a year she could play simple folk tunes with her daughter on piano. She says the short sessions worked because she never dreaded them, and stopping early left her wanting to come back the next day.',
      questions: [
        { q: 'How old was Priya when she started?', options: ['Forty-five', 'Twenty-five', 'Fifty-four'] },
        { q: 'What was the teacher\'s advice?', options: ['Ten minutes every day, stopping even when it goes well', 'Practise for an hour on weekends', 'Only practise when you feel like it'] },
        { q: 'Where did she sometimes practise?', options: ['In the car before work', 'At her office desk', 'In a park'] },
        { q: 'Why does Priya think the method worked?', options: ['She never dreaded the short sessions', 'Her teacher checked on her daily', 'She had a lot of free time'] },
      ],
    },
    {
      id: 'tunnel', title: 'Digging From Both Ends',
      text: 'When engineers build a long tunnel through a mountain, they often start digging from both sides at once and meet in the middle. This halves the time, but it means the two teams must be extremely precise. Before digging, surveyors measure the mountain and set fixed points on each side. As the tunnel advances, lasers and satellite readings keep each team on course. On one famous railway tunnel, the two halves met after several years of work and were off by only a few centimetres. The workers celebrated by passing a small object through the final gap, a tradition in many tunnel projects.',
      questions: [
        { q: 'Why dig from both sides?', options: ['It halves the time', 'It is cheaper to use one machine', 'Mountains are softer in the middle'] },
        { q: 'What keeps each team on course?', options: ['Lasers and satellite readings', 'Following the river', 'Listening for the other team'] },
        { q: 'How far apart were the two halves when they met?', options: ['Only a few centimetres', 'About a metre', 'Exactly zero'] },
        { q: 'How did workers celebrate?', options: ['By passing a small object through the final gap', 'By ringing a bell', 'By planting a tree'] },
      ],
    },
    {
      id: 'cafe', title: 'The Repair Café',
      text: 'On the first Saturday of every month, a church hall in Millbrook becomes a repair café. Volunteers with skills in sewing, electronics and woodwork sit at tables, and anyone can bring something broken. The rule is that the owner must stay and watch, and ideally help, so they learn how to fix it next time. Last month the volunteers mended a lamp, a torn backpack, a wobbly chair and a forty-year-old radio that had belonged to a woman\'s father. Not everything can be saved. About one item in four turns out to be beyond repair, but organisers say even then people leave knowing why it broke.',
      questions: [
        { q: 'When does the repair café happen?', options: ['The first Saturday of every month', 'Every Sunday', 'Once a year'] },
        { q: 'What must owners do?', options: ['Stay, watch and ideally help', 'Pay for the parts in advance', 'Leave the item for a week'] },
        { q: 'How many items turn out to be beyond repair?', options: ['About one in four', 'About half', 'Almost none'] },
        { q: 'What do people gain even when an item can\'t be fixed?', options: ['They learn why it broke', 'A free replacement', 'Their money back'] },
      ],
    },
    {
      id: 'birds', title: 'Counting Birds',
      text: 'Each winter, thousands of volunteers spend a weekend counting the birds that visit their gardens. They watch for one hour, write down the highest number of each kind they see at one time, and send in the results. Counting the highest number at once, rather than adding up every sighting, stops the same bird being counted twice when it flies off and returns. Scientists combine the results to see which species are rising or falling over the years. One finding surprised them: a small bird that used to be common had dropped sharply, while a larger, noisier bird that once lived mainly in the countryside had moved into towns.',
      questions: [
        { q: 'How long do volunteers watch for?', options: ['One hour', 'One whole day', 'Ten minutes'] },
        { q: 'Why count only the highest number seen at one time?', options: ['To avoid counting the same bird twice', 'Because it is quicker to write', 'Because scientists only want rare birds'] },
        { q: 'What do scientists use the results for?', options: ['Seeing which species are rising or falling', 'Choosing the best gardens', 'Naming new species'] },
        { q: 'What surprised the scientists?', options: ['A common small bird dropped while a larger bird moved into towns', 'Every species was increasing', 'No birds were seen in towns'] },
      ],
    },
    {
      id: 'stairs', title: 'The Stairs Experiment',
      text: 'An office building had both a lift and a staircase, but almost everyone took the lift. The building manager, Kofi, tried putting up signs about the health benefits of stairs. Nothing changed. Then he tried something different. He had the stairwell painted bright colours, added good lighting and hung photographs taken by staff. He also slowed the lift doors so they took a few seconds longer to close. Within two months, the number of people taking the stairs had more than doubled. Kofi concluded that people did not need more information. They needed the easier, more pleasant choice to be the healthy one.',
      questions: [
        { q: 'What was Kofi\'s first attempt?', options: ['Signs about the health benefits', 'Closing the lift', 'Paying people to use the stairs'] },
        { q: 'What did Kofi change about the lift?', options: ['Its doors closed more slowly', 'It stopped on fewer floors', 'It was painted bright colours'] },
        { q: 'What happened within two months?', options: ['Stair use more than doubled', 'Stair use stayed the same', 'The lift was removed'] },
        { q: 'What was Kofi\'s conclusion?', options: ['Make the healthy choice the easier, nicer one', 'People need more health information', 'Signs work better than paint'] },
      ],
    },
    {
      id: 'desert', title: 'Fog Catchers',
      text: 'In a dry coastal region where it almost never rains, villagers have found another source of water: fog. Each morning, thick fog rolls in from the ocean. The villagers stretch large nets of fine mesh between poles on the hillsides. As the fog passes through, tiny droplets stick to the mesh, join together and run down into gutters and then into tanks. On a good day, one large net can collect several hundred litres. The water is used for drinking, cooking and small vegetable gardens. The nets cost little to build, but they must be repaired often, because strong winds tear the mesh.',
      questions: [
        { q: 'Where does the water come from?', options: ['Morning fog from the ocean', 'Underground wells', 'Melting snow'] },
        { q: 'How does the water reach the tanks?', options: ['Droplets join on the mesh and run into gutters', 'Villagers carry it in buckets', 'It is pumped up from the sea'] },
        { q: 'How much can one large net collect on a good day?', options: ['Several hundred litres', 'A few cups', 'Several million litres'] },
        { q: 'What is the main drawback of the nets?', options: ['Wind tears them, so they need frequent repair', 'They are very expensive', 'They make the water salty'] },
      ],
    },
    {
      id: 'museum', title: 'The Mislabelled Painting',
      text: 'For sixty years a small painting of a harbour hung in a museum corner, labelled as the work of an unknown artist. A student volunteer named Jun was cleaning the frame when she noticed faint writing on the back of the canvas. Under a special light it showed a name and a date. Experts compared the brushwork with other paintings and agreed it was an early work by a well-known local artist, painted before she became famous. The painting was moved to the main hall. Jun now works at the museum full time, and the old label hangs next to the new one as a reminder to look closely at everything.',
      questions: [
        { q: 'How long was the painting labelled as unknown?', options: ['Sixty years', 'Six years', 'Sixteen years'] },
        { q: 'What did Jun find?', options: ['Faint writing on the back of the canvas', 'A second painting underneath', 'A letter inside the frame'] },
        { q: 'How did experts confirm who painted it?', options: ['They compared the brushwork with other paintings', 'They asked the artist\'s family', 'They found a receipt'] },
        { q: 'Why is the old label kept next to the new one?', options: ['As a reminder to look closely at everything', 'Because the museum could not remove it', 'To confuse visitors'] },
      ],
    },
    {
      id: 'memory', title: 'Walking Through a Memory Palace',
      text: 'Memory champions often use a technique called the memory palace. They imagine a place they know well, such as their home, and picture each item they want to remember at a different spot along a route. To remember a shopping list, you might imagine a giant egg cracked on your doormat, milk pouring down the stairs and bread stuck to the bathroom mirror. Later, you walk the route in your mind and collect each item. The method works because people are naturally good at remembering places and vivid, odd images. The stranger and more detailed the picture, the more likely it is to stick.',
      questions: [
        { q: 'What place do people usually imagine?', options: ['A place they know well, like their home', 'A palace they have never seen', 'A random city'] },
        { q: 'In the example, where is the bread?', options: ['Stuck to the bathroom mirror', 'On the doormat', 'Pouring down the stairs'] },
        { q: 'Why does the method work?', options: ['People are good at remembering places and odd images', 'It repeats the list many times', 'It uses fewer items'] },
        { q: 'Which images stick best?', options: ['Strange and detailed ones', 'Plain and simple ones', 'Small and quiet ones'] },
      ],
    },
  ],

  // Look-alike word sets for Word Flash, grouped by difficulty.
  wordSets: {
    short: [
      ['form', 'from', 'foam', 'farm'], ['cat', 'cot', 'cut', 'act'], ['bat', 'bet', 'bit', 'but'], ['pan', 'pin', 'pen', 'pun'],
      ['ten', 'tan', 'tin', 'ton'], ['mail', 'nail', 'mall', 'maul'], ['dog', 'dig', 'dug', 'god'], ['rat', 'art', 'tar', 'rot'],
      ['sing', 'sign', 'sang', 'snug'], ['lime', 'line', 'like', 'life'], ['hope', 'hose', 'home', 'hole'], ['card', 'cord', 'curd', 'care'],
      ['stop', 'spot', 'pots', 'tops'], ['rain', 'ruin', 'rein', 'grin'], ['weak', 'wake', 'week', 'woke'], ['fist', 'fits', 'gift', 'list'],
      ['mole', 'mile', 'male', 'mule'], ['read', 'dear', 'dare', 'bead'], ['slip', 'lips', 'slap', 'clip'], ['was', 'saw', 'sew', 'wax'],
      ['on', 'no', 'an', 'in'], ['ram', 'arm', 'mar', 'rim'], ['net', 'ten', 'nut', 'not'], ['pal', 'lap', 'pail', 'plea'],
    ],
    medium: [
      ['house', 'horse', 'hoarse', 'mouse'], ['trail', 'trial', 'trait', 'train'], ['silent', 'listen', 'tinsel', 'enlist'],
      ['plane', 'plant', 'panel', 'place'], ['stare', 'start', 'tears', 'steer'], ['bread', 'beard', 'break', 'broad'],
      ['cloud', 'could', 'clout', 'cloth'], ['diary', 'dairy', 'daily', 'dirty'], ['angel', 'angle', 'ankle', 'anger'],
      ['quiet', 'quite', 'quilt', 'quote'], ['spare', 'spear', 'pears', 'share'], ['heart', 'earth', 'hater', 'heard'],
      ['fried', 'fired', 'fiend', 'friend'], ['united', 'untied', 'unite', 'untidy'], ['course', 'coarse', 'source', 'curse'],
      ['stripe', 'strip', 'tripe', 'spite'], ['thread', 'threat', 'throat', 'thrash'],
      ['bridge', 'bride', 'bridle', 'abridge'], ['marine', 'remain', 'airmen', 'marina'], ['petal', 'plate', 'pleat', 'leapt'],
    ],
    long: [
      ['through', 'thorough', 'though', 'trough'], ['conversation', 'conservation', 'conversion', 'conservative'],
      ['statue', 'statute', 'stature', 'status'], ['compliment', 'complement', 'complaint', 'compartment'],
      ['accept', 'except', 'expect', 'aspect'], ['personal', 'personnel', 'persona', 'perusal'], ['descent', 'decent', 'dissent', 'descend'],
      ['elicit', 'illicit', 'explicit', 'solicit'], ['emigrate', 'immigrate', 'emanate', 'imitate'], ['breath', 'breathe', 'breadth', 'bereft'],
      ['quarter', 'quieter', 'quarrel', 'quartet'], ['material', 'maternal', 'materiel', 'marital'],
      ['preposition', 'proposition', 'presupposition', 'prescription'], ['deceased', 'diseased', 'decreased', 'deceived'],
      ['adverse', 'averse', 'adverts', 'advise'], ['cavalry', 'calvary', 'cavalier', 'carvery'], ['principle', 'principal', 'precipice', 'perpetual'],
      ['regiment', 'regimen', 'resentment', 'requirement'], ['ingenious', 'ingenuous', 'indigenous', 'ingredients'],
    ],
  },
};
