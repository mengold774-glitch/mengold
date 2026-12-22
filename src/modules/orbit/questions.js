const reading1 = `Is this the job for you?
Are you looking for a job? Or do you want to change your job? Perhaps you should think about something a bit different. Read about some different ways to make money.

Sleep on the job
“I read about this job online,” Stefano D says, “and I thought, I love sleeping, that’s the perfect job for me!” Stefano is a professional sleeper. He works for many different companies. Sometimes he tests beds and writes a report on each one. How comfortable is it? Is it too hard or too soft?

The job isn’t always easy. “I’m a good sleeper, but sometimes it’s difficult. For example, when I work for scientists and they watch me all night.” And he often spends more time writing reports than sleeping in bed. “I write a blog for a hotel company and the company wants customers to know that its beds are perfect for sleeping. And they are!”

Three jobs in one
“In the beginning, I hated this job,” says Julia M. “I wanted to work in TV because I loved making my own videos.” But Julia soon found out that being a TV runner is very different from making her own videos. “You’re a waiter, a taxi driver and a secretary at the same time.”

TV runners make coffee and tea for the people in the studio, drive people to different places, copy and print documents and check the post.

“Sometimes it’s boring, but most of the time I love it,” says Julia. “Runners help TV shows to go much better, and it’s a great way to learn about TV and to meet people. I’m sorry that I don’t make videos, but I feel my job is important. And I know it’s only a first step in this business.”`;

const reading2 = `Top Places to Visit in Portugal: Sintra
Sintra sits in the middle of beautiful hills just 21 km west of Lisbon, and 20 minutes from the coast. After Lisbon, the capital city, Sintra is the number one place to visit in Portugal. There are lots of wonderful old buildings in the area. There’s the Pena Palace at the top of one of the hills and the Moorish Castle nearby. You can see the Atlantic Ocean from up there and walk in the forest past large rocks the size of a small house. And there’s the lovely old town with its pretty shops and cafés, and of course the National Palace, an important part of Sintra’s history.

Tim P. (Rotterdam, Holland): “Sintra under 10 euros? My friends and I are in Lisbon for a few days. We’d like to go to Sintra for a day, but we don’t have very much money. What can we do for under 10 euros?”

Irek (Warsaw, Poland): “Sintra is lovely, but it’s expensive to visit the Pena Palace and the Moorish Castle. I think you should spend more time in Lisbon.”

Yusuf (Istanbul, Turkey): “I disagree with Irek. The train ride is around 5 euros return, and it’s the cheapest way to get to Sintra. Just walk around the old town and stop for coffee in one of the many cafés – that is the nicest way to spend a day there.”

Miki (Kobe, Japan): “For me the Pena Palace is the most beautiful place in Sintra and you can get there on foot. On your way back, stop at the Casa das Minas for a coffee – it’s the highest place in the town!”`;

const reading2Lisbon = `Free day near Lisbon?
Adriana (Buffalo, NY, USA): “What’s the best thing to do near Lisbon? We have a free day at the end of our trip.”

Cindy (Shanghai, China): “Go to Sintra, but think about how you get there. A taxi is the most expensive way, but it’s the quickest. Then you have time for the palace (my favourite – it’s so beautiful) AND the castle.”

Andrew (Toronto, Canada): “Go to one of the beaches near Lisbon and relax. That’s the easiest thing to do, and at the end of a trip maybe the nicest.”

Sofia (Montevideo, Uruguay): “Stay in Lisbon and go back to your favourite places there! Sit out, have a delicious coffee and do nothing. Enjoy!”`;

