// What a cod should know about cod: the questions for Educational mode. All about the real fish.
// Every answer was checked against the source named with it. Before adding one, find it in a source as good as these, make sure that
// the other three are plainly wrong and not just less right, and leave out anything that sources disagree on. Never reorder or
// remove any: devices remember by number which they have asked. Add to the end.
export const SOURCES = {
  noaa: 'NOAA Fisheries, Atlantic cod: fisheries.noaa.gov/species/atlantic-cod',
  ages: 'NOAA Fisheries, age determination methods, Atlantic cod',
  fb: 'FishBase, Gadus morhua: fishbase.org/summary/69',
  fao: 'FAO / Torry Advisory Note 33, The cod: fao.org/3/x5911e/x5911e01.htm',
  adw: 'Animal Diversity Web, University of Michigan, Gadus morhua',
  ices: 'ICES FishMap, cod',
  mun: 'Memorial University of Newfoundland, Ocean Sciences: Atlantic cod',
  hew: 'Hew and others 1981, Canadian Journal of Zoology 59:2186 (antifreeze in Newfoundland cod)',
  star: 'Star and others 2011, Nature 477:207 (the cod genome)',
  harden: 'Harden Jones and Scholes 1985, Journal of Comparative Physiology B 155:319 (the swim bladder of cod)',
  ferter: 'Ferter and others 2015, ICES Journal of Marine Science (cod brought up quickly)',
  rowe: 'Rowe, MIT Sea Grant workshop on fish acoustics (drumming muscles of cod)',
  hawkins: 'Hawkins and Picciulin, importance of underwater sounds to gadoid fishes',
  nafo: 'Morrison, NAFO Scientific Council Studies 18 (development of cod larvae)',
  uib: 'University of Bergen, Dynamics of spawning migrations in Northeast Arctic cod, 2010',
  watch: 'BarentsWatch, Norwegian-Arctic cod',
  marine: 'Maine Department of Marine Resources, haddock',
  dne: 'Dictionary of Newfoundland English, and DCHP-3',
  fish: 'Wikipedia, Fish anatomy', wcod: 'Wikipedia, Cod', watl: 'Wikipedia, Atlantic cod', wars: 'Wikipedia, Cod Wars', stock: 'Wikipedia, Stockfish', sacred: 'Wikipedia, Sacred Cod',
  known: 'in any textbook or dictionary',
};
/** [what it is about, source, question, [the right answer, and three wrong ones], what to say afterwards] */
export const QUESTIONS = [
  // ---- the body, and what its parts are called
  ['body', 'fb', 'How many fins does a cod have along its back?', ['Three', 'One', 'Two', 'Seven'], 'Three dorsal fins, one behind the other, all rounded. Very few fish outside the cod family have three.'],
  ['body', 'adw', 'How many anal fins, underneath and behind the vent, does a cod have?', ['Two', 'None', 'One', 'Four'], 'Two. Three fins on top and two below is a quick way to spot a member of the cod family.'],
  ['body', 'noaa', 'What is the single whisker on a cod’s chin called?', ['A barbel', 'A gill raker', 'A keel', 'A spiracle'], 'It’s a barbel: a fleshy feeler that the cod trails along the sea bed to find food.'],
  ['body', 'fish', 'What is the bony cover over a cod’s gills called?', ['The operculum', 'The peduncle', 'The vomer', 'The barbel'], 'The operculum opens and shuts as the cod breathes, and protects the gills beneath.'],
  ['body', 'fish', 'What is the proper name for a tail fin?', ['The caudal fin', 'The pectoral fin', 'The dorsal fin', 'The pelvic fin'], 'Caudal comes from the Latin for tail. A cod’s is almost straight along its back edge.'],
  ['body', 'fish', 'What is the narrow part of a cod just in front of its tail fin called?', ['The caudal peduncle', 'The operculum', 'The lateral line', 'The isthmus'], 'The caudal peduncle: it joins the tail fin to the muscles that drive it.'],
  ['body', 'fish', 'What does the pale line along a cod’s side do?', ['Feels movement in the water', 'Stores up fat for the winter', 'Makes the slime on its skin', 'Takes in oxygen'], 'It is the lateral line, a row of sensors for vibrations and moving water. A cod’s curves up over the pectoral fin.'],
  ['body', 'marine', 'A cod and a haddock lie side by side. How can you tell which is which?', ['The haddock’s side line is black', 'The haddock has no tail fin', 'The haddock has four fins on its back', 'The haddock has scales and the cod has none'], 'A cod’s lateral line is pale and a haddock’s is black. The haddock also has a dark blotch on its shoulder.'],
  ['body', 'fao', 'Where are a cod’s pelvic fins?', ['Under its throat', 'Next to its tail', 'On top of its head', 'It doesn’t have any'], 'They sit at the throat, even further forward than the pectoral fins, which is unusual for a fish.'],
  ['body', 'fao', 'Where are a cod’s pectoral fins?', ['Just behind its gill covers', 'On its back, near the head', 'Under its tail', 'Either side of its chin'], 'One each side, just behind the gills. They are for steering, braking and hovering.'],
  ['body', 'fish', 'Which of a cod’s fins match your arms?', ['The pectoral fins', 'The dorsal fins', 'The caudal fin', 'The anal fins'], 'Pectoral fins and the front limbs of land animals come from the same part of a shared ancestor.'],
  ['body', 'fb', 'Which of a cod’s jaws sticks out further?', ['The upper one', 'The lower one', 'Neither, they are level', 'It changes with the season'], 'The upper jaw overhangs the lower: handy for something that feeds off the sea bed.'],
  ['body', 'fish', 'What is a cod’s swim bladder for?', ['Keeping it from sinking or floating up', 'Storing fresh water for it to drink', 'Digesting shells and other hard food', 'Holding its eggs until they hatch'], 'It is a bag of gas. With the right amount in it, a cod can hang in the water without effort.'],
  ['body', 'harden', 'How does a cod fill its swim bladder?', ['With gas from its own blood', 'By gulping air at the surface', 'By swallowing bubbles off seaweed', 'It is filled once, before hatching'], 'A cod’s swim bladder is sealed, with no way in from the throat. A gland moves gas into it from the blood.'],
  ['body', 'ferter', 'What happens inside a cod that is pulled up from deep water too fast?', ['Its swim bladder swells and may burst', 'Its bones go soft for a few hours', 'Its blood turns blue from the cold air', 'Its scales loosen and fall off'], 'Gas expands as the pressure drops, and a cod can’t burp it out. Scientists call the damage barotrauma.'],
  ['body', 'known', 'Where would you find a cod’s otoliths?', ['In its inner ears', 'In its stomach', 'In its gills', 'Under its tongue'], 'Otolith means ear stone. They help the cod to balance and to hear.'],
  ['body', 'ages', 'How do scientists work out how old a cod was?', ['By counting rings in its ear stones', 'By counting the spots on its back', 'By measuring the whisker on its chin', 'By weighing its liver'], 'Its ear stones grow a clear band and a white band every year, like the rings of a tree.'],
  ['body', 'fb', 'About how many bones are there in a cod’s backbone?', ['About 53', 'About 12', 'About 26', 'About 200'], 'Between 51 and 55 vertebrae. You have 33, and some of yours are joined together.'],
  ['body', 'fb', 'A perch has them in its fins, but a cod has none. What are they?', ['Spines', 'Rays', 'Skin', 'Muscles'], 'All of a cod’s fins are held up by soft, bendy rays. There isn’t one sharp spine in them.'],
  ['body', 'fao', 'What does a cod’s skin feel like?', ['Smooth, with small scales', 'Prickly, with little spikes', 'Bare, with no scales at all', 'Hard, with bony plates'], 'Cod do have scales, but they are small, and the skin feels smooth.'],
  ['body', 'fao', 'About how much of a cod’s length is its head?', ['A quarter', 'A twentieth', 'Half', 'Two thirds'], 'About a quarter, and very big cod can have even bigger heads for their size.'],
  ['body', 'known', 'How many main chambers does a cod’s heart have?', ['Two', 'One', 'Four', 'Six'], 'One atrium and one ventricle. Yours has four, since it also pumps blood round your lungs.'],
  ['body', 'fish', 'What does a cod use its nostrils for?', ['Smelling, but not breathing', 'Breathing, when at the surface', 'Squirting out extra salt', 'Blowing bubbles'], 'They are little pits that don’t lead to its mouth or throat. All its breathing is done with gills.'],
  ['body', 'fish', 'What do the pyloric caeca, small pouches on a cod’s gut, help it to do?', ['Take in food', 'Make sounds', 'See in the dark', 'Store air'], 'They give the gut more surface, so that it can absorb more from each meal.'],
  ['body', 'fao', 'Where does a cod keep most of its fat?', ['In its liver', 'In its tail', 'Under its skin', 'In its cheeks'], 'More than half of a cod’s liver is fat, while its white flesh has almost none.'],
  ['body', 'fao', 'Can a cod change colour?', ['Yes, to suit the sea bed around it', 'No, it stays as it hatched', 'Yes, but only once it is dead', 'Only the males can'], 'Cod shift between olive, brown, grey, red and yellow, depending on where they live.'],
  ['body', 'adw', 'A cod is unusually red. What does that suggest?', ['It has been living among algae', 'It is more than twenty years old', 'It is just about to spawn', 'It has been in fresh water'], 'Cod in water with a lot of algae turn reddish or greenish. Over plain sand they are more often pale grey.'],
  ['body', 'adw', 'How do some cod live in sea water colder than 0 °C?', ['Antifreeze proteins in their blood', 'A thick layer of blubber', 'They bury themselves in warm mud', 'They stop their hearts until spring'], 'The proteins stick to tiny ice crystals and stop them growing.'],
  ['body', 'hew', 'When do Newfoundland cod have antifreeze in their blood?', ['Only in winter', 'Only in summer', 'Only on the day they hatch', 'Never'], 'It was found in their blood in the winter months and was gone in summer, when there is no ice about.'],
  ['body', 'star', 'What did scientists find when they first read the whole cod genome, in 2011?', ['Part of the usual immune system is missing', 'It is exactly the same as a haddock’s', 'It is the shortest of any animal on Earth', 'It has no genes for making eyes'], 'Cod have lost genes that other animals with a backbone and jaws use to fight germs, yet they stay healthy in the wild.'],
  // ---- from egg to old age
  ['life', 'noaa', 'How many eggs can a large female cod release in a season?', ['Several million', 'About fifty', 'A few hundred', 'About ten thousand'], 'Three to nine million for a large one. On average, only a couple need to survive to keep the numbers up.'],
  ['life', 'watl', 'How does a female cod release her eggs?', ['In batches, a few days apart', 'All in one go, in a minute', 'One a day, all through the year', 'One batch every other year'], 'Between about 5 and 20 batches, with 2 to 4 days in between.'],
  ['life', 'fao', 'How big is a cod’s egg?', ['About 1.5 mm across', 'About 1.5 cm across', 'About 5 cm across', 'As big as a hen’s egg'], 'About the size of a pinhead, and see-through.'],
  ['life', 'fao', 'Where do cod eggs go after they are released?', ['They float up towards the surface', 'They stick to rocks', 'They are buried in sand', 'The male carries them in his mouth'], 'They don’t stick to anything, or to each other. They drift near the surface until they hatch.'],
  ['life', 'adw', 'How long do cod eggs usually take to hatch?', ['Two to three weeks', 'About one hour', 'About six months', 'A little over a year'], 'About 14 days at 6 °C.'],
  ['life', 'fao', 'What does colder water do to cod eggs?', ['They take longer to hatch', 'They hatch sooner', 'They all turn bright blue', 'They grow a second shell'], 'At 6 °C they can hatch in about two weeks. Near freezing they take about 40 days.'],
  ['life', 'nafo', 'About how long is a cod that has just hatched?', ['5 mm', '5 cm', '15 cm', '30 cm'], 'Only 3 to 5 mm: shorter than a grain of rice.'],
  ['life', 'nafo', 'What does a newly hatched cod live on?', ['Yolk that it carries with it', 'Milk made by its mother', 'Grains of sand', 'The shell of its own egg'], 'It has a yolk sac under its belly, which lasts for the first few days.'],
  ['life', 'nafo', 'What can’t a cod do when it has just hatched?', ['Eat: its mouth isn’t open yet', 'Wriggle: its tail comes later', 'Grow: it has to rest first', 'Float: it sinks like a stone'], 'Its mouth opens within a day or so, and it starts to feed at about five days old.'],
  ['life', 'fao', 'How does a baby cod get about in its first weeks?', ['It drifts with the currents', 'It rides on its mother', 'It walks along the bottom', 'It clings to seals'], 'It is plankton: animals and plants too small or weak to swim against the current.'],
  ['life', 'fb', 'When do young cod move down to live near the sea bed?', ['After two or three months', 'On the day they hatch', 'When they are ten years old', 'Never'], 'Until then they drift near the surface. They go down at about 2.5 months old, a few centimetres long.'],
  ['life', 'watl', 'Where do young cod hide from things that would eat them?', ['Among cobbles, kelp and seagrass', 'In open water, far from anything', 'In the mouths of whales', 'Up rivers and in lakes'], 'Small cod do much better where there are gaps and plants to dart into.'],
  ['life', 'watl', 'At what age do cod first breed?', ['Between two and eight', 'In their first month', 'At about fifteen', 'At about forty'], 'It depends where they live. Cod in warmer water grow faster and start sooner.'],
  ['life', 'fb', 'What is about the greatest age recorded for a cod?', ['25 years', '4 years', '60 years', '150 years'], 'About 25. Few live that long now, since most are caught much younger.'],
  ['life', 'known', 'What are a female cod’s eggs called while they are still inside her?', ['Roe', 'Milt', 'Spat', 'Krill'], 'Roe, or hard roe. In many countries it is eaten, fresh, smoked or salted.'],
  ['life', 'known', 'What is a male cod’s milt?', ['The fluid that fertilises the eggs', 'The slime that covers its skin', 'Its very first set of teeth', 'The oil from inside its liver'], 'Milt, also called soft roe, is released into the water next to the eggs.'],
  ['life', 'rowe', 'How does a cod make its deep grunting sound?', ['With muscles that drum on its swim bladder', 'By grinding the teeth in its throat', 'By clapping its gill covers together', 'By rubbing its fins against each other'], 'The drumming muscles are fixed to the swim bladder, which works like the skin of a drum.'],
  ['life', 'rowe', 'Which cod do the grunting in the spawning season?', ['The males', 'The females', 'The newly hatched', 'None, they are silent'], 'Females can grunt too, but at spawning time it seems to be only males: to court, and to warn off rivals.'],
  ['life', 'adw', 'What does a male cod hold on to a female with when they spawn?', ['His pelvic fins', 'His teeth', 'His tail', 'His barbel'], 'He swims upside down beneath her and clasps her with his pelvic fins.'],
  ['life', 'watl', 'How do cod choose a mate?', ['Males gather and compete, and females choose', 'They pair up when young, and stay together', 'The biggest cod in the shoal picks for all', 'They swim up rivers and meet two by two'], 'It works rather like the gatherings of grouse on a moor, which are called leks.'],
  ['life', 'adw', 'How long do cod look after their young?', ['They don’t', 'For a week', 'For a year', 'Until they can breed'], 'Once the eggs are in the water, they are on their own. That is one reason why there are so many.'],
  ['life', 'adw', 'When do most cod spawn?', ['In winter and spring', 'At midsummer', 'In early autumn', 'Only in leap years'], 'The young then hatch as the spring plankton blooms.'],
  ['life', 'adw', 'How often does a grown cod spawn?', ['Every year', 'Once, and then it dies', 'Every ten years', 'Every week'], 'Unlike Pacific salmon, a cod comes back to do it year after year.'],
  ['life', 'fb', 'Why are big, old female cod so valuable to a shoal?', ['They lay more eggs, and larger ones', 'They guard everybody’s eggs', 'They teach the young ones to hunt', 'They eat less than the others'], 'A 5 kg female may lay 2.5 million eggs, and one of 34 kg was found with 9 million.'],
  // ---- senses, food and enemies
  ['senses', 'mun', 'A cod has taste buds in its mouth. Where else?', ['On its chin whisker and pelvic fins', 'On its tail fin and gill covers', 'All along its back', 'Nowhere else'], 'It can taste a clam in the sand by touching it, before it takes a bite.'],
  ['senses', 'hawkins', 'What sort of sounds do cod hear best?', ['Low ones, like a bass drum', 'High ones, like a whistle', 'Ultrasound, like bats', 'None, they are deaf'], 'They are most sensitive between about 30 and 500 hertz, which is also where their own grunts are.'],
  ['senses', 'watl', 'How does a cod’s diet change as it grows?', ['From small crustaceans to mostly fish', 'From mostly fish to seaweed', 'From crabs to nothing but plankton', 'It eats the same all its life'], 'Little cod live on things like shrimps. Big ones hunt herring, capelin and sand eels.'],
  ['senses', 'fao', 'Which of these will a cod eat?', ['Smaller cod', 'Coconuts', 'Penguins', 'Polar bears'], 'Cod are cannibals. In some places, young cod are a good part of what the big ones eat.'],
  ['senses', 'known', 'Capelin are one of a cod’s favourite foods. What are they?', ['Small silvery fish', 'Hermit crabs', 'A kind of seaweed', 'Giant squid'], 'Capelin live in huge shoals in cold northern water. Where they go, cod follow.'],
  ['senses', 'known', 'Copepods are among a baby cod’s first meals. What are they?', ['Tiny crustaceans', 'Small snails', 'Fish eggs', 'Bacteria'], 'They are relatives of crabs and shrimps, mostly a millimetre or two long, and there are vast numbers of them.'],
  ['senses', 'fb', 'When do cod mostly feed?', ['At dawn and dusk', 'At noon', 'Only at full moon', 'Only in the rain'], 'They hunt in the half light, for animals on the bottom and for other fish.'],
  ['senses', 'fb', 'What does a shoal of cod tend to do at night?', ['Spread out', 'Bunch up tighter', 'Go ashore', 'Swim in circles'], 'By day they school well above the bottom, and at night they scatter to feed.'],
  ['senses', 'adw', 'Which of these eats large numbers of cod in the north-west Atlantic?', ['The harp seal', 'The emperor penguin', 'The manatee', 'The marine iguana'], 'Harp seals, harbour seals and sharks all eat cod.'],
  ['senses', 'adw', 'Which part of a cod’s menu lives inside a shell?', ['Clams and mussels', 'Squid', 'Herring', 'Comb jellies'], 'Cod take clams and mussels off the bottom, along with worms, brittle stars and sea cucumbers.'],
  // ---- where they live
  ['home', 'fb', 'Which ocean does the cod Gadus morhua come from?', ['The North Atlantic', 'The Indian Ocean', 'The South Pacific', 'The Southern Ocean'], 'From North Carolina and the Bay of Biscay up to the Arctic.'],
  ['home', 'fao', 'Cod are demersal fish. What does that mean?', ['They live near the bottom', 'They live near the surface', 'They live in fresh water', 'They glow in the dark'], 'The opposite is pelagic: living in open water, as herring and tuna do.'],
  ['home', 'fb', 'How deep can Atlantic cod be found?', ['Down to about 600 metres', 'Down to about 6 metres', 'Down to about 6,000 metres', 'Only in rock pools'], 'Most live between the shore and a few hundred metres, on the continental shelf.'],
  ['home', 'adw', 'What water temperature do cod like?', ['About 2 to 11 °C', 'About 18 to 22 °C', 'About 26 to 30 °C', 'Over 40 °C'], 'Cod are cold-water fish. A heated swimming pool, at 28 °C, would be far too hot.'],
  ['home', 'noaa', 'How far south do cod live along the coast of North America?', ['To North Carolina', 'To the Florida Keys', 'To Brazil', 'To Cape Horn'], 'Cape Hatteras, in North Carolina, is about the limit.'],
  ['home', 'watl', 'Which sea, much less salty than the ocean, has cod of its own?', ['The Baltic', 'The Dead Sea', 'The Red Sea', 'The Caribbean'], 'The Baltic has at least two populations, which spawn on either side of the island of Bornholm.'],
  ['home', 'watch', 'Cod from the Barents Sea make a long journey each winter to spawn. Where?', ['Off the coast of Norway', 'Off the coast of Portugal', 'Off the Florida Keys', 'Off the coast of Japan'], 'Above all round the Lofoten islands, where people have fished for them since before the Vikings.'],
  ['home', 'uib', 'How do the young of those cod get back up to the Barents Sea?', ['Currents carry them north', 'Their parents lead them', 'They follow whales', 'They swim up rivers'], 'The eggs and larvae drift north along the coast of Norway for hundreds of kilometres.'],
  ['home', 'fao', 'Which sort of sea bed do cod like least?', ['Soft mud', 'Rock', 'Gravel', 'Sand'], 'They like it rocky, pebbly, sandy or gravelly, and are seldom found over mud.'],
  ['home', 'noaa', 'How did Cape Cod get its name?', ['Explorers named it after the fish', 'From the air, it looks like a cod', 'It was found by a Captain Cod', 'Cod was a local word for sandy'], 'The sea there was full of them. It has been called that since 1602.'],
  // ---- relatives
  ['kin', 'fb', 'What is the Atlantic cod’s scientific name?', ['Gadus morhua', 'Salmo salar', 'Thunnus thynnus', 'Cyprinus carpio'], 'The others are the Atlantic salmon, the Atlantic bluefin tuna and the common carp.'],
  ['kin', 'wcod', 'Which of these is in the same family as cod?', ['Whiting', 'Mackerel', 'Plaice', 'Sea bass'], 'The family is the Gadidae, with haddock, whiting, pollock and others.'],
  ['kin', 'known', 'The Pacific cod is called Gadus macrocephalus. What does macrocephalus mean?', ['Big head', 'Long tail', 'White belly', 'Cold blood'], 'From the Greek for large and head.'],
  ['kin', 'wcod', 'Which fish belongs to the genus Gadus, although nobody calls it cod?', ['Alaska pollock', 'Atlantic salmon', 'Halibut', 'Hake'], 'Gadus chalcogrammus. It is caught in huge amounts, and much of it ends up in fish fingers.'],
  ['kin', 'wcod', 'Which of these isn’t really a cod?', ['The lingcod', 'The Atlantic cod', 'The Pacific cod', 'The Greenland cod'], 'The lingcod belongs to another order of fish altogether, and isn’t a ling either.'],
  ['kin', 'known', 'Where does the Murray cod live?', ['In rivers in Australia', 'Under Arctic ice', 'In the Amazon', 'In the North Sea'], 'It is a large freshwater fish, and no relation of the cod in the sea.'],
  ['kin', 'marine', 'Which relative of the cod has a dark mark on each shoulder, called the devil’s thumbprint?', ['The haddock', 'The Pacific cod', 'The whiting', 'The ling'], 'One story says that the devil tried to grab one. Another gives the credit to Saint Peter.'],
  ['kin', 'ices', 'Who gave the cod its scientific name, in 1758?', ['Carl Linnaeus', 'Charles Darwin', 'Isaac Newton', 'Captain Cook'], 'Linnaeus, a Swede, started the system of two-part names that is still used for every living thing.'],
  ['kin', 'fao', 'What is a small cod called?', ['A codling', 'A codlet', 'A fry-up', 'A cygnet'], 'And in British ports a middling one, between a codling and a cod, was a sprag.'],
  // ---- cod and people
  ['history', 'wars', 'Which two countries were on opposite sides in the Cod Wars?', ['Iceland and the United Kingdom', 'Norway and the Soviet Union', 'Canada and the United States', 'Spain and Portugal'], 'There were three between 1958 and 1976, over who could fish round Iceland.'],
  ['history', 'wars', 'How far out from its coast did Iceland control fishing when the last Cod War ended?', ['200 nautical miles', '2 nautical miles', '20 nautical miles', '2,000 nautical miles'], 'Before the first one it was 4. Since then, 200 has become the standard for countries all over the world.'],
  ['history', 'wars', 'What did Iceland’s coast guard use against foreign trawlers in the Cod Wars?', ['Cutters that sliced their nets free', 'Seals trained to frighten fish', 'Submarines with loudspeakers', 'Magnets to steer them off course'], 'The cutter was towed across the trawl wires. The patrol ship Ægir was the first to use it, in 1972.'],
  ['history', 'wcod', 'What did Canada do about its northern cod in 1992?', ['Banned fishing for them', 'Moved them to the Pacific', 'Made them the national animal', 'Sold them to Iceland'], 'There were so few left that fishing was stopped, and about 19,000 people in Newfoundland lost their work.'],
  ['history', 'sacred', 'A carved fish called the Sacred Cod hangs in a government building. Which?', ['The Massachusetts State House', 'The White House', 'The Houses of Parliament in London', 'The Canadian Parliament'], 'It has hung in Boston since 1784, as a reminder of what the state’s wealth was built on.'],
  ['history', 'sacred', 'What is the Sacred Cod of Massachusetts made of?', ['Wood', 'Gold', 'A real cod, stuffed', 'Marble'], 'It is carved from solid wood, painted, almost 5 feet long and weighs about 80 pounds.'],
  ['history', 'sacred', 'Who stole the Sacred Cod in 1933?', ['Harvard students', 'A pirate crew', 'A hungry senator', 'British spies'], 'They were from a joke magazine. Police dragged the river for it, and it was back after about three days.'],
  ['history', 'fb', 'How heavy was the heaviest cod on record?', ['About 96 kg', 'About 9 kg', 'About 30 kg', 'About 400 kg'], 'About 211 pounds, as much as a large man. Most that are caught now weigh a few kilos.'],
  ['history', 'fb', 'How long can the very largest cod grow?', ['About 2 metres', 'About 40 cm', 'About 5 metres', 'About 9 metres'], 'About as long as a tall person. One metre is already a big cod.'],
  ['history', 'stock', 'In what form did the Vikings trade cod?', ['Dried in the wind', 'Packed in ice', 'In tins', 'Alive, in barrels'], 'Dried cod keeps for years and weighs little, which makes it good for long voyages.'],
  ['history', 'wcod', 'Which port was the heart of the medieval trade in dried cod?', ['Bergen, in Norway', 'Venice, in Italy', 'Athens, in Greece', 'Cairo, in Egypt'], 'German merchants of the Hanseatic League ran it from there.'],
  ['history', 'known', 'In the word codpiece, what does cod mean?', ['A bag', 'A fish', 'A king', 'A button'], 'It is an old English word for a bag, and nothing to do with the fish, as far as anybody knows.'],
  // ---- cod as food, and in other languages
  ['food', 'stock', 'What is stockfish?', ['Cod dried in cold air, with no salt', 'Cod boiled in stock, with carrots', 'Cod kept alive in a tank until sold', 'Cod smoked over oak'], 'It hangs on wooden racks from February to May and loses about 80% of its water.'],
  ['food', 'stock', 'Klippfisk is dried cod, like stockfish. What is the difference?', ['It is salted first', 'It is smoked first', 'It is fried first', 'It is dyed red'], 'Salt was costly in the north, so salting cod only became common in the 17th century.'],
  ['food', 'known', 'Bacalhau is the word for cod in which language?', ['Portuguese', 'Finnish', 'Japanese', 'Welsh'], 'Portugal is famous for its salt cod, although there are no cod in the sea there.'],
  ['food', 'ices', 'You order torsk in Denmark. What do you get?', ['Cod', 'Eel', 'Crab', 'Reindeer'], 'It is torsk in Danish, Norwegian and Swedish, and þorskur in Icelandic.'],
  ['food', 'dne', 'Fried cod tongues are a treat in Newfoundland. What are they really?', ['Muscle from the throat', 'Tongues, just as it says', 'The liver', 'Slices of tail'], 'They are a small, jelly-like piece of meat from the throat.'],
  ['food', 'dne', 'Newfoundlanders also eat cod sounds. What are they?', ['Swim bladders', 'Ear stones', 'Gill covers', 'Eyes'], 'Sound is an old word for a swim bladder, and has nothing to do with noise. They were salted to keep them.'],
  ['food', 'wcod', 'Which vitamins is cod liver oil known for?', ['A and D', 'C and K', 'Only C', 'It has none'], 'Children were once given a spoonful a day against rickets, which comes from too little vitamin D.'],
  ['food', 'wcod', 'What is scrod, on a menu in Boston?', ['Young cod or haddock', 'A thick clam soup', 'The head of a cod', 'A kind of potato'], 'Nobody is sure where the word comes from.'],
  ['food', 'stock', 'Lutefisk is made from dried cod in Norway. What is it soaked in?', ['Lye', 'Honey', 'Vinegar', 'Coffee'], 'Lye is strongly alkaline and turns the fish to jelly. It is then soaked in water for days, to make it safe to eat.'],
  ['food', 'uib', 'Norwegians call the cod that come to the coast to spawn skrei. What is that word about?', ['Wandering', 'Thunder', 'Silver', 'Hunger'], 'It comes from an old word for moving or travelling: the wanderer.'],
];
export const EACH = 3; // questions for each life
export const THINK = 15, READ = 8; // seconds to answer each, and to read what we say about it before the next one comes by itself
export const LESSON = EACH * (THINK + READ) + 5; // and after this long you are back in the water, finished or not
/** The next ones to ask: about different things, and none that has been asked before, until all have been. asked: numbers, oldest
 *  first. It is changed: put away what it says. */
export function deal(asked, random = Math.random) {
  const out = [];
  while (out.length < EACH) {
    let left = QUESTIONS.map((_, i) => i).filter((i) => !asked.includes(i));
    if (!left.length) { asked.splice(0, asked.length - EACH * 4); left = QUESTIONS.map((_, i) => i).filter((i) => !asked.includes(i)); } // all over again, but not the last few
    const other = left.filter((i) => !out.some((j) => QUESTIONS[j][0] === QUESTIONS[i][0])), from = other.length ? other : left;
    // More often from whatever there is most left of, so that they don't run out of variety at the end.
    const i = from[Math.floor(random() * from.length)];
    out.push(i);
    asked.push(i);
  }
  return out;
}
/** How many are right: answers as [question, which answer as listed above]. Believes nothing: it comes over the network. */
export function mark(answers) {
  if (!Array.isArray(answers)) return 0;
  const seen = new Set();
  return answers.slice(0, EACH).filter((a) => Array.isArray(a) && Number.isInteger(a[0]) && QUESTIONS[a[0]] && !seen.has(a[0]) && seen.add(a[0]) && a[1] === 0).length;
}
