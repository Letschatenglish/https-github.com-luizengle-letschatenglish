(function(){
"use strict";

const ROWS={
  Hotel:[
    ["arrival time","What time will you arrive at the hotel?","I expect to arrive at about six p.m.","There will be two guests.","We are staying for three nights.","The reservation is under Ferreira."],
    ["reservation name","What surname is the reservation under?","The reservation is under Ferreira.","I booked a double room.","We arrive on Friday.","We are staying for three nights."],
    ["number of nights","How many nights will you be staying?","We will be staying for three nights.","There will be three guests.","We arrive at three p.m.","We booked three rooms."],
    ["bed type","Would you prefer one double bed or two twin beds?","Two twin beds, please.","Two nights, please.","A room on the second floor, please.","Breakfast for two, please."],
    ["breakfast","Would you like me to confirm whether breakfast is included?","Yes, please confirm whether breakfast is included.","Yes, please confirm the checkout time.","Yes, please reserve a parking space.","Yes, please add another guest."],
    ["late checkout","What late-checkout time would you like to request?","Could I check out at one p.m.?","Could I check in at one p.m.?","Could I have breakfast at one p.m.?","Could I arrive one day earlier?"],
    ["parking location","Your parking space is confirmed. Do you need the garage location?","Yes. Where is the hotel garage?","Yes. What is the room number?","Yes. When does breakfast finish?","Yes. Who booked the room?"],
    ["Wi-Fi charge","Would you like to know whether the room Wi-Fi is free?","Yes. Is Wi-Fi included at no charge?","Yes. Is parking included at no charge?","Yes. Is breakfast served in the room?","Yes. Is checkout before noon?"],
    ["shuttle time","Which airport-shuttle departure time do you need?","I need the seven a.m. airport shuttle.","I need a seven-night reservation.","I need room seven on the first floor.","I need breakfast for seven people."],
    ["deposit amount","Would you like me to explain the reservation deposit?","Yes. How much is the deposit?","Yes. How large is the room?","Yes. How long is breakfast?","Yes. How many elevators are there?"]
  ],
  Restaurant:[
    ["party size","How many people will be in your party?","There will be four people.","The reservation is at four o'clock.","The reservation is under Ford.","We will stay for four hours."],
    ["reservation name","What name should I put on the reservation?","Please put it under Camila Santos.","Please make it for Saturday.","Please make it for six people.","Please put us near the window."],
    ["reservation time","What time would you like your table?","Seven thirty would be perfect.","A table for seven would be perfect.","Thirty minutes would be perfect.","Table number seven would be perfect."],
    ["food allergy","Which food allergy should I note for the kitchen?","Please note a severe peanut allergy.","Please note that we need a high chair.","Please note that we may arrive late.","Please note that it is a birthday."],
    ["seating area","Would you prefer a table inside or on the patio?","A table on the patio, please.","A table at eight, please.","A table for eight, please.","A table under Patel, please."],
    ["special occasion","Are you celebrating a birthday, anniversary, or another occasion?","We are celebrating an anniversary.","We are ordering an appetizer.","We are arriving at eight.","We are bringing another guest."],
    ["pickup order number","What is the pickup order number?","The order number is five eight two.","The pickup time is five forty-two.","There are two meals in the order.","The total is fifty-eight dollars."],
    ["pickup time","What time would you like to collect the order?","I would like to collect it at six fifteen.","I would like six sandwiches.","I would like to pay fifteen dollars.","I would like order number six one five."],
    ["payment method","Will you pay by card or with cash?","I will pay by card.","I will pick it up at six.","I will order the fish.","I will sit near the bar."],
    ["high chair","Do you need a high chair for a child?","Yes, we need one high chair.","Yes, we need one more menu.","Yes, we need one check.","Yes, we need one table outside."]
  ],
  Work:[
    ["deadline","What is the exact deadline for the report?","The report is due Friday at noon.","The meeting is Friday in room two.","The report has twelve pages.","The finance team requested it."],
    ["file name","Which file should I review?","Please review the file named Budget Final.","Please review it by Friday.","Please send it to the budget team.","Please review the final two pages."],
    ["meeting time","What time does the client meeting begin?","The client meeting begins at ten thirty.","The meeting has ten clients.","The meeting is in room thirty.","The client called ten minutes ago."],
    ["task owner","Who is responsible for the final approval?","Marina is responsible for final approval.","The approval is due on Monday.","The final version is in the shared folder.","The client requested one revision."],
    ["priority","Which task should I handle first?","Please handle the customer report first.","Please send both tasks to the customer.","Please finish at five o'clock.","Please ask the manager for a report."],
    ["budget limit","What is the maximum budget for this phase?","The maximum budget is twenty thousand dollars.","The phase will last twenty days.","The team has twenty people.","The budget meeting is on the twentieth."],
    ["approval status","Has the manager approved the proposal?","Yes, the manager approved it this morning.","Yes, the manager wrote the proposal.","Yes, the meeting is tomorrow morning.","Yes, the proposal has ten pages."],
    ["document format","Should I send the document as a PDF or a spreadsheet?","Please send it as a PDF.","Please send it before five.","Please send it to Pedro.","Please send the shorter version."],
    ["recipients","Who should receive the project update?","Please send the update to the project team and the client.","Please send the update this afternoon.","Please send the updated schedule.","Please send it as an attachment."],
    ["next action","What is the next action after the client approves the design?","Schedule the development kickoff next.","Archive the design files next.","Cancel the client meeting next.","Rewrite the approved design next."]
  ],
  "Customer Service":[
    ["account digits","What are the last four digits of your account number?","The last four digits are seven one nine four.","My verification code has four digits.","The charge was seventy-one dollars.","I opened the account four years ago."],
    ["reported problem","Is the screen cracked, frozen, or completely blank?","The screen is completely blank.","The battery is fully charged.","The order arrived yesterday.","The account is completely new."],
    ["delivery date","Which delivery date appears in your confirmation email?","The confirmation says September twelfth.","The order number ends in twelve.","The delivery has twelve items.","The confirmation arrived at twelve."],
    ["refund method","Should the refund go to your card or store credit?","Please return it to my card.","Please return the item by mail.","Please send the card to the store.","Please credit the delivery fee."],
    ["technician window","Which technician appointment window works for you?","The two-to-four p.m. window works for me.","Technician number twenty-four works for me.","A four-day repair works for me.","The second technician works for me."],
    ["order number","Could you read me the order number?","The order number is A six four nine.","The order arrived at six forty-nine.","The order contains six items.","The order total is forty-nine dollars."],
    ["service address","What address should the technician visit?","The service address is 18 Oak Street.","The billing address changed eighteen months ago.","The technician can arrive at eight.","The account number begins with eighteen."],
    ["affected device","Which device is unable to connect?","Only my laptop is unable to connect.","Only the upstairs room has a router.","Only one account needs payment.","Only the evening appointment is available."],
    ["charge amount","What amount do you believe was charged incorrectly?","The incorrect charge is forty-six dollars.","The order number ends in four six.","The charge appeared on April sixth.","The account is forty-six days old."],
    ["verification code","What six-digit verification code did you receive?","The code is three eight one nine two five.","My account ends in nine two five.","The message arrived at three twenty-five.","The order contains six products."]
  ],
  Travel:[
    ["flight number","What is your flight number?","My flight number is four one eight.","My gate number is eighteen.","My seat is four A.","My flight leaves at four eighteen."],
    ["departure gate","Which gate is shown on your boarding pass?","My boarding pass shows gate C twelve.","My seat is C twelve.","My flight is number twelve.","My boarding time is twelve thirty."],
    ["boarding time","What boarding time is printed on your pass?","The boarding time is eight forty-five.","The flight lasts eight hours.","My gate is B forty-five.","My seat is eight F."],
    ["terminal","Which terminal does your flight leave from?","It leaves from Terminal Three.","It leaves at three o'clock.","It is flight number three.","It has three available seats."],
    ["checked bags","How many bags are you checking?","I am checking two bags.","I have a two-hour connection.","I am traveling for two weeks.","I am in seat two A."],
    ["destination","What is your final destination today?","My final destination is Toronto.","My connection is two hours.","My departure airport is Boston.","My return date is tomorrow."],
    ["seat assignment","Which seat are you assigned?","I am assigned seat fourteen A.","I am on flight fourteen.","I board at fourteen hundred.","I have fourteen kilograms of luggage."],
    ["connection city","In which city will you make your connection?","I will connect in Atlanta.","I will arrive from Atlanta.","I booked the ticket in Atlanta.","I will stay two nights at the airport."],
    ["passport name","What full name appears on your passport?","The passport name is Lucas Almeida.","The booking was made by Lucas.","The passport expires in May.","The ticket is for Almeida Airlines."],
    ["pickup location","Where should the airport shuttle pick you up?","Please pick me up at the north entrance.","Please pick me up at nine o'clock.","Please pick up my two suitcases.","Please take me to the north terminal."]
  ],
  Appointments:[
    ["appointment date","Which date would you like for the appointment?","I would like Tuesday, October sixth.","I would like six o'clock.","I would like a six-week follow-up.","I would like appointment number six."],
    ["appointment time","What appointment time works best for you?","Ten fifteen in the morning works best.","October fifteenth works best.","A fifteen-minute visit works best.","Doctor Ten works best."],
    ["reason for visit","What is the appointment regarding?","It is regarding persistent back pain.","It is scheduled for next Friday.","It is with Doctor Garcia.","It is covered by my insurance."],
    ["provider","Which doctor would you like to see?","I would like to see Doctor Garcia.","I would like to come on Tuesday.","I would like a morning appointment.","I would like to discuss my test results."],
    ["office location","Do you want the downtown or north-side office?","The downtown office, please.","The afternoon appointment, please.","The appointment with Doctor Brown, please.","The shorter visit, please."],
    ["insurance plan","Which insurance plan should we add to your file?","Please add the Blue Horizon plan.","Please add my new phone number.","Please add an appointment for Monday.","Please add Doctor Blue to the file."],
    ["visit duration","Would you like a standard twenty-minute visit or a longer consultation?","I need the longer consultation, please.","I need the later appointment, please.","I need the downtown office, please.","I need a different doctor, please."],
    ["preparation instruction","Would you like me to repeat the fasting instructions?","Yes, please repeat the fasting instructions.","Yes, please repeat the office address.","Yes, please change the appointment time.","Yes, please contact my insurance."],
    ["contact number","What phone number should we use for appointment reminders?","Please use five five five, zero one eight seven.","Please use appointment number one eight seven.","Please call me at five o'clock.","Please send five reminders."],
    ["follow-up interval","When did the doctor ask you to schedule the follow-up?","The doctor asked me to return in six weeks.","The doctor saw six patients.","The appointment is at six p.m.","The office is six miles away."]
  ]
};

const LEADS={
  A1:"Please answer this simple question. ",
  A2:"Let me confirm one detail. ",
  B1:"To make sure I understood you correctly, ",
  B2:"Before we proceed, I need to confirm one specific detail. ",
  C1:"To avoid any misunderstanding, let us clarify this point: ",
  C2:"For the sake of precision, I would like to establish one detail: "
};

const TARGET_COUNTS={A1:44,A2:44,B1:44,B2:46,C1:46,C2:46};
const CATEGORIES=Object.keys(ROWS);
const CALLERS={Hotel:"Hotel Reception",Restaurant:"Restaurant",Work:"Work Call","Customer Service":"Customer Service",Travel:"Travel Agent",Appointments:"Appointments Desk"};
const expansion=[];

for(const [level,target] of Object.entries(TARGET_COUNTS)){
  let made=0;
  let round=0;
  const offset=Object.keys(TARGET_COUNTS).indexOf(level);

  while(made<target){
    for(const category of CATEGORIES){
      if(made>=target) break;
      const rows=ROWS[category];
      const rowIndex=(round+offset)%rows.length;
      const [focus,prompt,correct,...distractors]=rows[rowIndex];
      expansion.push({
        id:`expanded-${level.toLowerCase()}-${category.toLowerCase().replace(/[^a-z]+/g,"-")}-${rowIndex}`,
        level,
        category,
        caller:CALLERS[category],
        situation:`Listen for the ${focus}.`,
        audio:LEADS[level]+prompt,
        answers:[correct,...distractors],
        correct:0,
        feedback:`The caller asks specifically for the ${focus}; only the correct response supplies that information.`,
        useful:correct
      });
      made++;
    }
    round++;
  }
}

window.LCE_PHONE_CALL_EXPANSION=expansion;
})();