const reading3 = `Identical twins?
Andy writes about life as a twin
Many brothers are very different from each other, but people think twins are exactly the same. In fact, my twin brother Sam and I are very different. It’s hard to believe we come from the same family!

Sam lives in a small village and he’s an actor. He also teaches drama students at university, because he doesn’t have a lot of money. My life is very different. I’m the businessman in the family. I have a small tech start-up company. I work from home, from my flat near the city centre. I think his work is crazy – and he thinks mine is!

Our day-to-day life is very different. I get up early, usually for video calls with business partners in Asia. Sam gets up at about eleven. After that he studies Chinese for an hour. He loves languages! Sam is a vegetarian and he cooks at home for himself. I don’t have time to cook, I go out to local restaurants with friends. Sometimes Sam visits me in the city, and we go and listen to music somewhere. The problem is that Sam likes jazz – he plays the guitar in a jazz band – but I prefer indie concerts.

The great thing is that Sam and I are really good friends and we often do things together. It’s funny when we are out together. People see us and say, “Wow, am I seeing double?” I think this is probably normal for all twins.`;

export const ORBIT_PASSAGES = {
  reading1,
  reading2,
  reading2Lisbon,
  reading3,
};

const trueFalse = ['True', 'False'];
const questions = [
  ['r1-01', 'reading', 'Stefano found his job on the radio.', trueFalse, 1, 'He read about the job online.', 'reading1'],
  ['r1-02', 'reading', 'Stefano is a professional sleeper.', trueFalse, 0, 'The text calls Stefano a professional sleeper.', 'reading1'],
  ['r1-03', 'reading', 'Stefano works for only one company.', trueFalse, 1, 'He works for many different companies.', 'reading1'],
  ['r1-04', 'reading', 'Stefano writes a report after he tests a bed.', trueFalse, 0, 'He tests beds and writes a report on each one.', 'reading1'],
  ['r1-05', 'reading', 'Scientists sometimes watch Stefano while he sleeps.', trueFalse, 0, 'He says scientists sometimes watch him all night.', 'reading1'],
  ['r1-06', 'reading', 'Stefano writes a blog for a restaurant company.', trueFalse, 1, 'He writes a blog for a hotel company.', 'reading1'],
  ['r1-07', 'reading', 'Julia wanted to work in TV because she loved making her own videos.', trueFalse, 0, 'Julia says she loved making her own videos.', 'reading1'],
  ['r1-08', 'reading', 'Julia makes her own videos at work now.', trueFalse, 1, 'She says she is sorry that she does not make videos.', 'reading1'],
  ['r1-09', 'reading', 'A TV runner makes coffee and tea for people in the studio.', trueFalse, 0, 'Making coffee and tea is one of a runner’s jobs.', 'reading1'],
  ['r1-10', 'reading', 'Julia thinks her job is always exciting.', trueFalse, 1, 'She says it is sometimes boring.', 'reading1'],
  ['r1-11', 'reading', 'What does “company” mean in the text?', ['A business where people work', 'A place where TV programmes are made', 'A text that gives information', 'Something that is not interesting', 'To look carefully at something'], 0, 'A company is a business or organisation.'],
  ['r1-12', 'reading', 'What does “report” mean in the text?', ['A business where people work', 'A place where TV programmes are made', 'A text that gives information about something', 'Something that is not interesting', 'To look carefully at something'], 2, 'A report is a text that gives information.'],
  ['r1-13', 'reading', 'What does “test” mean in the text?', ['A business where people work', 'A place where TV programmes are made', 'A text that gives information about something', 'Something that is not interesting', 'To look at something carefully to see if it is good'], 4, 'To test something is to check it carefully.'],
  ['r1-14', 'reading', 'What is a “studio”?', ['A business where people work', 'A place where TV programmes are made', 'A text that gives information about something', 'Something that is not interesting', 'To look at something carefully to see if it is good'], 1, 'A studio is a place where TV programmes are made.'],
  ['r1-15', 'reading', 'What does “boring” mean?', ['A business where people work', 'A place where TV programmes are made', 'A text that gives information about something', 'Not interesting', 'To look at something carefully to see if it is good'], 3, 'Boring means not interesting.'],

  ['r2-01', 'reading', 'Sintra is 20 minutes from the coast.', trueFalse, 0, 'The text says Sintra is 20 minutes from the coast.', 'reading2'],
  ['r2-02', 'reading', 'Sintra is 21 km west of Lisbon.', trueFalse, 0, 'The text gives this exact distance and direction.', 'reading2'],
  ['r2-03', 'reading', 'The Pena Palace is at the bottom of a hill.', trueFalse, 1, 'It is at the top of one of the hills.', 'reading2'],
  ['r2-04', 'reading', 'You can see the Atlantic Ocean from the top of the hill.', trueFalse, 0, 'The text says you can see it from up there.', 'reading2'],
  ['r2-05', 'reading', 'Tim and his friends have a lot of money for their trip.', trueFalse, 1, 'They say they do not have very much money.', 'reading2'],
  ['r2-06', 'reading', 'What does Irek recommend to Tim?', ['Spend more time in Lisbon because Sintra’s palaces are expensive.', 'Take the train and walk around the old town.', 'Walk to the Pena Palace.', 'Take a taxi to see both palaces.', 'Relax on a beach near Lisbon.', 'Stay in Lisbon and enjoy a café.'], 0, 'Irek says the palaces are expensive and recommends spending more time in Lisbon.', 'reading2'],
  ['r2-07', 'reading', 'What does Yusuf recommend to Tim?', ['Spend more time in Lisbon because Sintra’s palaces are expensive.', 'Take the train and walk around the old town.', 'Walk to the Pena Palace.', 'Take a taxi to see both palaces.', 'Relax on a beach near Lisbon.', 'Stay in Lisbon and enjoy a café.'], 1, 'Yusuf recommends the return train and exploring the old town on foot.', 'reading2'],
  ['r2-08', 'reading', 'What does Miki recommend to Tim?', ['Spend more time in Lisbon because Sintra’s palaces are expensive.', 'Take the train and walk around the old town.', 'Walk to the Pena Palace.', 'Take a taxi to see both palaces.', 'Relax on a beach near Lisbon.', 'Stay in Lisbon and enjoy a café.'], 2, 'Miki says the Pena Palace is beautiful and can be reached on foot.', 'reading2'],
  ['r2-09', 'reading', 'What does Cindy recommend to Adriana?', ['Spend more time in Lisbon because Sintra’s palaces are expensive.', 'Take the train and walk around the old town.', 'Walk to the Pena Palace.', 'Take a taxi to see both palaces.', 'Relax on a beach near Lisbon.', 'Stay in Lisbon and enjoy a café.'], 3, 'Cindy recommends a taxi to save time for the palace and castle.', 'reading2Lisbon'],
  ['r2-10', 'reading', 'What does Andrew recommend to Adriana?', ['Spend more time in Lisbon because Sintra’s palaces are expensive.', 'Take the train and walk around the old town.', 'Walk to the Pena Palace.', 'Take a taxi to see both palaces.', 'Relax on a beach near Lisbon.', 'Stay in Lisbon and enjoy a café.'], 4, 'Andrew suggests going to a beach and relaxing.', 'reading2Lisbon'],
  ['r2-11', 'reading', 'What does Sofia recommend to Adriana?', ['Spend more time in Lisbon because Sintra’s palaces are expensive.', 'Take the train and walk around the old town.', 'Walk to the Pena Palace.', 'Take a taxi to see both palaces.', 'Relax on a beach near Lisbon.', 'Stay in Lisbon and enjoy a café.'], 5, 'Sofia suggests staying in Lisbon, visiting favourite places and relaxing in a café.', 'reading2Lisbon'],
  ['r2-12', 'reading', 'What does “coast” mean?', ['Land next to the sea', 'A large area with many trees', 'Something that costs a lot of money', 'Something that does not cost much money', 'Fast'], 0, 'The coast is the land along the sea.'],
  ['r2-13', 'reading', 'What does “forest” mean?', ['Land next to the sea', 'A large area with many trees', 'Something that costs a lot of money', 'Something that does not cost much money', 'Fast'], 1, 'A forest is a large area with many trees.'],
  ['r2-14', 'reading', 'What does “expensive” mean?', ['Land next to the sea', 'A large area with many trees', 'Something that costs a lot of money', 'Something that does not cost much money', 'Fast'], 2, 'Expensive means costing a lot of money.'],
  ['r2-15', 'reading', 'What does “cheap” mean?', ['Land next to the sea', 'A large area with many trees', 'Something that costs a lot of money', 'Something that does not cost much money', 'Fast'], 3, 'Cheap means costing little money.'],
  ['r2-16', 'reading', 'What does “quick” mean?', ['Land next to the sea', 'A large area with many trees', 'Something that costs a lot of money', 'Something that does not cost much money', 'Fast'], 4, 'Quick means fast.'],

  ['r3-01', 'reading', 'Andy and Sam are very similar.', trueFalse, 1, 'Andy says that they are very different.', 'reading3'],
  ['r3-02', 'reading', 'Sam lives in a big city.', trueFalse, 1, 'Sam lives in a small village.', 'reading3'],
  ['r3-03', 'reading', 'Sam teaches drama students because he does not have a lot of money.', trueFalse, 0, 'The text gives this as the reason he teaches.', 'reading3'],
  ['r3-04', 'reading', 'Andy is an actor.', trueFalse, 1, 'Andy is the businessman in the family.', 'reading3'],
  ['r3-05', 'reading', 'Andy works in an office in the city centre.', trueFalse, 1, 'He works from home in a flat near the city centre.', 'reading3'],
  ['r3-06', 'reading', 'Andy gets up early for video calls with business partners in Asia.', trueFalse, 0, 'The text says he usually gets up early for these calls.', 'reading3'],
  ['r3-07', 'reading', 'Sam gets up at about eleven.', trueFalse, 0, 'The text says Sam gets up at about eleven.', 'reading3'],
  ['r3-08', 'reading', 'Sam is a vegetarian.', trueFalse, 0, 'The text describes Sam as a vegetarian.', 'reading3'],
  ['r3-09', 'reading', 'Andy cooks at home every day.', trueFalse, 1, 'He does not have time to cook and goes to restaurants.', 'reading3'],
  ['r3-10', 'reading', 'Andy and Sam both prefer jazz.', trueFalse, 1, 'Sam likes jazz; Andy prefers indie concerts.', 'reading3'],
  ['r3-11', 'reading', 'Where does Andy work?', ['From home, in a flat near the city centre', 'In a small village theatre', 'At a university', 'In a restaurant'], 0, 'Andy works from home in his flat.', 'reading3'],
  ['r3-12', 'reading', 'What does Sam study for an hour?', ['Japanese', 'Chinese', 'Business', 'Drama'], 1, 'Sam studies Chinese for an hour.', 'reading3'],
  ['r3-13', 'reading', 'What does Sam play in a jazz band?', ['The piano', 'The drums', 'The guitar', 'The violin'], 2, 'Sam plays the guitar in a jazz band.', 'reading3'],
  ['r3-14', 'reading', 'Where does Andy go to eat with friends?', ['To local restaurants', 'To the university café', 'To a village pub', 'To his brother’s home'], 0, 'Andy goes out to local restaurants with friends.', 'reading3'],
  ['r3-15', 'reading', 'What do people say when they see the twins together?', ['“Am I seeing double?”', '“Are you both actors?”', '“Where is the city centre?”', '“Do you play football?”'], 0, 'People say, “Wow, am I seeing double?”', 'reading3'],

  ['w1-01', 'writing', 'Replace “kind” with “nice”: My parents are very kind to everyone.', ['My parents are very nice to everyone.', 'My parents are very noisy to everyone.', 'My parents are very new to everyone.'], 0, '“Nice” can replace “kind” in this sentence.'],
  ['w1-02', 'writing', 'Replace “have jobs” with “work”: In many families both parents have jobs.', ['In many families both parents work.', 'In many families both parents working.', 'In many families both parents works.'], 0, 'The subject “both parents” takes the verb “work”.'],
  ['w1-03', 'writing', 'Replace “old” with “elderly”: My grandfather is old, but he is very active.', ['My grandfather is elderly, but he is very active.', 'My grandfather is elder, but he is very active.', 'My grandfather is elderly, but he very active.'], 0, '“Elderly” is the requested alternative for “old”.'],
  ['w1-04', 'writing', 'Replace “flat” with “apartment”: We live in a small flat.', ['We live in a small apartment.', 'We live in an apartment small.', 'We live a small apartment.'], 0, '“Apartment” can replace “flat”.'],
  ['w1-05', 'writing', 'Replace “a pain in my head” with “headache”: I have a pain in my head.', ['I have a headache.', 'I have headache a.', 'I have a head paining.'], 0, 'The natural equivalent is “I have a headache”.'],
  ['w1-06', 'writing', 'Replace “two times” with “twice”: My brother plays football two times a week.', ['My brother plays football twice a week.', 'My brother twice plays football a week.', 'My brother plays football a twice week.'], 0, '“Twice” means two times.'],
  ['w1-07', 'writing', 'Replace “free time” with “spare time”: In my free time I listen to music.', ['In my spare time I listen to music.', 'In my spare time listen I to music.', 'At my spare time I listen music.'], 0, '“Spare time” means free time.'],
  ['w1-08', 'writing', 'Replace “many different people” with “ethnic groups”: Many different people live in Kazakhstan.', ['Many ethnic groups live in Kazakhstan.', 'Many ethnic group lives in Kazakhstan.', 'Kazakhstan lives in many ethnic groups.'], 0, '“Many ethnic groups live in Kazakhstan” keeps the original meaning.'],
  ['w1-09', 'writing', 'Replace “is next to” with “borders”: Kazakhstan is next to China.', ['Kazakhstan borders China.', 'Kazakhstan is borders China.', 'China borders at Kazakhstan.'], 0, 'The verb “borders” means “is next to”.'],
  ['w1-10', 'writing', 'Replace “visitors” with “tourists”: Many visitors come to Aktau in summer.', ['Many tourists come to Aktau in summer.', 'Many tourist comes to Aktau in summer.', 'Many tourists comes Aktau in summer.'], 0, '“Tourists” can replace “visitors” here.'],

  ['w2-01', 'writing', 'Use “relationship”: I get on well with my sister.', ['I have a good relationship with my sister.', 'I relationship well with my sister.', 'I get a good relationship my sister.'], 0, '“Get on well” describes having a good relationship.'],
  ['w2-02', 'writing', 'Use “single”: Some children live with one parent only.', ['Some children live in a single-parent family.', 'Some children live with a single only parent.', 'Some children are single parent live.'], 0, 'A family with one parent can be called a single-parent family.'],
  ['w2-03', 'writing', 'Use “argue”: Old and young people sometimes do not agree.', ['Old and young people sometimes argue.', 'Old and young people sometimes are argue.', 'Old and young people sometimes arguing.'], 0, '“Argue” means to disagree in words.'],
  ['w2-04', 'writing', 'Replace “small” with “tiny”: My room is very small.', ['My room is very tiny.', 'My room is tiny very.', 'My room very is tiny.'], 0, '“Tiny” means very small.'],
  ['w2-05', 'writing', 'Replace “feel bad” with “ill”: I feel bad today.', ['I feel ill today.', 'I ill feel today.', 'I feel today illing.'], 0, '“Ill” means unwell.'],
  ['w2-06', 'writing', 'Use “custom”: It is our tradition to eat together on Sundays.', ['It is our custom to eat together on Sundays.', 'It is our customing to eat together on Sundays.', 'Our custom is eat together on Sundays.'], 0, '“Custom” can mean a tradition or usual practice.'],
  ['w2-07', 'writing', 'Replace “very important” with “major”: Nauryz is a very important holiday in spring.', ['Nauryz is a major holiday in spring.', 'Nauryz is majorly holiday in spring.', 'Nauryz is a holiday major in spring.'], 0, '“Major” means important or significant.'],
  ['w2-08', 'writing', 'Use “attends”: My grandmother goes to computer courses.', ['My grandmother attends computer courses.', 'My grandmother attend computer courses.', 'My grandmother is attend computer courses.'], 0, '“Attends” means goes to or takes part in.'],
  ['w2-09', 'writing', 'Use “lecturer”: Our teacher gave us a lot of homework.', ['Our lecturer gave us a lot of homework.', 'Our lecturer gives we a lot homework.', 'Our teacher gave lecturer a lot of homework.'], 0, '“Lecturer” is the requested replacement for “teacher”.'],
  ['w2-10', 'writing', 'Use “dreams of”: My brother wants to become an engineer.', ['My brother dreams of becoming an engineer.', 'My brother dreams become an engineer.', 'My brother is dreams of become an engineer.'], 0, '“Dreams of” is followed by a gerund: “becoming”.'],

  ['w3-01', 'writing', 'Replace “very good” with “excellent”: He is a very good swimmer.', ['He is an excellent swimmer.', 'He is excellent swimmer very.', 'He excellent is a swimmer.'], 0, '“Excellent” means very good.'],
  ['w3-02', 'writing', 'Use “get together”: My friends and I meet in the park on Saturdays.', ['My friends and I get together in the park on Saturdays.', 'My friends and I get together the park Saturdays.', 'My friends and I are get together in the park.'], 0, '“Get together” means meet socially.'],
  ['w3-03', 'writing', 'Use “culture”: Each nation has its own way of life.', ['Each nation has its own culture.', 'Each nation has its own cultural.', 'Each nation is its own culture.'], 0, 'A nation’s way of life can be described as its culture.'],
  ['w3-04', 'writing', 'Use “passport”: To cross the border, you need a document.', ['To cross the border, you need a passport.', 'To cross passport, you need a border.', 'To cross the border, you need passporting.'], 0, 'A passport is a travel document.'],
  ['w3-05', 'writing', 'Replace “full of tourists” with “crowded”: The city centre is full of tourists.', ['The city centre is crowded with tourists.', 'The city centre crowded of tourists.', 'The city centre is crowding tourists.'], 0, '“Crowded with tourists” expresses the same idea.'],
  ['w3-06', 'writing', 'Use “pass on”: Grandparents teach children old customs.', ['Grandparents pass on old customs to children.', 'Grandparents pass old customs on children.', 'Grandparents are pass on children old customs.'], 0, '“Pass on” means teach or give something to the next generation.'],
  ['w3-07', 'writing', 'Use “celebrate”: People have a party on Independence Day.', ['People celebrate Independence Day.', 'People are celebrate on Independence Day.', 'People celebrate a party Independence Day.'], 0, '“Celebrate” means mark a special day or event.'],
  ['w3-08', 'writing', 'Use “attends”: He goes to evening classes.', ['He attends evening classes.', 'He attend evening classes.', 'He is attends to evening classes.'], 0, '“Attends” means goes to or takes part in.'],
  ['w3-09', 'writing', 'Replace “student house” with “dormitory”: I live in a student house.', ['I live in a dormitory.', 'I live on a dormitory.', 'I live in dormitorying.'], 0, 'A dormitory is a building where students live.'],
  ['w3-10', 'writing', 'Use “skills”: To get a good job, you need good knowledge.', ['To get a good job, you need good skills.', 'To get a good job, you need skills goodly.', 'To get a good job, you need a skills.'], 0, '“Skills” is the replacement requested in the exercise.'],

  ['lf-01', 'listening', 'What is Tyrone’s surname?', ['Williams', 'Brown', 'Taylor', 'Jones'], 0, 'The answer key gives Williams.'],
  ['lf-02', 'listening', 'How old is Tyrone?', ['13', '14', '15', '16'], 2, 'The answer key gives the age as 15.'],
  ['lf-03', 'listening', 'Are there four different age groups that play water polo?', trueFalse, 0, 'The answer key marks this statement True.'],
  ['lf-04', 'listening', 'Does Tyrone want to join the under-14s club?', trueFalse, 1, 'The answer key marks this statement False.'],
  ['lf-05', 'listening', 'Does the under-16s team train three times a week?', trueFalse, 1, 'The answer key marks this statement False.'],
  ['lf-06', 'listening', 'Does the under-16s team train on Monday and Thursday?', trueFalse, 1, 'The answer key marks this statement False.'],
  ['lf-07', 'listening', 'Are water polo matches played on Saturdays?', trueFalse, 0, 'The answer key marks this statement True.'],
  ['lf-08', 'listening', 'Do under-18s have to pay to join the water polo classes?', trueFalse, 1, 'The answer key marks this statement False.'],
  ['lf-09', 'listening', 'Do you need to bring a photo to register at the swimming pool?', trueFalse, 0, 'The answer key marks this statement True.'],
  ['lf-10', 'listening', 'Does water polo team training start this week?', trueFalse, 1, 'The answer key marks this statement False.'],

  ['la-01', 'listening', 'When should the essay be handed in?', ['18 October', '19 October', '28 October'], 0, 'Task 1 answer key: 1. A — 18 October.'],
  ['la-02', 'listening', 'What is OK to do with the assignment?', ['Give it to the teacher two days late.', 'Give it to the teacher a week late.', 'Give it to the teacher early.'], 2, 'Task 1 answer key: 2. C — hand it in early.'],
  ['la-03', 'listening', 'Which is the teacher’s email address?', ['j.hartsorn@lmu.ac.uk', 'j.hartshorn@nmu.ac.uk', 'j.hartshorn@lmu.ac.uk'], 2, 'Task 1 answer key: 3. C — j.hartshorn@lmu.ac.uk.'],
  ['la-04', 'listening', 'What goes on the last page of the essay?', ['The alphabet', 'The books you used', 'Quotes and ideas'], 1, 'Task 1 answer key: 4. B — the books you used.'],
  ['la-05', 'listening', 'If your essay is late, what happens?', ['You still have to hand it in on time.', 'You will not pass the assignment.', 'You can email to check it arrived.', 'Do not print your assignment.', 'Use font size 12 and subheadings.', 'Say where the ideas came from.'], 1, 'Task 2 answer key: a late essay means you will not pass.'],
  ['la-06', 'listening', 'If your computer breaks, what should you remember?', ['You still have to hand the essay in on time.', 'You will not pass the assignment.', 'You can email to check it arrived.', 'Do not print your assignment.', 'Use font size 12 and subheadings.', 'Say where the ideas came from.'], 0, 'Task 2 answer key: a computer problem does not change the deadline.'],
  ['la-07', 'listening', 'If the teacher does not write back, what can you do?', ['You still have to hand the essay in on time.', 'You will not pass the assignment.', 'Email to check that the teacher received it.', 'Do not print your assignment.', 'Use font size 12 and subheadings.', 'Say where the ideas came from.'], 2, 'Task 2 answer key: email to check the assignment was received.'],
  ['la-08', 'listening', 'If you want to be kind to trees, what should you do?', ['You still have to hand the essay in on time.', 'You will not pass the assignment.', 'You can email to check it arrived.', 'Do not print your assignment.', 'Use font size 12 and subheadings.', 'Say where the ideas came from.'], 3, 'Task 2 answer key: do not print the assignment.'],
  ['la-09', 'listening', 'If you use other people’s ideas, what must you do?', ['You still have to hand the essay in on time.', 'You will not pass the assignment.', 'You can email to check it arrived.', 'Do not print your assignment.', 'Use font size 12 and subheadings.', 'Say where the ideas came from.'], 5, 'Task 2 answer key: say where the ideas came from.'],
  ['la-10', 'listening', 'How can you make your essay easy to read?', ['You still have to hand the essay in on time.', 'You will not pass the assignment.', 'You can email to check it arrived.', 'Do not print your assignment.', 'Use font size 12, subheadings and page numbers.', 'Say where the ideas came from.'], 4, 'Task 2 answer key: use font size 12, subheadings and page numbers.'],

  ['lm-01', 'listening', 'Why can’t Diana come to class?', ['She has a different class.', 'She has a mid-term exam.', 'She has a doctor’s appointment.'], 2, 'Task 1 answer key: 1. C — a doctor’s appointment.'],
  ['lm-02', 'listening', 'Which chapters does Diana have to read?', ['17, 18, 19 and 20', '17, 19 and 20', '17 and 20'], 1, 'Task 1 answer key: 2. B — chapters 17, 19 and 20.'],
  ['lm-03', 'listening', 'Where are the articles and video available?', ['Online', 'Via email', 'In the library'], 0, 'Task 1 answer key: 3. A — online.'],
  ['lm-04', 'listening', 'When is the homework deadline?', ['Wednesday', 'Friday', 'Sunday'], 1, 'Task 1 answer key: 4. B — Friday.'],
  ['lm-05', 'listening', 'How can the teacher give Diana the practice test?', ['On Friday', 'By email', 'After the mid-term exam'], 1, 'Task 1 answer key: 5. B — by email.'],
  ['lm-06', 'listening', 'What does the office need?', ['A note from the doctor', 'An email from Diana', 'The mid-term exam'], 0, 'Task 1 answer key: 6. A — a doctor’s note.'],
  ['lm-07', 'listening', 'Diana cannot come to class next Wednesday because she has a doctor’s appointment.', trueFalse, 0, 'Task 2 answer key: this statement is True.'],
  ['lm-08', 'listening', 'Diana needs to read chapters 17, 18, 19 and 20.', trueFalse, 1, 'She needs chapters 17, 19 and 20, so this statement is False.'],
  ['lm-09', 'listening', 'The teacher will send the practice test to Diana by email on Wednesday.', trueFalse, 0, 'Task 2 answer key: this statement is True.'],
  ['lm-10', 'listening', 'Diana must give the teacher the doctor’s certificate before Friday.', trueFalse, 1, 'Task 2 answer key: this statement is False.'],
];

