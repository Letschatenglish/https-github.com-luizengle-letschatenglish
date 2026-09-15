// Original classroom prompts. Ranks and points are authored game values, not survey data.
// Six distinct answers per board; each board totals 100 points.
const groups = {
'Everyday English': `Name something people do before leaving for work.|Eat breakfast|Take a shower|Brush their teeth|Get dressed|Pack a bag|Check the weather
Name something people carry in a bag.|A phone|Keys|A wallet|A water bottle|A notebook|An umbrella
Name something people do on a rainy afternoon at home.|Read a book|Watch a film|Cook a meal|Play a board game|Take a nap|Listen to music
Name something people clean in a kitchen.|The dishes|The floor|The worktop|The sink|The cooker|The fridge
Name something you might borrow from a neighbour.|A ladder|A tool|A cup of sugar|A chair|A charger|An umbrella
Name a reason someone might be late.|Heavy traffic|Missing the bus|Oversleeping|Bad weather|Losing their keys|A delayed train
Name something people do before going to bed.|Brush their teeth|Set an alarm|Read a book|Put on pyjamas|Turn off the lights|Lock the door
Name a place where people often wait in line.|A supermarket|A bank|An airport|A cinema|A bus stop|A bakery
Name something you might hear in a busy street.|Car horns|People talking|Bus engines|A dog barking|A bicycle bell|Music
Name something people put on a shopping list.|Milk|Bread|Eggs|Fruit|Rice|Soap
Name something people do when moving house.|Pack boxes|Hire a van|Label belongings|Clean rooms|Change their address|Unpack furniture
Name a reason someone might make a phone call.|Arrange a meeting|Ask for help|Book an appointment|Share good news|Check on a friend|Order food
Name something people recycle.|Paper|Glass bottles|Metal cans|Cardboard|Plastic bottles|Old electronics`,
'Phrasal Verbs': `Name a phrasal verb used in a morning routine.|Wake up|Get up|Put on|Turn on|Head out|Drop off
Name a phrasal verb containing get.|Get up|Get on|Get off|Get back|Get over|Get along
Name a phrasal verb containing look.|Look for|Look after|Look up|Look into|Look out|Look back
Name a phrasal verb containing turn.|Turn on|Turn off|Turn up|Turn down|Turn around|Turn into
Name a phrasal verb containing take.|Take off|Take out|Take back|Take over|Take after|Take apart
Name a phrasal verb containing put.|Put on|Put away|Put off|Put out|Put down|Put up with
Name a phrasal verb containing go.|Go out|Go back|Go on|Go away|Go over|Go through
Name a phrasal verb containing come.|Come in|Come back|Come over|Come along|Come across|Come up with
Name a phrasal verb containing pick.|Pick up|Pick out|Pick on|Pick at|Pick off|Pick apart
Name a phrasal verb containing break.|Break down|Break up|Break in|Break out|Break off|Break into
Name a phrasal verb used when tidying a home.|Clean up|Put away|Throw away|Pick up|Wipe down|Sort out
Name a phrasal verb useful when talking about study.|Look up|Write down|Read over|Hand in|Catch up|Figure out
Name a phrasal verb useful when talking about travel.|Set off|Check in|Check out|Get on|Get off|Stop over`,
'Idioms': `Name an idiom that includes an animal.|Let the cat out of the bag|Hold your horses|A fish out of water|The elephant in the room|A dark horse|The lion's share
Name an idiom that includes a food word.|A piece of cake|Spill the beans|The icing on the cake|In a nutshell|Not my cup of tea|Bring home the bacon
Name an idiom that includes a colour.|Out of the blue|A grey area|See red|A white lie|The green light|Once in a blue moon
Name an idiom that includes a body part.|Break a leg|Keep an eye on|Cost an arm and a leg|Lend a hand|Get cold feet|Play it by ear
Name an idiom that includes weather or the sky.|Under the weather|On cloud nine|A storm in a teacup|Every cloud has a silver lining|Save for a rainy day|A bolt from the blue
Name an expression about being very happy.|Over the moon|On top of the world|On cloud nine|Walking on air|In seventh heaven|Grinning from ear to ear
Name an idiom that can describe a difficult situation.|In hot water|In a tight spot|Between a rock and a hard place|Up against the wall|On thin ice|In deep water
Name an idiomatic expression about keeping a secret.|Keep it under your hat|Keep it to yourself|My lips are sealed|Keep mum|Don't breathe a word|Keep it under wraps
Name an idiom that contains time.|Time flies|Time is money|In the nick of time|Kill time|A race against time|Only time will tell
Name an idiom that includes a number.|Second to none|Two heads are better than one|At sixes and sevens|On cloud nine|A hundred and one things|Back to square one
Name an idiom that includes a money word.|A penny for your thoughts|Break the bank|Money talks|A cash cow|A dime a dozen|The million-dollar question
Name an expression used to encourage someone.|Hang in there|Keep your chin up|You've got this|Go for it|Don't give up|Keep going
Name an idiom that includes a place or building.|Hit the road|Back to square one|Drive someone up the wall|Get a foot in the door|Go the extra mile|Burn your bridges`,
'Travel': `Name something people pack for a beach holiday.|Swimwear|Sunscreen|A towel|Sunglasses|Sandals|A hat
Name something you might show at an airport.|A passport|A boarding pass|A visa|An identity card|A baggage receipt|A booking confirmation
Name something you can ask for at a hotel reception.|A room key|Extra towels|The Wi-Fi password|A map|A wake-up call|A taxi
Name a way to travel around a city.|By bus|By train|On foot|By bicycle|By taxi|By underground
Name something tourists take photographs of.|Landmarks|Landscapes|Food|Buildings|Wildlife|Street art
Name a problem a traveller might have.|A lost passport|A delayed flight|Missing luggage|A flat tyre|A cancelled booking|Getting lost
Name something people buy as a souvenir.|A postcard|A magnet|A T-shirt|A key ring|Local crafts|Local sweets
Name a place people visit on a city tour.|A museum|A park|A market|A cathedral|A castle|A town square
Name something you might ask about before booking a room.|The price|The location|Breakfast|Parking|Check-in time|Cancellation rules
Name something you see at a train station.|Platforms|Trains|Ticket machines|Departure boards|Benches|Luggage
Name something people do on a camping trip.|Put up a tent|Cook outdoors|Go hiking|Watch wildlife|Look at the stars|Tell stories
Name something you might rent on holiday.|A car|A bicycle|A flat|A surfboard|A boat|Ski equipment
Name a word or phrase used when giving directions.|Turn left|Turn right|Go straight|Across from|Next to|At the corner`,
'Work': `Name something people do at the start of a working day.|Check email|Plan tasks|Attend a meeting|Open their computer|Greet colleagues|Review a schedule
Name something found on an office desk.|A computer|A keyboard|A notebook|A pen|A phone|A lamp
Name a reason to speak to a manager.|Ask for leave|Report a problem|Request feedback|Discuss a deadline|Suggest an idea|Ask for training
Name something people do during a lunch break.|Eat a meal|Go for a walk|Chat with colleagues|Read|Run an errand|Rest
Name a quality of a helpful colleague.|Patient|Reliable|Friendly|Organised|Honest|Supportive
Name something you prepare before a job interview.|A CV|Examples of your work|Questions to ask|Suitable clothes|Directions|Information about the company
Name a job that often involves working outdoors.|Gardener|Farmer|Builder|Postal worker|Lifeguard|Tour guide
Name a job that involves helping people.|Nurse|Teacher|Firefighter|Counsellor|Care worker|Paramedic
Name a reason someone might change jobs.|Better pay|Career growth|A shorter commute|Flexible hours|A new interest|A healthier workplace
Name something new employees need to learn.|Safety rules|Team names|Work procedures|Software tools|Working hours|Company policies
Name a safety item people might use at work.|A helmet|Gloves|Goggles|Safety boots|A high-visibility vest|Ear protection
Name something people include in a CV.|Work experience|Education|Skills|Contact details|Qualifications|Languages
Name something you might do before finishing work.|Save files|Send an update|Tidy your desk|Plan tomorrow|Log out|Switch off equipment`,
'Food': `Name something people eat for breakfast.|Toast|Eggs|Cereal|Fruit|Yoghurt|Porridge
Name a vegetable people put in a salad.|Lettuce|Tomato|Cucumber|Carrot|Onion|Pepper
Name something you might order in a café.|Coffee|Tea|Hot chocolate|A sandwich|A slice of cake|Juice
Name a way to cook potatoes.|Boil them|Bake them|Fry them|Roast them|Steam them|Grill them
Name a kitchen tool used to prepare food.|A knife|A chopping board|A peeler|A grater|A whisk|A rolling pin
Name a word that describes how food tastes.|Sweet|Salty|Sour|Bitter|Spicy|Savoury
Name something a waiter might bring to a table.|A menu|Water|Cutlery|Napkins|Food|The bill
Name a fruit with a peel or skin people often remove.|Banana|Orange|Pineapple|Kiwi|Mango|Grapefruit
Name something people keep in a freezer.|Ice cream|Frozen peas|Ice cubes|Fish|Meat|Frozen pizza
Name an ingredient used to make a cake.|Flour|Sugar|Eggs|Butter|Baking powder|Milk
Name a reason a customer might send a meal back.|It is cold|It is undercooked|It is burnt|It is the wrong order|It contains an unwanted ingredient|It has a foreign object in it
Name something people take to a picnic.|Sandwiches|Fruit|Water|A blanket|Plates|Napkins
Name a polite request someone might make in a restaurant.|Could we see the menu?|Could we have some water?|Could I have the bill?|Could we sit outside?|Could I have a spoon?|Could I have this without onions?`,
'School': `Name something students carry in a school bag.|Books|Pencils|An eraser|A ruler|A lunch box|A water bottle
Name a subject students study at school.|English|Maths|Science|History|Geography|Art
Name something teachers write on a board.|The date|Homework|Instructions|Examples|New words|A lesson title
Name a place you might find in a school.|A classroom|A library|A playground|A canteen|A gym|A science lab
Name something students do to prepare for a test.|Review notes|Practise questions|Make flashcards|Read the textbook|Study with friends|Get enough sleep
Name a classroom instruction.|Open your books|Work in pairs|Listen carefully|Raise your hand|Write your name|Close the door
Name something students do in a group project.|Share ideas|Divide tasks|Research a topic|Make slides|Practise a presentation|Check each other's work
Name something you can ask a teacher for help with.|A word's meaning|Pronunciation|Homework instructions|A grammar rule|A calculation|Exam preparation
Name an activity students do in an English lesson.|Read a story|Practise speaking|Listen to audio|Write sentences|Play a word game|Learn vocabulary
Name something a student might forget to bring.|Homework|A textbook|A pen|A calculator|Sports clothes|A lunch box
Name a way to practise English outside class.|Listen to podcasts|Read short stories|Watch videos|Talk to a friend|Keep a diary|Use flashcards
Name something people use to organise their study.|A timetable|A calendar|A to-do list|Folders|Labels|Reminders
Name a school event students might attend.|A sports day|A concert|A science fair|A school play|A graduation ceremony|A book fair`,
'Technology': `Name something people do on a smartphone.|Send messages|Take photos|Make calls|Use maps|Listen to music|Check the weather
Name a device people use at home.|A laptop|A tablet|A television|A printer|A router|A games console
Name a reason a video call might be difficult.|A weak connection|A muted microphone|A broken camera|Background noise|Low battery|The wrong meeting link
Name something people use a password to access.|Email|Online banking|Social media|A computer|A shopping account|A school platform
Name a file type people might attach to an email.|A PDF|A photo|A spreadsheet|A document|An audio file|A presentation
Name something you can do to a document on a computer.|Save it|Print it|Edit it|Copy it|Rename it|Delete it
Name something you might see on a keyboard.|Letters|Numbers|The space bar|The Enter key|Arrow keys|The Escape key
Name a problem someone might ask technical support about.|A forgotten password|A frozen screen|A printer error|A lost connection|A failed update|A missing file
Name something people should avoid sharing publicly online.|Passwords|Bank details|Recovery codes|A home address|Identity documents|Private messages
Name something you can do with a photo app.|Crop a photo|Rotate a photo|Adjust brightness|Add a filter|Make an album|Share a photo
Name something people search for online.|Recipes|Directions|News|Word meanings|Opening hours|Product information
Name a way to make a device's battery last longer.|Lower screen brightness|Close unused apps|Use battery saver|Turn off Bluetooth|Shorten screen timeout|Limit background activity
Name something you might click in an online shop.|A product image|Add to basket|A size option|Customer reviews|Checkout|Delivery details`,
'Grammar': `Name an irregular verb whose past form changes spelling.|Go|Eat|See|Take|Write|Buy
Name a regular verb that takes -ed in the past.|Walk|Play|Clean|Watch|Help|Open
Name an uncountable noun used for food or drink.|Water|Rice|Milk|Flour|Sugar|Butter
Name a countable noun for something in a classroom.|Chair|Desk|Book|Pencil|Window|Bag
Name a word that can introduce a question.|What|Where|When|Who|Why|How
Name a frequency adverb.|Always|Usually|Often|Sometimes|Rarely|Never
Name a preposition used to describe location.|In|On|Under|Behind|Beside|Between
Name a modal verb.|Can|Could|May|Might|Should|Must
Name a subject pronoun.|I|You|He|She|We|They
Name a comparative adjective.|Bigger|Smaller|Faster|Slower|Better|Worse
Name a word that can connect two clauses.|And|But|Because|Although|While|If
Name a time expression often used with the past simple.|Yesterday|Last week|Two days ago|Last year|In 2010|The day before yesterday
Name a possessive adjective.|My|Your|His|Her|Our|Their`,
'Pronunciation': `Name a word that rhymes with cat.|Bat|Hat|Mat|Rat|Sat|Flat
Name a word that rhymes with day.|Say|Play|Way|Stay|May|Away
Name a word that rhymes with light.|Night|Right|Bright|Flight|White|Sight
Name a word that rhymes with blue.|True|Shoe|New|Two|Few|Clue
Name a word with a silent initial k.|Know|Knee|Knife|Knock|Knit|Knot
Name a word with a silent initial w.|Write|Wrong|Wrist|Wrap|Wreck|Wrestle
Name a word beginning with the sh sound.|Ship|Shop|Sheep|Shoe|Short|Shower
Name a word beginning with the ch sound in chair.|Cheese|Chicken|Child|Chocolate|Chin|Choose
Name a word beginning with the th sound in think.|Three|Thank|Thin|Thick|Thirsty|Thursday
Name a word beginning with the th sound in this.|That|These|Those|They|Them|There
Name a two-syllable word for something you might see at home.|Table|Sofa|Window|Mirror|Pillow|Shower
Name a regular past-tense form ending in the sound /t/.|Walked|Helped|Watched|Kissed|Laughed|Washed
Name a regular past-tense form ending in the sound /ɪd/.|Wanted|Needed|Started|Ended|Visited|Waited`,
'Conversation': `Name a friendly way to greet someone.|Hello|Hi|Good morning|Good afternoon|Good evening|Hey
Name something you might ask when meeting someone new.|What's your name?|Where are you from?|What do you do?|What do you like doing?|How do you know the host?|Is this your first visit?
Name a way to ask someone to repeat something.|Could you repeat that?|Could you say that again?|Sorry, what was that?|Pardon?|Could you repeat the last part?|I didn't catch that.
Name a way to thank someone.|Thank you|Thanks a lot|I really appreciate it|That's very kind of you|Many thanks|Thanks for your help
Name a way to apologise.|I'm sorry|My apologies|I'm so sorry about that|Please forgive me|Sorry for the mistake|I apologise
Name a way to end a friendly conversation.|See you later|It was nice talking to you|Have a good day|Talk to you soon|Take care|Bye for now
Name a way to ask for someone's opinion.|What do you think?|How do you feel about it?|What's your view?|Do you agree?|What would you suggest?|How does that sound?
Name a way to show you are listening.|I see|That makes sense|Really?|Right|Go on|I understand
Name a way to invite a friend to do something.|Would you like to join us?|Do you want to come?|How about getting a coffee?|Shall we go for a walk?|Are you free for lunch?|Why don't we watch a film?
Name a polite way to decline an invitation.|Thanks, but I can't|Maybe another time|I'm afraid I'm busy|Sorry, I have other plans|I'd love to, but I'm working|Thanks for asking, but not today
Name a topic friends might discuss over coffee.|Weekend plans|Hobbies|Films|Food|Travel|Work
Name a way to offer help.|Can I help?|Do you need a hand?|Let me help you|Would you like some help?|What can I do?|Shall I carry that?
Name a phrase for asking someone to speak more slowly.|Could you speak more slowly?|A little slower, please|Could you slow down?|Please say that slowly|Could you take it a bit slower?|Would you mind speaking slowly?`,
'Business English': `Name something included in a meeting agenda.|The meeting topic|The start time|Discussion items|The participants|The location|Time for questions
Name something people discuss in a project update.|Progress|Deadlines|Budget|Risks|Next steps|Resources
Name something you might include in a business email.|A subject line|A greeting|The main message|A request|A closing|A signature
Name something a customer might ask about a product.|Price|Availability|Features|Warranty|Delivery time|Return policy
Name something a company might measure.|Sales|Costs|Profit|Customer satisfaction|Delivery times|Staff turnover
Name a department found in a company.|Sales|Marketing|Finance|Human resources|Customer service|Information technology
Name a polite way to ask for clarification in a meeting.|Could you explain that?|What do you mean by that?|Could you give an example?|Could you clarify the deadline?|Have I understood correctly?|Could you go over that again?
Name something to check before giving a presentation.|The slides|The projector|The microphone|The timing|The internet connection|The audience size
Name a reason a business might contact a supplier.|Place an order|Request a quotation|Check delivery|Report damaged goods|Discuss payment terms|Ask about stock
Name something an invoice usually includes.|An invoice number|A date|A seller's name|A description of goods|An amount due|Payment details
Name something a team might negotiate.|Price|A deadline|A payment schedule|Delivery terms|The scope of work|Contract length
Name a way to politely disagree in a meeting.|I see it differently|I have some concerns|I'm not sure I agree|Could we consider another option?|I understand, but I suggest a different approach|I take your point, but I have a different view
Name something to do after a business meeting.|Send the minutes|Confirm action items|Assign tasks|Update the schedule|Share documents|Arrange a follow-up`
};
export const POINTS = Object.freeze([30, 25, 18, 12, 9, 6]);
export const BANK = Object.freeze(Object.entries(groups).flatMap(([category, text], c) => text.split('\n').map((line, i) => {
  const [prompt, ...answers] = line.split('|');
  return Object.freeze({id:`showdown-${c+1}-${i+1}`, category, prompt, answers:Object.freeze(answers.map((text, rank) => Object.freeze({text, points:POINTS[rank]})))});
})));
export const CATEGORIES = Object.freeze(Object.keys(groups));
