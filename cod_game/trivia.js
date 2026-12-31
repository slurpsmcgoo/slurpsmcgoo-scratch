// What a cod should know about cod: the questions for Cod School. All about the real fish.
// Every answer was checked against the source named with it. Before adding one, find it in a source as good as these, make sure that
// the other three are plainly wrong and not just less right, but that somebody might believe them: no jokes, and leave out anything that sources disagree on. Never reorder or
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
  oto: 'NOAA Fisheries, age and growth: fisheries.noaa.gov/national/science-data/age-growth', fishing: 'Wikipedia, Cod fisheries',
  known: 'in any textbook or dictionary',
};
/** [what it is about, source, question, [the right answer, and three wrong ones], what to say afterwards] */
export const QUESTIONS = [
  // ---- the body, and what its parts are called
  ['body', 'fb', 'How many fins does a cod have along its back?', ['Three', 'One', 'Two', 'Four'], 'Three dorsal fins, one behind the other, all rounded. Very few fish outside the cod family have three.'],
  ['body', 'adw', 'How many anal fins, underneath and behind the vent, does a cod have?', ['Two', 'One', 'Three', 'Four'], 'Two. Three fins on top and two below is a quick way to spot a member of the cod family.'],
  ['body', 'noaa', 'What is the single whisker on a cod’s chin called?', ['A barbel', 'A gill raker', 'A keel', 'A spiracle'], 'It’s a barbel: a fleshy feeler that the cod trails along the sea bed to find food.'],
  ['body', 'fish', 'What is the bony cover over a cod’s gills called?', ['The operculum', 'The peduncle', 'The vomer', 'The barbel'], 'The operculum opens and shuts as the cod breathes, and protects the gills beneath.'],
  ['body', 'fish', 'What is the proper name for a tail fin?', ['The caudal fin', 'The pectoral fin', 'The dorsal fin', 'The pelvic fin'], 'Caudal comes from the Latin for tail. A cod’s is almost straight along its back edge.'],
  ['body', 'fish', 'What is the narrow part of a cod just in front of its tail fin called?', ['The caudal peduncle', 'The operculum', 'The lateral line', 'The isthmus'], 'The caudal peduncle: it joins the tail fin to the muscles that drive it.'],
  ['body', 'fish', 'What does the pale line along a cod’s side do?', ['Feels movement in the water', 'Stores up fat for the winter', 'Makes the slime on its skin', 'Takes in oxygen'], 'It is the lateral line, a row of sensors for vibrations and moving water. A cod’s curves up over the pectoral fin.'],
  ['body', 'marine', 'A cod and a haddock lie side by side. How can you tell which is which?', ['The haddock’s side line is black', 'The haddock has no chin whisker', 'The haddock has only two back fins', 'The haddock has no scales'], 'A cod’s lateral line is pale and a haddock’s is black. The haddock also has a dark blotch on its shoulder.'],
  ['body', 'fao', 'Where are a cod’s pelvic fins?', ['Under its throat', 'Just in front of its tail', 'Behind its vent', 'High up on its sides'], 'They sit at the throat, even further forward than the pectoral fins, which is unusual for a fish.'],
  ['body', 'fao', 'Where are a cod’s pectoral fins?', ['Just behind its gill covers', 'On its back, behind the head', 'Just in front of its tail', 'Under its chin'], 'One each side, just behind the gills. They are for steering, braking and hovering.'],
  ['body', 'fish', 'Which of a cod’s fins match your arms?', ['The pectoral fins', 'The dorsal fins', 'The caudal fin', 'The anal fins'], 'Pectoral fins and the front limbs of land animals come from the same part of a shared ancestor.'],
  ['body', 'fb', 'Which of a cod’s jaws sticks out further?', ['The upper one', 'The lower one', 'Neither: they are level', 'It differs from cod to cod'], 'The upper jaw overhangs the lower: handy for something that feeds off the sea bed.'],
  ['body', 'fish', 'What is a cod’s swim bladder for?', ['Keeping it from sinking or floating up', 'Filtering salt out of its blood', 'Digesting shells and other hard food', 'Holding its eggs until they hatch'], 'It is a bag of gas. With the right amount in it, a cod can hang in the water without effort.'],
  ['body', 'harden', 'How does a cod fill its swim bladder?', ['With gas from its own blood', 'By gulping air at the surface', 'With gas from the food in its gut', 'It is filled once, before hatching'], 'A cod’s swim bladder is sealed, with no way in from the throat. A gland moves gas into it from the blood.'],
  ['body', 'ferter', 'What happens inside a cod that is pulled up from deep water too fast?', ['Its swim bladder swells and may burst', 'Its bones crack under the strain', 'Its scales loosen and fall off', 'Its liver turns to liquid'], 'Gas expands as the pressure drops, and a cod can’t burp it out. Scientists call the damage barotrauma.'],
  ['body', 'known', 'Where would you find a cod’s otoliths?', ['In its inner ears', 'In its gills', 'In its throat', 'Along its backbone'], 'Otolith means ear stone. They help the cod to balance and to hear.'],
  ['body', 'ages', 'How do scientists work out how old a cod was?', ['By counting rings in its ear stones', 'By counting the spots on its back', 'By measuring the whisker on its chin', 'By weighing its liver'], 'Its ear stones grow a clear band and a white band every year, like the rings of a tree.'],
  ['body', 'fb', 'About how many bones are there in a cod’s backbone?', ['About 53', 'About 23', 'About 33', 'About 130'], 'Between 51 and 55 vertebrae. You have 33, and some of yours are joined together.'],
  ['body', 'fb', 'A perch has them in its fins, but a cod has none. What are they?', ['Spines', 'Soft rays', 'Muscles', 'Blood vessels'], 'All of a cod’s fins are held up by soft, bendy rays. There isn’t one sharp spine in them.'],
  ['body', 'fao', 'What does a cod’s skin feel like?', ['Smooth, with small scales', 'Prickly, with little spikes', 'Bare, with no scales at all', 'Hard, with bony plates'], 'Cod do have scales, but they are small, and the skin feels smooth.'],
  ['body', 'fao', 'About how much of a cod’s length is its head?', ['A quarter', 'A tenth', 'Two fifths', 'A half'], 'About a quarter, and very big cod can have even bigger heads for their size.'],
  ['body', 'known', 'How many main chambers does a cod’s heart have?', ['Two', 'One', 'Three', 'Four'], 'One atrium and one ventricle. Yours has four, since it also pumps blood round your lungs.'],
  ['body', 'fish', 'What does a cod use its nostrils for?', ['Smelling, but not breathing', 'Breathing, when it is at rest', 'Feeling changes in pressure', 'Getting rid of extra salt'], 'They are little pits that don’t lead to its mouth or throat. All its breathing is done with gills.'],
  ['body', 'fish', 'What do the pyloric caeca, small pouches on a cod’s gut, help it to do?', ['Take in food', 'Make sounds', 'Store air', 'Filter its blood'], 'They give the gut more surface, so that it can absorb more from each meal.'],
  ['body', 'fao', 'Where does a cod keep most of its fat?', ['In its liver', 'In its muscles', 'Under its skin', 'Round its stomach'], 'More than half of a cod’s liver is fat, while its white flesh has almost none.'],
  ['body', 'fao', 'Can a cod change colour?', ['Yes, to suit the sea bed around it', 'No, it keeps one colour for life', 'Yes, but only when it spawns', 'Yes, but only while it is young'], 'Cod shift between olive, brown, grey, red and yellow, depending on where they live.'],
  ['body', 'adw', 'A cod is unusually red. What does that suggest?', ['It has been living among algae', 'It is over twenty years old', 'It is about to spawn', 'It is badly infested with lice'], 'Cod in water with a lot of algae turn reddish or greenish. Over plain sand they are more often pale grey.'],
  ['body', 'adw', 'How do some cod live in sea water colder than 0 °C?', ['Antifreeze proteins in their blood', 'A thick layer of fat under the skin', 'They never stop swimming all winter', 'They move up rivers until spring'], 'The proteins stick to tiny ice crystals and stop them growing.'],
  ['body', 'hew', 'When do Newfoundland cod have antifreeze in their blood?', ['Only in winter', 'Only in summer', 'All the year round', 'Only while they spawn'], 'It was found in their blood in the winter months and was gone in summer, when there is no ice about.'],
  ['body', 'star', 'What did scientists find when they first read the whole cod genome, in 2011?', ['Part of the usual immune system is missing', 'It has four copies of most genes', 'It is nearly the same as a shark’s', 'It is the longest of any fish'], 'Cod have lost genes that other animals with a backbone and jaws use to fight germs, yet they stay healthy in the wild.'],
  // ---- from egg to old age
  ['life', 'noaa', 'How many eggs can a large female cod release in a season?', ['Several million', 'About five hundred', 'About ten thousand', 'About a hundred thousand'], 'Three to nine million for a large one. On average, only a couple need to survive to keep the numbers up.'],
  ['life', 'watl', 'How does a female cod release her eggs?', ['In batches, a few days apart', 'All at once, in one night', 'A few each day, all year round', 'One batch every other year'], 'Between about 5 and 20 batches, with 2 to 4 days in between.'],
  ['life', 'fao', 'How big is a cod’s egg?', ['About 1.5 mm across', 'About 0.1 mm across', 'About 1 cm across', 'About 3 cm across'], 'About the size of a pinhead, and see-through.'],
  ['life', 'fao', 'Where do cod eggs go after they are released?', ['They float up towards the surface', 'They stick to rocks and weed', 'They are buried in gravel', 'They sink into deep water'], 'They don’t stick to anything, or to each other. They drift near the surface until they hatch.'],
  ['life', 'adw', 'How long do cod eggs usually take to hatch?', ['Two to three weeks', 'About two days', 'About three months', 'About a year'], 'About 14 days at 6 °C.'],
  ['life', 'fao', 'What does colder water do to cod eggs?', ['They take longer to hatch', 'They hatch sooner', 'They all hatch as males', 'Nothing: the time is always the same'], 'At 6 °C they can hatch in about two weeks. Near freezing they take about 40 days.'],
  ['life', 'nafo', 'About how long is a cod that has just hatched?', ['5 mm', '0.5 mm', '2 cm', '5 cm'], 'Only 3 to 5 mm: shorter than a grain of rice.'],
  ['life', 'nafo', 'What does a newly hatched cod live on?', ['Yolk that it carries with it', 'Plankton, from the first hour', 'Scraps left by its mother', 'Algae off the rocks'], 'It has a yolk sac under its belly, which lasts for the first few days.'],
  ['life', 'nafo', 'What can’t a cod do when it has just hatched?', ['Eat: its mouth isn’t open yet', 'Swim: it has no tail yet', 'Float: it sinks at first', 'Move: it has no muscles yet'], 'Its mouth opens within a day or so, and it starts to feed at about five days old.'],
  ['life', 'fao', 'How does a baby cod get about in its first weeks?', ['It drifts with the currents', 'It follows its mother', 'It creeps along the sea bed', 'It swims against the currents'], 'It is plankton: animals and plants too small or weak to swim against the current.'],
  ['life', 'fb', 'When do young cod move down to live near the sea bed?', ['After two or three months', 'On the day they hatch', 'After about two years', 'When they first breed'], 'Until then they drift near the surface. They go down at about 2.5 months old, a few centimetres long.'],
  ['life', 'watl', 'Where do young cod hide from things that would eat them?', ['Among cobbles, kelp and seagrass', 'In open water, far from land', 'In the shoals of grown cod', 'In rivers and lakes'], 'Small cod do much better where there are gaps and plants to dart into.'],
  ['life', 'watl', 'At what age do cod first breed?', ['Between two and eight', 'In their first year', 'At about twelve', 'At about twenty'], 'It depends where they live. Cod in warmer water grow faster and start sooner.'],
  ['life', 'fb', 'What is about the greatest age recorded for a cod?', ['25 years', '8 years', '60 years', '100 years'], 'About 25. Few live that long now, since most are caught much younger.'],
  ['life', 'known', 'What are a female cod’s eggs called while they are still inside her?', ['Roe', 'Milt', 'Spat', 'Fry'], 'Roe, or hard roe. In many countries it is eaten, fresh, smoked or salted.'],
  ['life', 'known', 'What is a male cod’s milt?', ['The fluid that fertilises the eggs', 'The slime that covers its skin', 'The oil from inside its liver', 'The first food of its young'], 'Milt, also called soft roe, is released into the water next to the eggs.'],
  ['life', 'rowe', 'How does a cod make its deep grunting sound?', ['With muscles that drum on its swim bladder', 'By grinding the teeth in its throat', 'By clapping its gill covers together', 'By rubbing its fins against each other'], 'The drumming muscles are fixed to the swim bladder, which works like the skin of a drum.'],
  ['life', 'rowe', 'Which cod do the grunting in the spawning season?', ['The males', 'The females', 'Cod too young to breed', 'Neither: they fall silent'], 'Females can grunt too, but at spawning time it seems to be only males: to court, and to warn off rivals.'],
  ['life', 'adw', 'What does a male cod hold on to a female with when they spawn?', ['His pelvic fins', 'His mouth', 'His tail', 'His barbel'], 'He swims upside down beneath her and clasps her with his pelvic fins.'],
  ['life', 'watl', 'How do cod choose a mate?', ['Males gather and compete, and females choose', 'They pair up when young, and stay together', 'The biggest cod in the shoal picks for all', 'Females compete, and the males choose'], 'It works rather like the gatherings of grouse on a moor, which are called leks.'],
  ['life', 'adw', 'How long do cod look after their young?', ['They don’t', 'Until the eggs hatch', 'For about a month', 'For their first winter'], 'Once the eggs are in the water, they are on their own. That is one reason why there are so many.'],
  ['life', 'adw', 'When do most cod spawn?', ['In winter and spring', 'At midsummer', 'In early autumn', 'In no particular season'], 'The young then hatch as the spring plankton blooms.'],
  ['life', 'adw', 'How often does a grown cod spawn?', ['Every year', 'Once, and then it dies', 'About every five years', 'Every month'], 'Unlike Pacific salmon, a cod comes back to do it year after year.'],
  ['life', 'fb', 'Why are big, old female cod so valuable to a shoal?', ['They lay more eggs, and larger ones', 'They guard everybody’s eggs', 'They drive seals away', 'They eat less than the others'], 'A 5 kg female may lay 2.5 million eggs, and one of 34 kg was found with 9 million.'],
  // ---- senses, food and enemies
  ['senses', 'mun', 'A cod has taste buds in its mouth. Where else?', ['On its chin whisker and pelvic fins', 'On its tail fin and gill covers', 'All along its back', 'Inside its gut'], 'It can taste a clam in the sand by touching it, before it takes a bite.'],
  ['senses', 'hawkins', 'What sort of sounds do cod hear best?', ['Low ones, like a bass drum', 'High ones, like a whistle', 'Ultrasound, like a bat’s', 'All sounds, equally well'], 'They are most sensitive between about 30 and 500 hertz, which is also where their own grunts are.'],
  ['senses', 'watl', 'How does a cod’s diet change as it grows?', ['From small crustaceans to mostly fish', 'From mostly fish to seaweed', 'From crabs to only plankton', 'It eats the same all its life'], 'Little cod live on things like shrimps. Big ones hunt herring, capelin and sand eels.'],
  ['senses', 'fao', 'Will a cod eat other cod?', ['Yes, smaller ones', 'No, never', 'Only ones that are already dead', 'Only while it is very young'], 'Cod are cannibals. In some places, young cod are a good part of what the big ones eat.'],
  ['senses', 'known', 'Capelin are one of a cod’s favourite foods. What are they?', ['Small silvery fish', 'Small hermit crabs', 'A kind of squid', 'A kind of worm'], 'Capelin live in huge shoals in cold northern water. Where they go, cod follow.'],
  ['senses', 'known', 'Copepods are among a baby cod’s first meals. What are they?', ['Tiny crustaceans', 'Tiny snails', 'Fish eggs', 'Single-celled algae'], 'They are relatives of crabs and shrimps, mostly a millimetre or two long, and there are vast numbers of them.'],
  ['senses', 'fb', 'When do cod mostly feed?', ['At dawn and dusk', 'Around noon', 'Only on a rising tide', 'Only around the full moon'], 'They hunt in the half light, for animals on the bottom and for other fish.'],
  ['senses', 'fb', 'What does a shoal of cod tend to do at night?', ['Spread out', 'Pack closer together', 'Lie still on the bottom', 'Circle in a tight ring'], 'By day they school well above the bottom, and at night they scatter to feed.'],
  ['senses', 'adw', 'Which of these eats large numbers of cod in the north-west Atlantic?', ['The harp seal', 'The elephant seal', 'The sea otter', 'The walrus'], 'Harp seals, harbour seals and sharks all eat cod.'],
  ['senses', 'adw', 'Which part of a cod’s menu lives inside a shell?', ['Clams and mussels', 'Squid', 'Herring', 'Sea cucumbers'], 'Cod take clams and mussels off the bottom, along with worms, brittle stars and sea cucumbers.'],
  // ---- where they live
  ['home', 'fb', 'Which ocean does the cod Gadus morhua come from?', ['The North Atlantic', 'The North Pacific', 'The South Atlantic', 'The Indian Ocean'], 'From North Carolina and the Bay of Biscay up to the Arctic.'],
  ['home', 'fao', 'Cod are demersal fish. What does that mean?', ['They live near the bottom', 'They live near the surface', 'They move between sea and river', 'They swim in big shoals'], 'The opposite is pelagic: living in open water, as herring and tuna do.'],
  ['home', 'fb', 'How deep can Atlantic cod be found?', ['Down to about 600 metres', 'Down to about 60 metres', 'Down to about 2,500 metres', 'Down to about 6,000 metres'], 'Most live between the shore and a few hundred metres, on the continental shelf.'],
  ['home', 'adw', 'What water temperature do cod like?', ['About 2 to 11 °C', 'About 16 to 20 °C', 'About 20 to 24 °C', 'About 24 to 28 °C'], 'Cod are cold-water fish. A heated swimming pool, at 28 °C, would be far too hot.'],
  ['home', 'noaa', 'How far south do cod live along the coast of North America?', ['To North Carolina', 'To Nova Scotia', 'To Florida', 'To Brazil'], 'Cape Hatteras, in North Carolina, is about the limit.'],
  ['home', 'watl', 'Which sea, much less salty than the ocean, has cod of its own?', ['The Baltic', 'The Mediterranean', 'The Red Sea', 'The Caspian Sea'], 'The Baltic has at least two populations, which spawn on either side of the island of Bornholm.'],
  ['home', 'watch', 'Cod from the Barents Sea make a long journey each winter to spawn. Where?', ['Off the coast of Norway', 'Off the coast of Greenland', 'Off the coast of Scotland', 'Off the coast of Newfoundland'], 'Above all round the Lofoten islands, where people have fished for them since before the Vikings.'],
  ['home', 'uib', 'How do the young of those cod get back up to the Barents Sea?', ['Currents carry them north', 'Their parents lead them', 'They follow shoals of herring', 'They swim against the current'], 'The eggs and larvae drift north along the coast of Norway for hundreds of kilometres.'],
  ['home', 'fao', 'Which sort of sea bed do cod like least?', ['Soft mud', 'Rock', 'Gravel', 'Sand'], 'They like it rocky, pebbly, sandy or gravelly, and are seldom found over mud.'],
  ['home', 'noaa', 'How did Cape Cod get its name?', ['Explorers named it after the fish', 'From the sea, it is shaped like a cod', 'It was named after a Captain Codman', 'Cod was a local word for sandy'], 'The sea there was full of them. It has been called that since 1602.'],
  // ---- relatives
  ['kin', 'fb', 'What is the Atlantic cod’s scientific name?', ['Gadus morhua', 'Gadus macrocephalus', 'Merluccius merluccius', 'Melanogrammus aeglefinus'], 'The others are the Pacific cod, the European hake and the haddock.'],
  ['kin', 'wcod', 'Which of these is in the same family as cod?', ['Whiting', 'Mackerel', 'Plaice', 'Sea bass'], 'The family is the Gadidae, with haddock, whiting, pollock and others.'],
  ['kin', 'known', 'The Pacific cod is called Gadus macrocephalus. What does macrocephalus mean?', ['Big head', 'Long tail', 'White belly', 'Cold blood'], 'From the Greek for large and head.'],
  ['kin', 'wcod', 'Which fish belongs to the genus Gadus, although nobody calls it cod?', ['Alaska pollock', 'Haddock', 'Halibut', 'Hake'], 'Gadus chalcogrammus. It is caught in huge amounts, and much of it ends up in fish fingers.'],
  ['kin', 'wcod', 'Which of these isn’t really a cod?', ['The lingcod', 'The Atlantic cod', 'The Pacific cod', 'The Greenland cod'], 'The lingcod belongs to another order of fish altogether, and isn’t a ling either.'],
  ['kin', 'known', 'Where does the Murray cod live?', ['In rivers in Australia', 'In the Arctic Ocean', 'In lakes in Canada', 'In the North Sea'], 'It is a large freshwater fish, and no relation of the cod in the sea.'],
  ['kin', 'marine', 'Which relative of the cod has a dark mark on each shoulder, called the devil’s thumbprint?', ['The haddock', 'The Pacific cod', 'The whiting', 'The ling'], 'One story says that the devil tried to grab one. Another gives the credit to Saint Peter.'],
  ['kin', 'ices', 'Who gave the cod its scientific name, in 1758?', ['Carl Linnaeus', 'Charles Darwin', 'Georges Cuvier', 'Alexander von Humboldt'], 'Linnaeus, a Swede, started the system of two-part names that is still used for every living thing.'],
  ['kin', 'fao', 'What is a small cod called?', ['A codling', 'A codlet', 'A parr', 'An elver'], 'And in British ports a middling one, between a codling and a cod, was a sprag.'],
  // ---- cod and people
  ['history', 'wars', 'Which two countries were on opposite sides in the Cod Wars?', ['Iceland and the United Kingdom', 'Norway and the Soviet Union', 'Canada and the United States', 'Spain and Portugal'], 'There were three between 1958 and 1976, over who could fish round Iceland.'],
  ['history', 'wars', 'How far out from its coast did Iceland control fishing when the last Cod War ended?', ['200 nautical miles', '50 nautical miles', '100 nautical miles', '500 nautical miles'], 'Before the first one it was 4. Since then, 200 has become the standard for countries all over the world.'],
  ['history', 'wars', 'What did Iceland’s coast guard use against foreign trawlers in the Cod Wars?', ['Cutters that sliced their nets free', 'Mines on the fishing grounds', 'Planes that bombed the nets', 'Submarines lent by NATO'], 'The cutter was towed across the trawl wires. The patrol ship Ægir was the first to use it, in 1972.'],
  ['history', 'wcod', 'What did Canada do about its northern cod in 1992?', ['Banned fishing for them', 'Allowed only hook and line', 'Sold the rights to Iceland', 'Moved young cod to new grounds'], 'There were so few left that fishing was stopped, and about 19,000 people in Newfoundland lost their work.'],
  ['history', 'sacred', 'A carved fish called the Sacred Cod hangs in a government building. Which?', ['The Massachusetts State House', 'The White House', 'The Houses of Parliament in London', 'The Parliament of Iceland'], 'It has hung in Boston since 1784, as a reminder of what the state’s wealth was built on.'],
  ['history', 'sacred', 'What is the Sacred Cod of Massachusetts made of?', ['Wood', 'Bronze', 'Marble', 'A real cod, stuffed'], 'It is carved from solid wood, painted, almost 5 feet long and weighs about 80 pounds.'],
  ['history', 'sacred', 'Who stole the Sacred Cod in 1933?', ['Harvard students', 'Yale students', 'Canadian fishermen', 'Rival politicians'], 'They were from a joke magazine. Police dragged the river for it, and it was back after about three days.'],
  ['history', 'fb', 'How heavy was the heaviest cod on record?', ['About 96 kg', 'About 40 kg', 'About 150 kg', 'About 300 kg'], 'About 211 pounds, as much as a large man. Most that are caught now weigh a few kilos.'],
  ['history', 'fb', 'How long can the very largest cod grow?', ['About 2 metres', 'About 1 metre', 'About 3.5 metres', 'About 5 metres'], 'About as long as a tall person. One metre is already a big cod.'],
  ['history', 'stock', 'In what form did the Vikings trade cod?', ['Dried in the wind', 'Packed in ice', 'Pickled in vinegar', 'Smoked over oak'], 'Dried cod keeps for years and weighs little, which makes it good for long voyages.'],
  ['history', 'wcod', 'Which port was the heart of the medieval trade in dried cod?', ['Bergen, in Norway', 'Lisbon, in Portugal', 'Dublin, in Ireland', 'Venice, in Italy'], 'German merchants of the Hanseatic League ran it from there.'],
  ['history', 'known', 'In the word codpiece, what does cod mean?', ['A bag', 'A fish', 'A belt', 'A button'], 'It is an old English word for a bag, and nothing to do with the fish, as far as anybody knows.'],
  // ---- cod as food, and in other languages
  ['food', 'stock', 'What is stockfish?', ['Cod dried in cold air, with no salt', 'Cod cooked slowly in stock', 'Cod kept alive in tanks until sold', 'Cod smoked over oak'], 'It hangs on wooden racks from February to May and loses about 80% of its water.'],
  ['food', 'stock', 'Klippfisk is dried cod, like stockfish. What is the difference?', ['It is salted first', 'It is smoked first', 'It is cooked first', 'It is soaked in lye first'], 'Salt was costly in the north, so salting cod only became common in the 17th century.'],
  ['food', 'known', 'Bacalhau is the word for cod in which language?', ['Portuguese', 'Spanish', 'Italian', 'French'], 'In Spanish it is bacalao, and in Italian baccalà. Portugal is famous for its salt cod, although there are none in the sea there.'],
  ['food', 'ices', 'You order torsk in Denmark. What do you get?', ['Cod', 'Eel', 'Herring', 'Plaice'], 'It is torsk in Danish, Norwegian and Swedish, and þorskur in Icelandic.'],
  ['food', 'dne', 'Fried cod tongues are a treat in Newfoundland. What are they really?', ['Muscle from the throat', 'The real tongues', 'Pieces of the liver', 'Slices from near the tail'], 'They are a small, jelly-like piece of meat from the throat.'],
  ['food', 'dne', 'Newfoundlanders also eat cod sounds. What are they?', ['Swim bladders', 'Livers', 'Roes', 'Cheeks'], 'Sound is an old word for a swim bladder, and has nothing to do with noise. They were salted to keep them.'],
  ['food', 'wcod', 'Which vitamins is cod liver oil known for?', ['A and D', 'B and C', 'C and K', 'B and K'], 'Children were once given a spoonful a day against rickets, which comes from too little vitamin D.'],
  ['food', 'wcod', 'What is scrod, on a menu in Boston?', ['Young cod or haddock', 'Thick clam chowder', 'Fried squid', 'Smoked herring'], 'Nobody is sure where the word comes from.'],
  ['food', 'stock', 'Lutefisk is made from dried cod in Norway. What is it soaked in?', ['Lye', 'Vinegar', 'Strong salt water', 'Sour milk'], 'Lye is strongly alkaline and turns the fish to jelly. It is then soaked in water for days, to make it safe to eat.'],
  ['food', 'uib', 'Norwegians call the cod that come to the coast to spawn skrei. What is that word about?', ['Wandering', 'Silver', 'Cold', 'Spring'], 'It comes from an old word for moving or travelling: the wanderer.'],
  // ---- added for Cod Life Trivia, each from the page named with it, read in December 2026
  ['body', 'fao', 'About how much of a cod’s flesh is water?', ['Four fifths', 'A third', 'A half', 'Two thirds'], 'About 81%. Most of the rest is protein, and there is hardly any fat.'],
  ['body', 'fao', 'About how much of a cod’s liver is fat?', ['Nearly two thirds', 'Almost none of it', 'About a tenth of it', 'About a quarter of it'], 'Around 64%, against about 0.1% of its flesh. That is why the oil comes from the liver.'],
  ['body', 'fao', 'You cut up a whole cod. About how much of its weight ends up as fillets?', ['A third', 'A tenth', 'Three fifths', 'Three quarters'], 'About 36%. The head is another 21%, and the backbone 14%.'],
  ['body', 'oto', 'What are a cod’s ear stones made of?', ['The same as chalk', 'The same as fingernails', 'The same as cartilage', 'The same as sand'], 'Calcium carbonate, which chalk and seashells are made of too.'],
  ['body', 'oto', 'Which of these has no ear stones to count the rings in?', ['A shark', 'A haddock', 'A cod', 'A flounder'], 'Bony fish have them. Sharks and rays don’t, so their age is harder to tell.'],
  ['body', 'fb', 'Slice a cod across the middle. What shape is the cut?', ['An oval', 'A triangle, flat below', 'A thin upright slit', 'A square with round corners'], 'A cod is shaped like a spindle, a bit taller than it is wide.'],
  ['body', 'noaa', 'What is a cod’s belly usually like?', ['Pale, without spots', 'Dark, with white spots', 'As brown as its back', 'Striped from side to side'], 'The speckles are on its back and sides. Below, it is light.'],
  ['life', 'oto', 'Why do a cod’s ear stones have rings?', ['It grows faster in some seasons', 'It sheds its skin each year', 'It changes depth each month', 'Each shoal has its own pattern'], 'They grow a wide layer while it eats well and a narrow one when it eats less, like the rings of a tree.'],
  ['life', 'fao', 'About how long is a North Sea cod on its first birthday?', ['20 cm', '5 cm', '50 cm', '80 cm'], 'Seven or eight inches. By the end of its fourth year it is more than two feet long.'],
  ['life', 'fao', 'Two cod are six years old, one from the North Sea and one from Bear Island in the Arctic. Which is longer?', ['The North Sea one', 'The Arctic one', 'They are the same', 'It depends only on their sex'], 'About 34 inches against about 25.'],
  ['life', 'fao', 'You meet a cod five feet long off Newfoundland. About how old is it?', ['18 to 20 years', 'About 4 years', 'About 8 years', 'About 50 years'], 'It takes a long time to get that big, and cod that size are rare.'],
  ['life', 'fao', 'What is a sprag, to somebody who sells fish in Britain?', ['A middling cod', 'A cod without its head', 'The tail end of a cod', 'A cod caught on a line'], 'It goes small codling, codling, sprag, cod. A sprag is 63 to 75 cm long.'],
  ['life', 'fb', 'Whose eggs float best in water that isn’t very salty?', ['Big, old cod’s', 'Very young cod’s', 'Nobody’s: they all sink', 'All cod’s, equally well'], 'Theirs are larger, and stay up where others would sink. That helps them survive.'],
  ['life', 'watl', 'Who swims in front when a shoal of cod moves inshore to feed?', ['The larger ones', 'The youngest', 'The males', 'Each in turn'], 'They are called scouts, and the rest of the shoal comes after.'],
  ['senses', 'fao', 'How far can a cod see under water?', ['A few feet', 'About 50 metres', 'About 200 metres', 'About a kilometre'], 'So it depends a good deal on its sense of smell to find food.'],
  ['senses', 'watl', 'When do cod swim faster?', ['By day', 'By night', 'Only at dawn', 'There is no difference'], 'Cod that were followed went faster in the daytime than at night.'],
  ['senses', 'watl', 'About how fast does a cod swim, most of the time?', ['15 cm a second', '1 metre a second', '2 metres a second', '5 metres a second'], 'On average 9 to 17 cm a second. You walk about ten times as fast.'],
  ['senses', 'watl', 'How many kinds of parasite have been found on or in Atlantic cod?', ['Over a hundred', 'None', 'About five', 'About thirty'], 'One list has 107, many of them worms, and more have been added since.'],
  ['senses', 'fao', 'Which of these is a favourite food of grown cod?', ['Sand eels', 'Kelp', 'Barnacles', 'Sponges'], 'Herring, capelin, sand eels, shrimp and squid are what they like most.'],
  ['home', 'watl', 'Round which islands do a great many Arctic cod spawn each spring?', ['Lofoten, in Norway', 'Shetland, in Scotland', 'The Azores, in Portugal', 'Svalbard, in the Arctic'], 'About 40% of the biggest cod stock in the world spawns there, in March and April.'],
  ['home', 'noaa', 'Which cod grounds do the United States and Canada look after together?', ['Georges Bank', 'Dogger Bank', 'Rockall Bank', 'Porcupine Bank'], 'The border between the two countries runs across it, and the cod take no notice.'],
  ['kin', 'wcod', 'Which of these cod grows the biggest?', ['Atlantic cod', 'Pacific cod', 'Greenland cod', 'They reach the same size'], 'About 2 metres at most. The record is 119 cm for a Pacific cod and 77 cm for a Greenland cod.'],
  ['kin', 'fb', 'Which group of fishes is named after the cod?', ['Gadiformes', 'Salmoniformes', 'Anguilliformes', 'Syngnathiformes'], 'It means cod-shaped, from Gadus. Haddock, hake and pollock are in it as well.'],
  ['history', 'wars', 'How many Cod Wars were there between Iceland and the United Kingdom from 1958 to 1976?', ['Three', 'One', 'Two', 'Five'], 'They began in 1958, 1972 and 1975, each time Iceland moved its limit further out.'],
  ['history', 'wars', 'Who came up with the name Cod War, in 1958?', ['A British journalist', 'An Icelandic minister', 'A trawler captain', 'A NATO general'], 'In Icelandic they are called the coastal wars as well.'],
  ['history', 'wars', 'How often did ships ram one another in the third Cod War?', ['55 times', '5 times', '15 times', '250 times'], 'It lasted only from November 1975 to June 1976.'],
  ['history', 'wars', 'What did Iceland threaten to close during the third Cod War?', ['A NATO base', 'Its biggest power station', 'Its whaling stations', 'Its only oil refinery'], 'The base at Keflavík kept watch on Soviet ships, so its allies wanted the quarrel settled.'],
  ['history', 'wars', 'How far out did Iceland claim the fishing when the first Cod War began?', ['12 nautical miles', '3 nautical miles', '50 nautical miles', '100 nautical miles'], 'It was 4 before that. By the end of the third one it was 200.'],
  ['history', 'fishing', 'John Cabot’s crew came back from Newfoundland in 1497. What did they say you could catch the fish in?', ['Baskets', 'Buckets', 'Their bare hands', 'Their sails'], 'They said the sea was so full of fish that you didn’t need a net.'],
  ['history', 'fishing', 'Newfoundland’s cod catch was at its greatest, 800,000 tonnes, in which year?', ['1968', '1908', '1938', '1998'], 'Big factory trawlers had come. By about 1992 the cod there had collapsed.'],
  ['history', 'fishing', 'English crews off Newfoundland dried their cod on shore. What did many French crews do?', ['Salted it on board', 'Packed it in snow', 'Smoked it on board', 'Pickled it in vinegar'], 'Salted cod keeps without being dried first. Some of the French dried theirs on shore as well.'],
  ['history', 'wcod', 'What were New England families who got rich from cod called?', ['The codfish aristocracy', 'The cod barons', 'The salt lords', 'The Grand Bankers'], 'In the 18th century cod made fortunes in Massachusetts.'],
  ['history', 'wcod', 'When was the word cod, for the fish, first written down in English, as far as anybody has found?', ['In the 1300s', 'In the 800s', 'In the 1600s', 'In the 1800s'], 'In a document from 1357. Nobody is sure where the word came from.'],
  ['food', 'stock', 'What weather is best for drying cod in the open air?', ['Just above freezing, and dry', 'Hot and sunny', 'Well below freezing', 'Warm, with light rain'], 'Too much frost spoils it, and so does rain. The north of Norway in spring is about right.'],
  ['food', 'stock', 'In Norway, what is a hjell?', ['A rack for drying cod', 'A stew of cod heads', 'A knife for gutting cod', 'A barrel for salting cod'], 'It is a big wooden frame. Cod hang on it from February to May.'],
  ['food', 'stock', 'What did the word stockfish mean where it came from?', ['Stick fish', 'Stone fish', 'Stored fish', 'Stew fish'], 'Either for the sticks it was hung on, or because it ends up as hard as one.'],
  ['food', 'wcod', 'Which other fish is most often fried in place of cod in British fish and chips?', ['Haddock', 'Tuna', 'Mackerel', 'Salmon'], 'Cod, haddock and plaice are the usual ones.'],
  ['food', 'wcod', 'Besides vitamins, what is cod liver oil a good source of?', ['Omega-3 fats', 'Iron', 'Fibre', 'Protein'], 'The two kinds in it are called EPA and DHA.'],
  ['food', 'fao', 'When is a cod caught off Britain at its poorest to eat?', ['Early summer', 'Early autumn', 'Christmas', 'Late January'], 'Cod are not at their best for a month or two after spawning, so May to July.'],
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