export const ORBIT_QUESTIONS = questions.map(([id, section, q, options, a, why, passage]) => ({
  id: `orbit-${id}`,
  m: 'orbit',
  section,
  variant: id.startsWith('r1-') ? 'reading-1'
    : id.startsWith('r2-') ? 'reading-2'
      : id.startsWith('r3-') ? 'reading-3'
        : id.startsWith('w1-') ? 'writing-1'
          : id.startsWith('w2-') ? 'writing-2'
            : id.startsWith('w3-') ? 'writing-3'
              : id.startsWith('lf-') ? 'listening-free-time'
                : id.startsWith('la-') ? 'listening-assignment'
                  : 'listening-missing-class',
  a,
  why,
  ...(passage ? { passage } : {}),
  ru: { q, o: options.slice() },
  kk: { q, o: options.slice() },
}));

export const ORBIT_CHOICES = [
  { id: 'random-10', ru: '10 случайных вопросов', kk: '10 кездейсоқ сұрақ', count: 10 },
  { id: 'reading-1', ru: 'Reading · Вариант 1', kk: 'Reading · 1-нұсқа', variant: 'reading-1' },
  { id: 'reading-2', ru: 'Reading · Вариант 2', kk: 'Reading · 2-нұсқа', variant: 'reading-2' },
  { id: 'reading-3', ru: 'Reading · Вариант 3', kk: 'Reading · 3-нұсқа', variant: 'reading-3' },
  { id: 'writing-1', ru: 'Writing · Вариант 1', kk: 'Writing · 1-нұсқа', variant: 'writing-1' },
  { id: 'writing-2', ru: 'Writing · Вариант 2', kk: 'Writing · 2-нұсқа', variant: 'writing-2' },
  { id: 'writing-3', ru: 'Writing · Вариант 3', kk: 'Writing · 3-нұсқа', variant: 'writing-3' },
  { id: 'listening-free-time', ru: 'Listening · Свободное время', kk: 'Listening · Бос уақыт', variant: 'listening-free-time' },
  { id: 'listening-assignment', ru: 'Listening · Инструкции к заданию', kk: 'Listening · Тапсырма нұсқаулары', variant: 'listening-assignment' },
  { id: 'listening-missing-class', ru: 'Listening · Пропуск занятия', kk: 'Listening · Сабақтан қалу', variant: 'listening-missing-class' },
  { id: 'all', ru: 'Все 106 вопросов', kk: 'Барлық 106 сұрақ', all: true },
];
