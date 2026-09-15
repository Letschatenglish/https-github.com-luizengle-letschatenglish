(function(){
'use strict';
// Each row is an independently written situation. Brackets mark the tested
// form and plausible distractors; no name substitution or numbered padding.
const lessons={
'subject-pronouns': [`
My sister repairs bicycles. [She|Her|Hers] works in a small garage.
The kittens are hungry. [They|Them|Their] are waiting beside the bowl.
This bridge is very old. [It|Its|They] needs repairs.
My brother and I share a flat. [We|Us|Our] split the rent.
Are [you|your|yours] ready to order, sir?
The goalkeeper is my uncle. [He|Him|His] saved the penalty.
Nobody else volunteered, so [I|me|my] led the tour.
The musicians arrived early. [They|Them|Their] needed a sound check.
My aunt grows herbs. [She|Her|Hers] dries them in the kitchen.
The door will not shut because [it|its|they] is swollen.
You and your cousin look tired. Did [you|your|yours] sleep well?
Our team won, and [we|us|our] celebrated together.
That man is the conductor. [He|Him|His] checks the tickets.
My daughter loves astronomy. [She|Her|Hers] built a telescope.
The scissors are blunt. [They|Them|It] need sharpening.
As your guide, [I|me|my] will explain the safety rules.
The library opens late today because [it|its|they] is being cleaned.
My grandparents have moved. [They|Them|Their] now live near the sea.
Your father called. [He|Him|His] wants to speak to you.
My colleague and I disagree, but [we|us|our] respect each other.
Is [she|her|hers] the woman who designed this garden?
Can [you|your|yours] hear the announcement at the back?
The engine stopped when [it|its|they] overheated.
My neighbors compost everything. [They|Them|Their] waste very little.
My son is learning to swim. [He|Him|His] practices on Fridays.
When I was small, [I|me|my] collected shells.
The nurse smiled as [she|her|hers] handed me the form.
Our class raised enough money, so [we|us|our] adopted a rescue dog.
The clouds look heavy. [They|Them|Their] may bring snow.
Your parcel is here, but [it|its|they] feels unusually light.
My husband makes pottery. [He|Him|His] sells bowls at the market.
You two missed the briefing. Do [you|your|yours] need a summary?
The twins are quiet because [they|them|their] are reading.
My grandmother is ninety, and [she|her|hers] still dances.
Between us, [I|me|my] think the second plan is better.
This soup smells wonderful. Is [it|its|they] ready?
Our hiking group got lost, but [we|us|our] found the trail again.
The actor forgot his lines, so [he|him|his] improvised.
My niece is a volunteer. [She|Her|Hers] delivers meals.
Those shoes are wet. [They|Them|Their] should stay outside.
You are the experts. What do [you|your|yours] recommend?
The ladder is unstable. [It|Its|They] could fall.
My parents and I speak Spanish at home. [We|Us|Our] also speak English.
The boy by the window looks upset. Has [he|him|his] lost something?
My friend is a pilot. [She|Her|Hers] flies cargo planes.
After everyone left, [I|me|my] locked the hall.
The lights went out just as [they|them|their] were starting the film.
This umbrella belongs to the hotel. [It|Its|They] must stay here.
My cousin and I bake bread. [We|Us|Our] use a sourdough starter.
Did [you|your|yours] enjoy your first diving lesson?
The woman at reception says [she|her|hers] can help us.
My nephew fell asleep while [he|him|his] was eating.
The instructions are unclear. [They|Them|Their] need rewriting.
As a beginner, [I|me|my] prefer a slower class.
The station is closed because [it|its|they] flooded overnight.
My teammates trust me, and [I|me|my] trust them.
The dancers bowed after [they|them|their] finished the performance.
My mother teaches coding. [She|Her|Hers] uses simple examples.
My father and I planted trees. [We|Us|Our] water them daily.
That cyclist has no helmet. [He|Him|His] should wear one.
Your camera looks expensive. Does [it|its|they] record video?
My sisters run a bakery. [They|Them|Their] start before dawn.
You know this neighborhood. Where would [you|your|yours] park?
The interviewer asked whether [I|me|my] could start on Monday.
My wife has a cold, so [she|her|hers] is staying home.
Our choir needs practice before [we|us|our] perform publicly.
`, 'A subject pronoun performs the action: I, you, he, she, it, we or they.'],
'object-pronouns': [`
I dropped my keys. Could you pick [them|they|their] up?
The receptionist asked [me|I|my] to sign the register.
My aunt is at the station. Please collect [her|she|hers].
We cannot find the entrance. Can you show [us|we|our]?
Your grandfather called. You should phone [him|he|his] back.
This recipe is confusing. Please explain [it|its|they] to me.
I saved a seat for [you|your|yours] near the front.
The coach praised [us|we|our] after the match.
My brother forgot his lunch. I brought [him|he|his] a sandwich.
These forms are ready. Please give [them|they|their] to the clerk.
The baby is crying. Could you hold [her|she|hers] briefly?
My boss invited [me|I|my] to the conference.
That shelf is loose. Do not put anything on [it|its|they].
We are new here. Nobody knows [us|we|our] yet.
I saw your son and waved to [him|he|his].
These photos belong to you. I will send [them|they|their] tonight.
Your advice helped [me|I|my] make a decision.
The cashier returned my card and thanked [me|I|my].
My sister needs a partner. Will you dance with [her|she|hers]?
The guide waited for [us|we|our] outside the cave.
I found your wallet and handed [it|its|they] to security.
Those children look lost. Let us help [them|they|their].
The dentist told [him|he|his] to avoid sweets.
I have something important to tell [you|your|yours].
My grandmother cannot carry that box. Please assist [her|she|hers].
The judge listened to [us|we|our] carefully.
Your message surprised [me|I|my] this morning.
I like these curtains. Where did you buy [them|they|their]?
My uncle is retiring. We are organizing a party for [him|he|his].
The dog brought a stick and dropped [it|its|they] at my feet.
Our neighbors offered [us|we|our] fresh vegetables.
I trust your judgment and agree with [you|your|yours].
The teacher gave [her|she|hers] another chance.
My cousins are visiting. I will meet [them|they|their] at arrivals.
The guard recognized [me|I|my] from yesterday.
That chair is broken. Please do not sit on [it|its|they].
My father loves chess. I often play against [him|he|his].
The storm forced [us|we|our] to turn back.
Your daughter won a prize. Please congratulate [her|she|hers].
These vegetables are fresh. Wash [them|they|their] before cooking.
The conductor asked [me|I|my] for my ticket.
We received a map, but nobody explained [it|its|they].
I owe [you|your|yours] an apology for being late.
The photographer arranged [us|we|our] in two rows.
My nephew is shy. Please be patient with [him|he|his].
Those batteries are empty. Recycle [them|they|their] properly.
The nurse brought [her|she|hers] a glass of water.
Could you lend [me|I|my] a ruler?
Our landlord gave [us|we|our] permission to paint.
I heard a strange sound. Did you hear [it|its|they] too?
My brother injured his ankle. The doctor examined [him|he|his].
The flowers need water. I will water [them|they|their] now.
Your story reminded [me|I|my] of my childhood.
My friend feels lonely. I invited [her|she|hers] to dinner.
The shopkeeper showed [us|we|our] several rugs.
This bus goes downtown. We can take [it|its|they].
I made these biscuits especially for [you|your|yours].
The manager introduced [him|he|his] to the new staff.
Your glasses are on the desk. Do not forget [them|they|their].
The librarian found [me|I|my] a quieter study space.
My sister sent a postcard. I must thank [her|she|hers].
The security officer escorted [us|we|our] to the exit.
I borrowed this drill. I need to return [it|its|they].
The audience applauded [them|they|their] for several minutes.
My son asked for help, so I sat beside [him|he|his].
The instructor will demonstrate the movement for [you|your|yours].
`, 'After a verb or preposition, use an object pronoun: me, you, him, her, it, us or them.'],
'possessive-adjectives': [`
I cannot unlock the door because I lost [my|mine|me] key.
She checks [her|hers|she] mirrors before reversing.
We take [our|ours|us] recycling out on Tuesdays.
The bird is feeding [its|it's|it] chicks.
They painted [their|theirs|them] fence green.
He forgot [his|him|he] password again.
Please write [your|yours|you] address clearly.
My sister keeps [her|hers|she] passport in a safe.
Our children clean [their|theirs|them] boots outside.
I am saving for [my|mine|me] first bicycle.
The hotel has renovated [its|it's|it] lobby.
We need to renew [our|ours|us] library cards.
My father repairs [his|him|he] own fishing nets.
You should check [your|yours|you] tire pressure.
The artists are displaying [their|theirs|them] paintings.
My grandmother grows roses in [her|hers|she] garden.
I left [my|mine|me] headphones on the train.
The museum changed [its|it's|it] opening hours.
We invited the neighbors to [our|ours|us] barbecue.
My nephew tied [his|him|he] shoelaces without help.
Remember to bring [your|yours|you] swimming cap.
The students submitted [their|theirs|them] essays online.
My aunt sold [her|hers|she] motorbike yesterday.
I have a hole in [my|mine|me] jacket pocket.
The company trains [its|it's|it] staff every month.
We missed [our|ours|us] connection because of fog.
The actor thanked [his|him|he] drama teacher.
Can you describe [your|yours|you] symptoms?
The farmers stored [their|theirs|them] grain before the rain.
My daughter practices [her|hers|she] violin after school.
I need to charge [my|mine|me] phone before leaving.
The robot has sensors on [its|it's|it] arms.
We brought [our|ours|us] own cups to the festival.
My cousin polished [his|him|he] shoes for the interview.
Have you finished [your|yours|you] application?
The campers packed [their|theirs|them] tents at sunrise.
My mother left [her|hers|she] reading glasses upstairs.
I can hear [my|mine|me] name being called.
The tree loses [its|it's|it] leaves in autumn.
We are proud of [our|ours|us] neighborhood volunteers.
The mechanic wiped [his|him|he] hands on a cloth.
Protect [your|yours|you] skin from strong sunlight.
The guests collected [their|theirs|them] coats from reception.
My wife moved [her|hers|she] desk closer to the window.
I wrote [my|mine|me] emergency contact on the form.
The train reached [its|it's|it] final stop at midnight.
We are rehearsing [our|ours|us] wedding speeches.
My brother takes [his|him|he] coffee without sugar.
Does [your|yours|you] insurance cover this damage?
The runners pinned numbers to [their|theirs|them] shirts.
My niece chose [her|hers|she] birthday cake herself.
I keep [my|mine|me] receipts in this envelope.
The puppy chewed [its|it's|it] new blanket.
We should confirm [our|ours|us] reservation today.
The chef sharpened [his|him|he] knife carefully.
Please remove [your|yours|you] shoes before entering.
The musicians tuned [their|theirs|them] instruments backstage.
My sister updated [her|hers|she] professional profile.
I cannot remember [my|mine|me] locker number.
The school has installed solar panels on [its|it's|it] roof.
We donated [our|ours|us] old furniture to charity.
My grandfather showed me [his|him|he] stamp collection.
Keep [your|yours|you] boarding pass handy.
The climbers checked [their|theirs|them] ropes twice.
My friend decorated [her|hers|she] balcony with lights.
I am teaching [my|mine|me] dog to wait patiently.
`, 'A possessive adjective comes before a noun. Its has no apostrophe when it shows possession.'],
'possessive-pronouns': [`
This seat belongs to me. It is [mine|my|me].
That scarf belongs to her. It is [hers|her|she].
We bought this tent together. It is [ours|our|us].
Those skates belong to the twins. They are [theirs|their|them].
You paid for the last ticket, so it is [yours|your|you].
The blue helmet belongs to him. It is [his|him|he].
My room is small; [hers|her|she] has a balcony.
Our taxi has arrived. Is that one [yours|your|you]?
Their garden gets more sunlight than [ours|our|us].
I brought a packed lunch. Have you brought [yours|your|you]?
Her handwriting is neater than [mine|my|me].
We have our results, but they are still waiting for [theirs|their|them].
Your dog is friendly; [ours|our|us] is rather nervous.
That mug is not yours. It is [mine|my|me].
His gloves are black, and [hers|her|she] are red.
Their apartment is directly above [ours|our|us].
I cannot use your login. I need [mine|my|me].
You have your opinion, and we have [ours|our|us].
My suitcase is lighter than [his|him|he].
She lost her umbrella, so I lent her [mine|my|me].
We brought our tools. Did the builders bring [theirs|their|them]?
This charger is compatible with my phone but not [yours|your|you].
Our proposal was accepted; [theirs|their|them] was rejected.
I recognize her coat. The woolen one is [hers|her|she].
He offered me his desk, but I prefer [mine|my|me].
Your soup looks hotter than [ours|our|us].
The silver necklace belongs to you. It is [yours|your|you].
They washed their windows; we still need to wash [ours|our|us].
My ticket includes lunch. Does [yours|your|you]?
The corner office belongs to her now. It is [hers|her|she].
Your children are older than [mine|my|me].
Our bags are waterproof; [theirs|their|them] are not.
This assignment is mine, and that one is [his|him|he].
You can borrow our ladder until you find [yours|your|you].
Her idea solved the problem better than [mine|my|me].
The bigger locker belongs to us. It is [ours|our|us].
Their flight leaves before [hers|her|she].
I have returned your notebook. Where is [mine|my|me]?
My parents have a caravan. That green one is [theirs|their|them].
You finished your puzzle faster than I finished [mine|my|me].
Our team scored twice, but [yours|your|you] scored three times.
He left his bicycle outside. Is the rusty one [his|him|he]?
She has her own calculator. Please give her [hers|her|she].
Our washing machine is quieter than [theirs|their|them].
I signed my copy. Please sign [yours|your|you].
Your invitation arrived today; [mine|my|me] arrived yesterday.
The campsite with the yellow flag is [ours|our|us]; we booked it.
Their answer differs from [his|him|he].
She wears a uniform similar to [mine|my|me].
We have paid our share. Have they paid [theirs|their|them]?
This painting belongs to you and your sister. It is [yours|your|you].
My grandparents' house is older than [ours|our|us].
I prefer my tea strong, but she likes [hers|her|she] weak.
He parked beside my car because there was no space near [his|him|he].
Your reservation is confirmed, but [mine|my|me] is still pending.
These seats belong to our group. They are [ours|our|us].
Her pronunciation is clearer than [theirs|their|them].
I have checked my answers. Now check [yours|your|you].
Their schedule is more flexible than [ours|our|us].
My sister designed that logo. The design is [hers|her|she].
You brought a towel, but I forgot [mine|my|me].
He has a key to the shed. Ask to borrow [his|him|he].
Our neighborhood is quieter than [theirs|their|them].
I like your choice of music better than [hers|her|she].
The decision belongs to you alone. It is [yours|your|you].
We collected our certificates; she will collect [hers|her|she] tomorrow.
`, 'A possessive pronoun replaces a possessive adjective and noun: mine, yours, his, hers, ours or theirs.'],
'reflexive-pronouns': [`
I cut [myself|me|mine] while chopping onions.
She taught [herself|her|hers] to repair radios.
We introduced [ourselves|us|our] at the workshop.
The children dressed [themselves|them|their] for school.
He blamed [himself|him|his] for the delay.
Did you make this shelf [yourself|you|yours], Ben?
The door closed by [itself|it|its] in the wind.
Please help [yourselves|yourself|you] to fruit, everyone.
I reminded [myself|me|mine] to breathe slowly.
My sister looked at [herself|her|hers] in the mirror.
We enjoyed [ourselves|us|ours] at the street festival.
The players congratulated [themselves|them|their] after winning.
My father injured [himself|him|his] lifting a sofa.
You should be proud of [yourself|you|yours], Maya.
The cat washed [itself|it|its] after eating.
You two can organize the picnic [yourselves|yourself|you].
I bought [myself|me|mine] a birthday present.
The actress prepared [herself|her|hers] for a difficult role.
We found [ourselves|us|our] in the wrong queue.
The hikers protected [themselves|them|their] from mosquitoes.
He introduced [himself|him|his] as the new librarian.
Please make [yourself|you|yours] comfortable while you wait, Ana.
The machine switches [itself|it|its] off automatically.
Children, do not hurt [yourselves|yourself|you] on those rocks.
I challenged [myself|me|mine] to read a book each week.
She burned [herself|her|hers] on the hot tray.
We asked [ourselves|us|our] whether the trip was necessary.
The students recorded [themselves|them|their] speaking English.
He saw [himself|him|his] on the security monitor.
You can check the answer [yourself|you|yours], Leo.
The wound healed by [itself|it|its].
You and Kim should give [yourselves|yourself|you] a break.
I promised [myself|me|mine] an early night.
My grandmother still cooks for [herself|her|hers].
We built the greenhouse [ourselves|us|our].
The guests served [themselves|them|their] from the buffet.
He made [himself|him|his] a cup of tea.
Do not blame [yourself|you|yours] for the weather, Sara.
The computer restarted [itself|it|its] after the update.
Please introduce [yourselves|yourself|you] one at a time, students.
I caught [myself|me|mine] repeating the same excuse.
She paid for the course [herself|her|hers].
We kept [ourselves|us|our] warm with extra blankets.
The puppies amused [themselves|them|their] with an empty box.
He shaved [himself|him|his] without a mirror.
Did you repair the leak by [yourself|you|yours], Tom?
The baby bird fed [itself|it|its] for the first time.
You both need to pace [yourselves|yourself|you] during the race.
I found [myself|me|mine] humming the same tune.
She congratulated [herself|her|hers] on finishing early.
We treated [ourselves|us|our] to a meal out.
The volunteers organized [themselves|them|their] into teams.
He convinced [himself|him|his] that the noise was harmless.
Look after [yourself|you|yours] while you are away, Jo.
The tent collapsed on [itself|it|its].
You three should decide for [yourselves|yourself|you].
I introduced [myself|me|mine] to the family next door.
She pushed [herself|her|hers] too hard during training.
We made [ourselves|us|our] a simple breakfast.
The twins looked at [themselves|them|their] in the shop window.
He locked [himself|him|his] out of the house.
Can you explain [yourself|you|yours] more clearly, Alex?
The software updates [itself|it|its] overnight.
You and your brother must support [yourselves|yourself|you] financially.
I kept the secret to [myself|me|mine].
She reminded [herself|her|hers] where she had parked.
`, 'Use a reflexive pronoun when the subject and object are the same, or to emphasize acting without help.'],
'demonstratives': [`
[This|These|Those] apple in my hand has a bruise.
[These|This|That] earrings I am wearing were a gift.
[That|These|This] lighthouse far across the bay is still working.
[Those|That|These] mountains on the distant horizon have snow.
Could you move [this|these|those] box beside my chair?
Look at [those|that|this] birds high above the valley.
[These|This|That] cookies here on my plate are homemade.
Who lives in [that|these|this] house at the far end of the road?
[This|These|Those] is the pen I am holding.
[Those|That|This] boats out at sea look tiny.
Please try [these|this|that] shoes here beside you.
[That|These|This] painting on the opposite wall looks familiar.
I cannot reach [those|that|this] jars on the top shelf over there.
[This|These|Those] seat right next to me is available.
[These|This|That] flowers in my arms smell lovely.
Can you see [that|these|this] flashing light in the distance?
[Those|That|This] people waiting across the street are tourists.
[This|These|Those] button under my finger starts the machine.
[These|This|That] documents here need your signature.
[That|These|This] tower beyond the river is a hotel.
Take [this|these|those] scarf from my hand.
[Those|That|This] clouds far to the west look dark.
Are [these|this|that] keys beside your elbow yours?
[That|These|This] bus approaching from the far corner is ours.
I made [this|these|those] sandwich here for you.
[These|This|That] photographs in front of us show the old port.
Do you recognize [those|that|this] hikers on the distant ridge?
[That|These|This] clock over there is ten minutes slow.
[This|These|Those] room we are standing in used to be a kitchen.
[Those|That|This] flags on the far side of the stadium are new.
[These|This|That] gloves in my pocket are wet.
What is [that|these|this] noise coming from the next building?
[This|These|Those] cup beside my laptop is still hot.
[These|This|That] berries I have just picked are ripe.
[Those|That|This] windows across the courtyard reflect the sunset.
[That|These|This] tree on the far bank has fallen.
Hold [this|these|those] end of the rope here while I tie it.
[These|This|That] pages in front of you contain the instructions.
Can you read [that|these|this] sign at the distant intersection?
[Those|That|This] empty chairs at the back of the hall are reserved.
[This|These|Those] is my first visit to the museum.
[These|This|That] stairs under our feet are slippery.
[That|These|This] island on the horizon has no permanent residents.
I prefer [those|that|this] curtains in the far window.
[This|These|Those] brush in my hand is too wide.
[These|This|That] tickets I am showing you are valid today.
[Those|That|This] sheep on the distant hillside belong to my uncle.
Please point to [that|these|this] star near the moon over there.
[This|These|Those] bag at my feet contains the first-aid kit.
[These|This|That] coins on this table are from different countries.
[That|These|This] waterfall beyond the trees is enormous.
[Those|That|This] buildings across the harbor used to be warehouses.
[This|These|Those] bread I am slicing is still warm.
[These|This|That] headphones I am wearing block outside noise.
Is [that|these|this] your bicycle against the far wall?
[Those|That|This] dancers on the distant stage are wearing blue.
[This|These|Those] map spread out before us is outdated.
[These|This|That] boxes stacked here contain books.
[That|These|This] person waving from the opposite platform is my cousin.
[Those|That|This] streetlights beyond the bridge use solar power.
[This|These|Those] spoon here is for serving soup.
[These|This|That] notes in my hand summarize the meeting.
[That|These|This] red balloon high in the sky escaped from a child.
[Those|That|This] passengers at the far gate are boarding now.
[This|These|Those] desk where I am sitting can be adjusted.
[These|This|That] seedlings beside us need more water.
`, 'This and these refer to nearby things; that and those refer to more distant things. This/that are singular; these/those are plural.'],
'place-prepositions': [`
The cat is hiding [under|above|between] the bed, below the mattress.
The clock hangs [above|under|inside] the doorway, higher than the frame.
The keys are [in|on|between] the drawer; open it to find them.
The painting rests [against|inside|through] the wall without hanging from it.
The bakery is [between|under|inside] the bank and the florist.
The lamp stands [next to|inside|through] the sofa, right beside it.
The shoes are [on|in|above] the mat, touching its surface.
The garage is [behind|inside|between] the house, hidden from the street.
The fountain is [in front of|inside|under] the palace, facing its main doors.
The café is [opposite|inside|under] the cinema, across the street.
There is a tunnel [beneath|above|beside] the riverbed.
The children are sitting [around|through|inside] the campfire in a circle.
The village lies [among|between|inside] many tall hills.
A rescue helicopter hovered [over|inside|beneath] the damaged ship.
The label is [on|in|under] the bottle, stuck to the glass.
The money is [inside|above|between] the safe behind a locked door.
The bus stop is [outside|inside|under] the hospital, by the street.
The balcony is [above|under|inside] our apartment, on the floor higher up.
The rug lies [under|over|between] the dining table.
The notice is [on|in|under] the board, pinned at eye level.
The island sits [in|on|under] the middle of the lake.
The pharmacy is [at|in|under] the corner where the two roads meet.
The printer is [beside|inside|through] the computer, within easy reach.
The spare tire is [in|on|above] the trunk, under the luggage.
The stars shone [above|inside|beneath] the campsite.
The receipt fell [behind|over|inside] the cabinet, between it and the wall.
The duck is floating [on|in|under] the surface of the pond.
The parking lot is [across from|inside|under] the station, on the other side of the road.
The shelf is [below|above|inside] the window, lower than the sill.
The child sat [between|among|inside] her two parents.
The mushrooms grew [beneath|above|over] a layer of fallen leaves.
The trophy is [on|in|under] the mantelpiece, standing beside a photograph.
The lift is [at|on|under] the end of the corridor.
The puppy curled up [inside|above|between] its basket.
The shop is [near|inside|under] the station, only a two-minute walk away.
The guest room is [upstairs|underground|outside], on the first floor above us.
The cellar is [below|above|beside] the kitchen, one level down.
The climber hung [from|in|between] a rope attached to the cliff.
The badge is [on|in|under] her jacket, pinned over the pocket.
The cabin is [among|between|inside] dozens of pine trees.
The flowers stand [in|on|under] a vase filled with water.
The emergency exit is [behind|inside|under] you; turn around to see it.
The screen is [in front of|inside|under] the audience, facing their seats.
The napkin is [under|above|inside] the plate, partly covered by it.
The swallow built a nest [under|above|over] the eaves, sheltered from rain.
The castle is [on|in|under] top of the hill.
The submarine is [below|above|beside] sea level.
The speaker stood [between|among|inside] two microphones.
The sign hangs [over|inside|under] the entrance, directly overhead.
The blanket is [over|beneath|inside] the sleeping child, covering her.
The exit sign is [above|under|inside] the door handle by about two meters.
The aquarium is [next to|inside|through] reception, directly beside the desk.
The marble rolled [under|above|on] the sofa and disappeared from view.
The stamp goes [in|under|between] the top-right corner of the envelope.
The campsite is [by|inside|under] the river, close to its bank.
The bicycle is parked [against|inside|through] a tree, leaning on the trunk.
The tunnel entrance is [at|on|above] the foot of the mountain.
The fish are swimming [in|on|over] the tank.
The kitten peered out from [behind|above|over] the curtain hiding it.
The microphone is [in front of|inside|under] the singer's mouth.
The suitcase is [on|in|above] the conveyor belt, moving with it.
The fingerprints were found [on|in|under] the outside of the window glass.
The village school is [within|over|under] the town boundary, not beyond it.
The lifeboat is [alongside|inside|under] the ferry, floating next to it.
The platform is [above|below|inside] the tracks, raised for safe boarding.
The moon appeared [between|inside|under] two breaks in the clouds.
`, 'Use the spatial clues to identify the position: surface, enclosure, height, distance or relationship between objects.'],
'time-prepositions': [`
The ferry leaves [at|on|in] 6:45 tomorrow morning.
Our inspection is [on|at|in] Thursday.
The orchard blossoms [in|on|at] April.
The concert starts [at|on|in] midnight.
She was born [in|on|at] 1998.
We exchange gifts [on|at|in] Christmas Day.
The museum is quiet [in|on|at] the morning.
I usually read [at|on|in] night.
The meeting is [on|at|in] 12 June.
The harvest begins [in|on|at] autumn.
Please return the equipment [by|since|during] Friday at the latest.
We waited [for|since|during] forty minutes.
He has worked here [since|for|during] 2019.
Do not talk [during|since|for] the safety briefing.
The shop stays open [until|since|for] nine, then closes.
Wash your hands [before|since|for] preparing food.
We went for a walk [after|since|for] dinner had ended.
The baby woke up [at|on|in] dawn.
I have a dentist's appointment [on|at|in] Monday afternoon.
The new bridge opened [in|on|at] the last century.
They arrived [at|on|in] lunchtime.
We will finish [in|on|at] two hours from now.
The rent is due [on|at|in] the first day of each month.
The lake freezes [in|on|at] winter.
The alarm rings [at|on|in] seven every weekday.
I have not seen her [since|for|during] graduation day.
The lights stayed on [throughout|since|for] the entire performance.
We need the report [before|since|for] the meeting starts.
The train runs [from|since|for] six in the morning to eleven at night.
Please arrive [on|in|at] time; the doors close exactly at eight.
We reached the platform just [in|on|at] time to catch the departing train.
The festival takes place [in|on|at] July every year.
I was asleep [at|on|in] the moment the storm began.
My interview is [on|at|in] Wednesday morning.
They lived abroad [for|since|during] a decade.
The river has been polluted [since|for|during] the factory opened.
We are closed [on|at|in] public holidays.
You may collect the parcel [after|since|for] three o'clock, but not earlier.
The bread must bake [for|since|during] thirty-five minutes.
The coach arrived [at|on|in] sunset.
My parents met [in|on|at] the 1980s.
We had a picnic [on|at|in] a sunny Sunday.
The results will be available [by|since|for] noon at the latest.
Keep stirring [until|since|for] the sugar dissolves.
I felt nervous [during|since|for] my first driving lesson.
The rescue team searched [throughout|since|for] the night without stopping.
The shop reopened [on|at|in] New Year's Day.
The application window closes [at|on|in] 5 p.m. sharp.
We grow tomatoes outdoors [in|on|at] summer.
She has been awake [since|for|during] five this morning.
The path will remain closed [until|since|during] repairs are complete.
The lecture lasts [for|since|during] an hour and a half.
The guests arrived [before|since|for] the host was ready.
We check the smoke alarms [at|on|in] regular intervals.
The course begins [in|on|at] September.
My appointment falls [on|at|in] my birthday this year.
The roads are busiest [during|since|for] rush hour.
The package should arrive [within|since|during] three working days, no later.
He learned to skate [at|on|in] the age of six.
The lights turn off [at|on|in] closing time.
The documentary was filmed [in|on|at] 2021.
We stayed indoors [during|since|for] the thunderstorm.
Wait here [until|since|during] I call your name.
She finished the puzzle [in|on|at] less than ten minutes.
The first rehearsal is [on|at|in] Tuesday evening.
I brush my teeth [before|since|for] going to bed.
`, 'At marks clock times, on marks days/dates, and in marks months/years/seasons. For is duration; since is a starting point; by is a deadline; until is continuation.'],
'movement-prepositions': [`
The cyclist rode [through|over|into] the tunnel and emerged at the other end.
We walked [across|into|under] the road from one pavement to the other.
The cat jumped [onto|into|through] the table and landed on its surface.
She poured the juice [into|onto|across] the glass.
The bird flew [out of|into|onto] its cage through the open door and escaped.
The hikers climbed [up|into|through] the hill toward the summit.
The ball rolled [down|up|into] the slope toward the valley.
The bus drove [past|into|under] our stop without stopping.
He stepped [off|into|through] the train onto the platform.
The dog ran [toward|inside|onto] its owner, getting closer with every step.
The frightened deer ran [away from|into|onto] the approaching truck.
We strolled [along|into|through] the riverbank, following its edge.
The runner went [around|into|under] the track in a complete circle.
The frog leaped [over|into|through] the log without touching it.
The thief squeezed [through|onto|over] a gap in the fence.
Please take your feet [off|into|through] the seat.
The plane rose [above|into|under] the clouds and flew higher than them.
The diver swam [under|over|onto] the boat below its hull.
The children hurried [into|onto|across] the classroom through the doorway.
The suitcase fell [out of|into|onto] the open luggage compartment.
The climber lowered herself [down|up|into] the cliff face.
The procession moved [through|onto|over] the narrow streets of the old town.
A squirrel ran [up|into|across] the trunk to a high branch.
The taxi turned [into|onto|through] a small side street.
We paddled [across|into|under] the lake to the opposite shore.
The dog jumped [out of|into|onto] the pond and shook water onto us.
The marble rolled [under|over|onto] the cupboard and became unreachable.
The children ran [around|into|under] the fountain, circling it twice.
The ferry sailed [toward|onto|into] the harbor but had not reached it yet.
The goalkeeper dived [across|into|onto] the goalmouth from left to right.
The mouse slipped [behind|over|onto] the fridge and hid between it and the wall.
The passengers climbed [aboard|beneath|away from] the waiting ship.
The storm moved [away from|into|onto] the coast, leaving clearer skies behind.
The skier sped [down|up|into] the mountain toward the lodge.
She lifted the toddler [out of|into|onto] the cot and held him.
The train went [over|into|under] the bridge above the river.
We drove [through|onto|over] a forest surrounded by trees on both sides.
The player kicked the ball [into|onto|over] the goal, scoring a point.
The puppy crawled [under|over|onto] the gate through a gap at the bottom.
The waiter carried the tray [up|into|across] the stairs to the next floor.
She walked [past|into|under] the library and continued to the bakery.
The toddler climbed [onto|into|through] the chair to sit down.
Rainwater flowed [off|into|through] the roof and fell to the ground.
The path winds [around|into|under] the lake, following its shoreline.
The ambulance drove [toward|onto|inside] the hospital with its siren on.
He pulled the boat [onto|into|through] the beach until it rested on the sand.
The sun disappeared [behind|onto|under] the western hills.
The rocket shot [up|down|onto] into the sky.
We crawled [through|onto|over] the low passage and reached a chamber.
The cyclist swerved [around|into|under] the pothole to avoid it.
The puppy tumbled [off|into|through] the cushion onto the floor.
She put the letter [into|onto|across] the envelope and sealed it.
The river flows [through|onto|over] the town center between rows of houses.
The kite drifted [over|into|under] the rooftops, high above them.
He backed [out of|into|onto] the garage and drove away.
We moved [away from|into|onto] the speaker because it was too loud.
The caterpillar crawled [along|into|under] the branch from end to end.
The children slid [down|up|into] the playground slide.
A dolphin leaped [out of|into|onto] the water into the air.
The luggage traveled [through|onto|over] the scanner on a conveyor belt.
The horse jumped [over|into|through] the fence and landed beyond it.
We crossed [from|since|for] the mainland to the island by boat.
She reached [into|onto|across] her pocket to find a coin.
The dog followed us [across|into|under] the footbridge to the opposite bank.
The balloon floated [toward|onto|inside] the ceiling, rising closer to it.
The goalkeeper threw the ball [to|inside|under] a teammate waiting nearby.
`, 'Movement prepositions show direction and endpoints: into/out of, onto/off, across, through, along, past, toward and away from.'],
'articles': [`
We saw [an|a|the] owl for the first time on our walk.
My cousin works as [a|an|the] dentist.
Please close [the|a|an] door we came through.
She needs [an|a|the] umbrella because it is raining.
He studies at [a|an|the] university in another city.
I waited for [an|a|the] hour before anyone answered.
[The|A|An] sun rises in the east.
There is [a|an|the] spider on your sleeve.
I bought a camera yesterday. [The|A|An] camera has a zoom lens.
She gave me [a|an|the] useful tip about packing.
He is [an|a|the] honest person.
We stayed in [a|an|the] hotel near the airport.
[The|A|An] moon looked unusually bright last night.
I would like [an|a|the] orange from that basket.
My brother is [a|an|the] firefighter.
This is [the|a|an] best meal I have had all week.
She plays [the|a|an] violin in an orchestra.
He has [a|an|the] European passport.
I found [an|a|the] old photograph in the attic.
We need [a|an|the] one-way ticket to the coast.
[The|A|An] Pacific Ocean is enormous.
There was [an|a|the] unexpected change to the schedule.
She adopted [a|an|the] puppy from a shelter.
Turn left at [the|a|an] next traffic light.
He ordered [an|a|the] espresso after lunch.
That is [a|an|the] unique opportunity.
I heard [a|an|the] strange noise outside.
[The|A|An] Earth travels around the sun.
She wrote [an|a|the] article about marine life.
We rented [a|an|the] small cottage for the weekend.
He was [the|a|an] first person to arrive.
I need [an|a|the] envelope for this letter.
It was [a|an|the] once-in-a-lifetime experience.
They live in [the|a|an] Netherlands.
My aunt is [an|a|the] engineer.
We watched [a|an|the] documentary about penguins.
Please pass me [the|a|an] salt beside your plate.
That is [an|a|the] unusually shaped bottle.
He wants to become [a|an|the] pilot.
She is [the|a|an] only person with a key.
I bought [an|a|the] ice cream on the pier.
We saw [a|an|the] unicorn in the children's illustration.
[The|A|An] Nile flows through Egypt.
There is [an|a|the] entrance at the back of the building.
He has [a|an|the] sore throat.
This is [the|a|an] second time I have called today.
She gave [an|a|the] excellent presentation.
I wear [a|an|the] uniform at work.
We visited [the|a|an] United States last summer.
He took [an|a|the] X-ray of my wrist.
I need [a|an|the] replacement battery.
That was [the|a|an] most exciting part of the match.
She packed [an|a|the] extra pair of socks.
There is [a|an|the] horse in the field.
Open [the|a|an] window nearest to the radiator.
He is [an|a|the] heir to the family business.
We made [a|an|the] reservation for six people.
The guide pointed to [the|a|an] tallest building in the city.
I saw [an|a|the] advertisement for language classes.
She gave me [a|an|the] hand with the washing-up.
He lives on [the|a|an] third floor.
We have [an|a|the] eight-year-old daughter.
There is [a|an|the] USB cable in the drawer.
They crossed [the|a|an] Atlantic by ship.
I need [an|a|the] appointment with the optician.
As a general statement: [∅|The|A] music brings people together.
`, 'Use a/an for one nonspecific countable thing; choose by sound, not spelling. Use the for a known, unique or specifically identified thing. Use no article for general uncountable nouns.'],
'quantifiers': [`
There is not [much|many|a few] milk left in the fridge.
How [many|much|a little] volunteers do we need?
I have [a few|a little|much] spare coins, enough for a locker.
Add [a little|a few|many] olive oil to the pan.
We have [enough|too many|a few] chairs for all twelve guests; nobody will stand.
There are [too many|too much|a little] cars for this small car park.
You put [too much|too many|a few] salt in the soup; it tastes awful.
Do you have [any|some|a] questions before we begin?
Would you like [some|many|a few] tea?
There are [no|much|a little] eggs at all; the box is empty.
[Every|All|Many] passenger must show a ticket.
[Both|Either|Neither] sisters came; one arrived at six and the other at seven.
[Neither|Both|Each] answer is correct; the two solutions are wrong.
You can take [either|both|all] route; each of the two roads reaches the lake.
We spent [most|many|a few] of the afternoon cleaning.
I have [little|few|many] patience left after waiting three hours.
There are [few|little|much] trees here; the landscape is almost bare.
She has [plenty of|much|a little] friends to support her.
How [much|many|a few] luggage are you taking?
Only [a few|a little|much] students missed the lecture.
I need [some|many|a few] advice about choosing a course.
[Each|All|Both] child received a separate certificate.
We ate [all|every|each] the biscuits; the plate is empty.
There is [a lot of|many|a few] traffic this morning.
There were not [many|much|a little] people at the early screening.
I do not have [enough|too many|a few] money to buy that camera.
We still have [a little|a few|many] time, so there is no need to rush.
[Several|Much|A little] windows were broken in the storm.
There is [hardly any|many|a few] sugar left, barely a teaspoon.
[None|Every|Each] of the shops were open when we arrived.
Do not buy more bread; we have [plenty|many|a few].
She drank [half|many|a few] of the water and saved the rest.
[Most|Much|A little] birds can fly, although penguins cannot.
We need [fewer|less|much] plastic bags, not more of them.
Try to use [less|fewer|many] water when washing dishes.
There are [more|much|a little] bicycles here than last year.
How [many|much|a little] slices would you like?
I cannot carry [all|every|each] these boxes at once.
[Every|All|Both] room in this hotel has a balcony.
There is not [any|many|a few] butter in this recipe.
Could I have [some|many|a few] more rice, please?
[Both|Neither|Either] of my parents are teachers; my mother and father work at schools.
[Neither|Both|All] of the two keys opens this lock.
You may choose [either|all|every] of these two desserts.
We had [a great deal of|many|a few] difficulty finding the address.
There are [a number of|much|a little] reasons to postpone the trip.
I have [no|many|a few] information about the cancellation.
[Each|All|Many] of the five plants needs its own pot.
Too [few|little|much] people signed up, so the class was canceled.
We received too [little|few|many] funding to finish the repairs.
[All|Every|Each] the water leaked out of the bucket.
[Some|Much|A little] of the apples are bruised, but others are fine.
There is [enough|many|a few] space for one more suitcase.
How [much|many|a few] flour does the cake need?
We have very [few|little|much] options left; only two remain.
I have very [little|few|many] energy after the marathon.
[Several|Much|A little] guests asked for vegetarian meals.
She has read [most|much|a little] of the books on that shelf.
There are [fewer|less|much] errors in your second draft.
This train uses [less|fewer|many] fuel than the old one.
I need [a couple of|much|a little] batteries for this remote; it takes two.
[Neither|Both|All] candidate met the requirements, so we hired nobody.
[Every|All|Several] seat was occupied by the time we arrived.
We do not need [much|many|a few] equipment for this exercise.
[Many|Much|A little] families use the new playground.
There is [some|many|a few] useful furniture in the charity shop.
`, 'Many/few go with countable plurals; much/little with uncountable nouns. Every/each take singular nouns; both/either/neither refer to two.'],
'question-words': [`
[Who|Where|When] repaired your roof? A local builder did.
[Where|Why|Who] do you keep the spare towels? In the cupboard.
[When|Whose|How many] does the exhibition close? Next Sunday.
[Why|Where|Who] are you whispering? Because the baby is asleep.
[How|Whose|When] did you get here? By tram.
[Whose|Who|Where] bicycle is blocking the gate? It belongs to our neighbor.
[Which|When|Why] jacket would you prefer, the red one or the blue one?
[What|Who|Where] do you usually eat for breakfast? Porridge.
[How much|How many|How old] does this scarf cost? Twenty euros.
[How many|How much|How long] chairs should I bring? Six.
[How long|How far|How often] does the journey take? About an hour.
[How often|How far|How old] do you water the cactus? Once a month.
[How far|How long|How much] is the beach from here? Three kilometers.
[How old|How many|How often] is your puppy? Twelve weeks.
[What time|How far|Whose] does the gate open? At eight thirty.
[Who|Where|When] is knocking at the door? The delivery driver.
[Where|Who|Why] can I recharge my travel card? At the kiosk.
[When|Whose|How] did you last see your passport? Yesterday evening.
[Why|Who|Whose] was the match canceled? The pitch was flooded.
[How|Where|When] do you spell your surname? B-A-K-E-R.
[Whose|Who|Why] signature is missing from this form? The manager's.
[Which|Why|When] platform should we use, one or two? Platform two.
[What|Who|When] happened to the window? A ball broke it.
[How much|How many|How far] water should I add? Half a liter.
[How many|How much|How old] languages can she speak? Four.
[How long|How often|How far] have you lived here? Since 2020.
[How often|How old|How far] does this bus run? Every fifteen minutes.
[How far|How much|How many] did you cycle today? Forty kilometers.
[How old|How long|How often] is this castle? About eight hundred years.
[What time|Whose|How many] should we meet? Just after noon.
[Who|When|Where] taught you to knit? My grandmother.
[Where|Who|Why] was the missing dog found? Near the canal.
[When|Whose|How many] will the repairs be finished? By Friday.
[Why|Where|What time] do you wear earplugs? To protect my hearing.
[How|Who|Whose] are you feeling today? Much better, thanks.
[Whose|Who|When] turn is it to wash up? Mine.
[Which|When|Why] of these three routes avoids the toll? The coastal road.
[What|Where|Who] is the soup made of? Lentils and tomatoes.
[How much|How many|How often] luggage may I take? One large bag and a backpack.
[How many|How much|How far] people applied for the job? Nearly fifty.
[How long|How old|How far] will the battery last? Ten hours.
[How often|How far|How many] should I take this medicine? Follow the schedule on your prescription.
[How far|How long|How old] is the next fuel station? Twenty miles away.
[How old|How often|How many] were you when you learned to swim? Seven.
[What time|Whose|How far] did the power come back? Around midnight.
[Who|Where|When] won the photography competition? A student from our class.
[Where|Whose|Who] should these empty boxes go? Into the recycling area.
[When|How many|Whose] is your driving test? On the eighteenth.
[Why|Who|Where] have you moved the plants? They need more light.
[How|Who|Whose] can we reduce food waste? By planning meals carefully.
[Whose|Who|Why] idea was the surprise picnic? My sister's.
[Which|When|Why] book is yours, the hardback or the paperback?
[What|Where|Who] does this warning symbol mean? The surface is hot.
[How much|How many|How old] do the apples weigh? Two kilos.
[How many|How much|How far] stops are left before the airport? Three.
[How long|How often|How far] did the power cut last? Twenty minutes.
[How often|How old|How much] is the newsletter published? Every fortnight.
[How far|How many|How old] can this electric car travel on one charge? About 300 kilometers.
[How old|How often|How much] is your youngest child? Five.
[What time|Whose|How many] does the final performance begin? At nine.
[Who|When|Where] should I contact about lost property? The station supervisor.
[Where|Who|Whose] did you learn to surf? On the west coast.
[When|Who|Whose] do the clocks change? In the spring and autumn.
[Why|Where|How many] are the roads empty? Today is a public holiday.
[How|Who|Whose] did you solve the puzzle? I started with the corners.
[Whose|Who|When] footprints are on the clean floor? The dog's.
`, 'Choose the word that matches the requested information: person, place, time, reason, method, ownership, choice, quantity, duration, frequency, distance or age.'],
'conjunctions': [`
I packed sandwiches [and|but|because] a flask of tea.
The room is small [but|because|so] comfortable.
We stayed indoors [because|although|unless] the air quality was poor.
It started raining, [so|because|although] we opened our umbrellas.
Would you prefer to walk [or|but|because] take the bus?
[Although|Because|Unless] she was tired, she finished the report.
You cannot enter [unless|although|because] you have a valid pass.
I will call you [when|unless|although] I arrive at the hotel.
Wash the vegetables [before|because|unless] you chop them.
We cleared the table [after|unless|although] everyone had finished eating.
He listened to a podcast [while|unless|because] he was ironing.
[If|Although|Because] the weather improves, we will sail tomorrow.
The soup was [both|either|neither] hot and spicy.
You can [either|both|neither] pay online or pay at the desk.
She drinks [neither|either|both] coffee nor tea.
I left early [so that|although|unless] I could catch the first train.
Keep the receipt [in case|although|unless] you need a refund.
We will wait here [until|because|although] the rescue team arrives.
[As soon as|Unless|Although] the bell rang, the children rushed outside.
The more you practice, [the|but|because] easier it becomes.
I wanted to buy the jacket, [but|so|because] it was too expensive.
The road was icy, [so|because|although] the driver slowed down.
We missed the announcement [because|although|unless] the speaker was broken.
Choose a window seat [or|and|because] an aisle seat, but not both.
[Even though|Because|Unless] the hike was difficult, everyone enjoyed it.
Bring a torch [in case|although|unless] the lights fail.
I will lend you my tent [provided that|although|because] you return it dry.
The bread cooled [while|unless|because] we prepared the filling.
We checked the route [before|although|unless] leaving home.
She relaxed [after|unless|although] she had submitted her application.
You may leave [once|unless|although] your supervisor signs the form.
[Since|Although|Unless] nobody objected, the plan was approved.
He is friendly, [yet|so|because] he prefers spending evenings alone.
The store sells [not only|either|neither] books but also board games.
I do not know [whether|because|although] the ferry will run today.
Take your time [as long as|although|because] you finish before closing.
[Unless|Although|Because] you stir the sauce, it will stick to the pan.
I turned off my phone [so that|although|unless] I would not disturb the lecture.
The water looked calm, [but|so|because] the current was strong.
We ordered dessert [and|but|because] asked for the bill.
I will join you [if|although|because] I finish work in time.
The kitten hid [because|although|unless] the vacuum cleaner frightened it.
It was getting late, [so|because|although] we booked a taxi.
[Although|Because|Unless] his pronunciation was imperfect, his message was clear.
You can stay here [until|because|although] the rain stops.
[Whenever|Unless|Although] I visit the coast, I collect a few shells.
She smiled [as|unless|although] she opened the gift.
Would you rather cook [or|and|because] order a takeaway?
[Neither|Either|Both] the printer nor the scanner is working.
[Both|Either|Neither] the carpet and the curtains need cleaning.
The bus will stop [only if|although|because] someone presses the bell.
I saved a copy [in case|although|unless] the original file disappeared.
[Before|Unless|Although] you sign, read the final paragraph carefully.
We congratulated her [after|unless|although] the results were announced.
The children played outside [while|unless|because] their parents prepared lunch.
[As soon as|Unless|Although] I find the address, I will send it to you.
The climb was steep, [but|so|because] the view made it worthwhile.
The restaurant was full, [so|because|although] we tried the café next door.
She wore gloves [because|although|unless] the chemicals could irritate her skin.
You may borrow the car [as long as|although|because] you refill the tank.
[Even if|Because|Unless] it rains, the covered market will remain open.
I prefer walking [rather than|because|unless] driving short distances.
He took notes [so that|although|unless] he could explain the process later.
We cannot start [until|because|although] all the players arrive.
The laptop is light [and|because|so] easy to carry.
[Whether|Because|Although] you agree or disagree, please explain your reasons.
`, 'Connect ideas according to meaning: addition, contrast, reason, result, alternatives, condition, purpose or time.'],
'modal-verbs': [`
You [must not|do not have to|might] smoke here; it is strictly forbidden.
I [can|must|should] swim across the pool without stopping; I learned last year.
You [should|must not|cannot] rest if you feel exhausted; that is my advice.
We [have to|might|could] wear safety goggles; the factory requires them.
You [do not have to|must not|cannot] bring lunch; a meal is included.
[Could|Must|Should] you open the window, please?
The sky is dark. It [might|must not|cannot] rain later, but I am not certain.
She [could|must|should] read when she was four; it was an early ability.
You [must|might|could] show identification; admission requires it.
He [cannot|should|must] be at home; I can see him here beside me.
We [should|must not|cannot] leave earlier next time to avoid the traffic.
[May|Must|Should] I come in? I am asking permission.
The lights are on and I hear voices. Someone [must|cannot|must not] be inside.
You [must not|do not have to|might] touch that wire; it is dangerous.
I [cannot|must|should] lift this safe alone; it is too heavy for me.
Students [have to|might|could] submit the form by Friday; it is compulsory.
You [need not|must not|cannot] print the ticket; the digital version is accepted.
[Would|Must|Should] you like some more soup?
She [may|must not|cannot] join us later; she has not decided yet.
We [could|must not|cannot] hire bicycles as one possible way to explore.
Drivers [must|might|could] stop at a red light.
You [should not|must|have to] skip breakfast if it makes you feel weak.
He [can|must|should] speak three languages fluently; it is a skill he has.
Visitors [are not allowed to|do not have to|might] feed the animals; feeding is prohibited.
We [had to|might|can] cancel yesterday because the venue was closed.
I [will be able to|could|had to] drive after I pass my test next month.
You [ought to|must not|cannot] apologize; it would be the right thing to do.
[Shall|Must|Should] we begin? I am suggesting a shared action.
She [cannot|must|should] have written this; she has never learned the alphabet.
You [must not|need not|might] share your password; the policy forbids it.
I [could not|must|should] hear the announcement yesterday because of the noise.
We [do not have to|must not|cannot] book seats; there is plenty of room and booking is optional.
You [had better|must not|cannot] hurry, or you will miss the final bus.
[Can|Must|Should] you help me carry this, please?
The parcel [might|must not|cannot] arrive today, but tomorrow is also possible.
You [must|might|could] fasten your seat belt before takeoff; it is required.
He [should|must not|cannot] ask for directions instead of guessing.
I [can|must|should] hear the ocean from my bedroom; the sound reaches it clearly.
We [were able to|can|must] rescue the kitten yesterday after several attempts.
Children [must not|do not have to|might] enter the laboratory without supervision; that is the rule.
You [need to|might|could] recharge the battery before the device will work.
[Could|Must|Should] I borrow your charger for a moment?
She [must|cannot|must not] be tired after working all night; that is the logical conclusion.
You [do not need to|must not|cannot] pay again; your subscription covers it.
We [should|must not|cannot] check the weather before hiking; it is sensible.
He [used to|must|can] walk to school as a child, but now he drives to work.
You [must not|need not|might] leave the emergency exit blocked; it must stay clear.
I [would|must|should] like a quieter table, please.
The meeting [could|must not|cannot] finish early, but there is no guarantee.
You [have to|might|could] be eighteen to use this service; it is a firm requirement.
She [can|must|should] solve these puzzles quickly because she has practiced.
We [should not|must|have to] waste food; avoiding waste is a good idea.
[May|Must|Should] we take photographs here, or is it forbidden?
This [cannot|must|should] be the right key; it does not fit the lock.
You [need not|must not|cannot] wear a tie; casual clothes are welcome.
He [had to|can|might] work late last night because of an urgent deadline.
We [might|must not|cannot] see dolphins on the trip, although sightings are not guaranteed.
You [must|might|could] keep this medicine away from children; the label requires it.
I [could|must|should] run much faster when I was younger.
You [should|must not|cannot] back up your files regularly; that is a useful precaution.
[Would|Must|Should] you mind lowering the music?
She [will have to|could|can] renew her passport before next year's trip; renewal will be necessary.
You [cannot|need not|do not have to] park in this marked no-parking zone.
We [could|must not|cannot] meet at the library if that suits you; it is a suggestion.
He [must|cannot|must not] know the route well; he has driven it every day for years.
You [do not have to|must not|cannot] finish today; tomorrow is perfectly acceptable.
`, 'Distinguish ability, possibility, advice, permission, deduction and obligation. Must not prohibits; do not have to means there is no obligation.'],
'final-review': [`
My sister [works|work|working] at the new aquarium every Saturday.
Listen! Somebody [is playing|plays|play] the flute upstairs.
We [visited|visit|visiting] the botanical gardens last weekend.
She has [already|yesterday|ago] packed her suitcase.
I have lived beside this canal [for|since|during] five years.
There [are|is|be] three emergency exits in this hall.
There [is|are|be] some fresh bread on the counter.
[Does|Do|Is] your brother cycle to work?
They [did not|does not|are not] hear the alarm yesterday.
This route is [shorter|shortest|short] than the mountain road.
That was the [worst|worse|bad] storm of the winter.
The coffee is [too|enough|many] hot to drink right now.
She speaks slowly [enough|too|many] for beginners to follow.
I enjoy [learning|learn|to learn] new recipes from friends.
We decided [to leave|leaving|leave] before the rush hour.
He avoided [answering|answer|to answer] the difficult question.
Please remember [to lock|locking|lock] the door when you leave later.
The vase [was broken|broke|breaking] by a falling branch.
These shoes [were made|made|making] in Portugal.
If it rains, we [will stay|stayed|staying] at home tomorrow.
If I had more space, I [would grow|will grow|grow] vegetables.
You would sleep better if you [drank|drink|will drink] less coffee at night.
The woman [who|which|where] runs the café is my neighbor.
This is the village [where|who|which] my grandfather was born.
I found the wallet [that|who|where] you lost yesterday.
Neither of these batteries [works|work|working].
Each of the runners [has|have|having] a numbered vest.
The children [were|was|be] excited about the field trip.
I [was|were|be] asleep when the phone rang.
She [has|have|having] never ridden a horse before.
We [have|has|having] just finished painting the fence.
He is interested [in|on|at] renewable energy.
I am looking forward to [seeing|see|saw] the exhibition.
They arrived [at|on|to] the station just before departure.
We went [to|at|on] the seaside for the day.
She is good [at|on|in] solving practical problems.
This dictionary belongs [to|at|on] the language department.
Please listen [to|at|on] the instructions carefully.
I agree [with|to|at] your suggestion about the lighting.
He apologized [for|at|on] interrupting the speaker.
The dog wagged [its|it's|it] tail when we returned.
[It's|Its|It] getting colder outside; bring a coat.
[They're|Their|There] repairing the pavement outside our building.
We left the parcels over [there|their|they're], beside the lift.
[Your|You're|Yours] appointment has been moved to three.
[You're|Your|Yours] welcome to use the guest kitchen.
My [children's|childrens|childrens'] coats are in the hallway.
The [teachers'|teachers|teacher] lounge is shared by all the teachers.
There is [a little|a few|many] honey left in the jar.
We need [a few|a little|much] more screws for the shelf.
I have not finished the puzzle [yet|already|still].
She [still|yet|already] works here, even after thirty years.
We [used to|use to|using to] live above a bakery, but we moved.
He [did not use to|did not used to|was not use to] like spinach as a child.
The train had left [before|unless|although] we reached the platform.
While I [was cooking|cooked|cook], the smoke alarm went off.
My phone rang as I [was leaving|leave|am leave] the office yesterday.
She runs [more quickly|quicker than|most quick] than I do.
This is [the least|less|little] expensive option of all four.
Could you tell me where the station [is|does|be]?
Do you know what time the shop [opens|does open|opening]?
He asked me [whether|that|what] I wanted a receipt.
She said that she [was|is being|be] tired that evening.
I wish I [had|have|will have] more time for reading now.
You have met our new coach, [haven't you|have you|don't you]?
She does not eat meat, [does she|doesn't she|is she]?
Let's take a break, [shall we|do we|are we]?
Please turn the lights [off|out of|away] before you leave.
I picked [up|into|through] the parcel from the collection point.
We ran [out of|onto|toward] paper, so we could not print the forms.
My backpack is not as heavy [as|than|like] yours.
The water was so cold [that|than|as] nobody wanted to swim.
It was such [a|an|the] beautiful day that we ate outside.
I would rather walk [than|that|as] wait another hour for a bus.
You had better [leave|to leave|leaving] now to catch the ferry.
The guide made us [wear|to wear|wearing] helmets inside the mine.
`, 'Use the sentence meaning and structure to choose the correct form. Check agreement, tense, word order, comparison and the words that belong together.']
};
const normalize=value=>value.normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[^\p{L}\p{N}_]+/gu,' ').trim();
function create(activities){
  const byId=new Map(activities.map(a=>[a.id,a]));
  const bank=Object.entries(lessons).flatMap(([missionId,[source,rule]])=>{
    const rows=source.trim().split('\n');
    const expected=missionId==='final-review'?76:66;
    if(rows.length!==expected)throw Error(`${missionId}: expected ${expected} authored questions, got ${rows.length}`);
    return rows.map((row,index)=>{
      const match=row.match(/\[([^\]]+)\]/);if(!match)throw Error(`Missing answer: ${row}`);
      const [answer,...wrong]=match[1].split('|');
      const sentence=row.replace(match[0],answer==='∅'?'':answer).replace(/  +/g,' ').replace(/^As a general statement: /,'').trim();
      const gap=row.replace(match[0],'___');
      const base={id:`ega-authored-v1-${missionId}-${String(index+1).padStart(3,'0')}`,missionId,missionTitle:byId.get(missionId).title,explanation:`${sentence} ${rule}`,sourcePrompt:gap};
      // Interaction changes between independent rows, never multiplies a row.
      const format=answer==='∅'?0:index%11;
      if(format===3)return{...base,kind:'build',prompt:`Put the words in order: ${gap}`,answer:sentence};
      if(format===7)return{...base,kind:'speak',prompt:`Say the complete sentence: ${gap}`,model:sentence,keywords:[answer,...sentence.split(/\s+/).filter(w=>w.length>4).slice(0,3)]};
      const options=[answer==='∅'?'No article':answer,...wrong];const shift=index%options.length;
      const rotated=[...options.slice(shift),...options.slice(0,shift)];
      const choice={...base,kind:'choose',prompt:gap,options:rotated,correct:(options.length-shift)%options.length};
      if(format===4)return{...choice,kind:'listen',text:sentence,prompt:`Listen and complete: ${gap}`};
      if(format===8)return{...choice,prompt:`Repair the grammar: ${row.replace(match[0],wrong[0])} — Replace “${wrong[0]}”.`};
      if(format===9&&missionId==='question-words')return{...choice,kind:'dialogue',lines:gap.split(/(?<=\?) /),prompt:`Complete the question in this exchange: ${gap}`};
      return choice;
    });
  });
  if(bank.length!==1000||new Set(bank.map(q=>q.id)).size!==1000||new Set(bank.map(q=>normalize(q.prompt))).size!==1000||new Set(bank.map(q=>normalize(q.sourcePrompt))).size!==1000)throw Error('Expected exactly 1,000 distinct authored questions.');
  return bank;
}
window.LCEEssentialGrammarBank={create,normalize,total:1000,missionSizes:Object.fromEntries(Object.keys(lessons).map(id=>[id,id==='final-review'?76:66]))};
})();
