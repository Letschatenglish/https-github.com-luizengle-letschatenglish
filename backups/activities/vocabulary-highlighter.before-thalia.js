(function(){
"use strict";

const STORAGE_KEY="lceVocabularyFlashcardsV1";

function readCards(){
  try{
    const data=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");
    return Array.isArray(data)?data:[];
  }catch{
    return[];
  }
}

function writeCards(cards){
  try{
    localStorage.setItem(STORAGE_KEY,JSON.stringify(cards.slice(0,1000)));
    window.dispatchEvent(new CustomEvent("lce-vocabulary-changed"));
    return true;
  }catch{
    return false;
  }
}

function sentenceFor(text,selected){
  const clean=String(text||"").replace(/\s+/g," ").trim();
  const index=clean.toLowerCase().indexOf(selected.toLowerCase());

  if(index<0) return clean.slice(0,500);

  let start=0;
  let end=clean.length;

  for(let i=index-1;i>=0;i--){
    if(/[.!?]/.test(clean[i])){
      start=i+1;
      break;
    }
  }

  for(let i=index+selected.length;i<clean.length;i++){
    if(/[.!?]/.test(clean[i])){
      end=i+1;
      break;
    }
  }

  return clean.slice(start,end).trim();
}

async function lookupMeaning(term){
  try{
    const response=await fetch(
      "/api/vocabulary-definition?word="+encodeURIComponent(term)+
      "&context="+encodeURIComponent(pending?.sentence || ""),
      {cache:"no-store"}
    );

    const data=await response.json();

    return {
      meaning:String(data.meaning||"Definition unavailable."),
      phonetic:String(data.phonetic||"")
    };
  }catch{
    return {
      meaning:"Definition temporarily unavailable.",
      phonetic:""
    };
  }
}


async function saveCardToAccount(card){
  try{
    const response = await fetch("/api/vocabulary-flashcards", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        id:card.id,
        term:card.term,
        phonics:card.phonetic || card.phonics || "",
        meaning:card.meaning,
        sentence:card.sentence,
        source:card.source
      })
    });

    if(response.status===401){
      return {signedIn:false};
    }

    const data=await response.json();

    if(!response.ok || !data.ok){
      throw new Error(data.error || "Account save failed.");
    }

    return {
      signedIn:true,
      nickname:data.nickname || "",
      id:data.id || card.id
    };
  }catch(error){
    return {
      signedIn:null,
      error:error instanceof Error ? error.message : "Account save failed."
    };
  }
}

const style=document.createElement("style");

style.textContent=`
#lceVocabularyPopup{
  position:absolute;
  z-index:99999;
  width:min(380px,calc(100vw - 24px));
  background:#fff;
  color:#172b4d;
  border:1px solid #dce4ef;
  border-radius:18px;
  padding:18px;
  box-shadow:0 15px 36px rgba(0,0,0,.20);
  font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
}

#lceVocabularyPopup .lce-word{
  display:block;
  color:#08265f;
  font-size:1.45rem;
  font-weight:950;
  margin-bottom:4px;
}

#lceVocabularyPopup .lce-phonetic{
  color:#64748b;
  font-weight:700;
  margin-bottom:12px;
}

#lceVocabularyPopup .lce-meaning-label{
  color:#d7193f;
  font-size:.78rem;
  font-weight:950;
  letter-spacing:.08em;
  text-transform:uppercase;
}

#lceVocabularyPopup .lce-meaning{
  margin:6px 0 14px;
  line-height:1.55;
  font-size:1rem;
}

#lceVocabularyPopup .lce-context{
  background:#f6f8fb;
  border-radius:11px;
  padding:10px 12px;
  margin:12px 0;
  line-height:1.45;
  font-size:.88rem;
}

#lceVocabularyPopup .lce-vocab-actions{
  display:flex;
  gap:8px;
  flex-wrap:wrap;
  margin-top:14px;
}

#lceVocabularyPopup button{
  min-height:44px;
  border:0;
  border-radius:11px;
  padding:10px 14px;
  font:inherit;
  font-weight:900;
  cursor:pointer;
}

#lceVocabularySave{
  background:#d7193f;
  color:#fff;
}

#lceVocabularyCancel{
  background:#eef2f7;
  color:#08265f;
}

#lceVocabularyStatus{
  min-height:22px;
  margin-top:8px;
  color:#16784a;
  font-weight:850;
}

.lce-vocab-selectable{
  -webkit-user-select:text!important;
  user-select:text!important;
}
`;

document.head.appendChild(style);

let popup=null;
let pending=null;
let lookupSequence=0;

function closePopup(){
  if(popup) popup.remove();
  popup=null;
  pending=null;
}

async function showPopup(selection){
  const selected=selection.toString().replace(/\s+/g," ").trim();

  if(!selected || selected.length>60) return;
  if(!/[A-Za-z]/.test(selected)) return;

  const range=selection.getRangeAt(0);
  let node=range.commonAncestorContainer;

  if(node.nodeType===Node.TEXT_NODE) node=node.parentElement;
  if(!node) return;

  const blocked = node.closest(
    "button, a, input, textarea, select, option, nav, header, footer, " +
    "[contenteditable=true], #lceVocabularyPopup"
  );

  if(blocked) return;

  const contextNode =
    node.closest(
      ".paragraph, p, li, article, .question, .question-text, " +
      ".explanation, .feedback, .description, .content, main"
    ) || node;

  const rect=range.getBoundingClientRect();

  const sentence=sentenceFor(
    contextNode.textContent || "",
    selected
  );

  closePopup();

  const sequence=++lookupSequence;

  pending={
    term:selected,
    sentence,
    source:document.title.replace(/\s*\|\s*Let's Chat English.*$/i,""),
    meaning:"",
    phonetic:"",
    savedAt:new Date().toISOString()
  };

  popup=document.createElement("div");
  popup.id="lceVocabularyPopup";

  const maxLeft=Math.max(
    12,
    document.documentElement.clientWidth-400
  );

  popup.style.left=
    Math.max(
      12,
      Math.min(window.scrollX+rect.left,maxLeft)
    )+"px";

  popup.style.top=
    Math.max(12,window.scrollY+rect.bottom+10)+"px";

  popup.innerHTML=`
    <span class="lce-word">📇 ${selected}</span>
    <div id="lceVocabularyPhonetic" class="lce-phonetic"></div>

    <div class="lce-meaning-label">Meaning</div>
    <div id="lceVocabularyMeaning" class="lce-meaning">
      Looking up meaning…
    </div>

    <div class="lce-context">
      <strong>From the reading:</strong><br>
      ${sentence}
    </div>

    <div id="lceVocabularyStatus"></div>

    <div class="lce-vocab-actions">
      <button
  id="lceVocabularySave"
  type="button"
  aria-label="Add to My Vocabulary Flashcards"
  title="Add to My Vocabulary Flashcards"
>+</button>

      <button id="lceVocabularyCancel" type="button">
        Cancel
      </button>
    </div>
  `;

  document.body.appendChild(popup);

  const saveButton=popup.querySelector("#lceVocabularySave");
  const cancelButton=popup.querySelector("#lceVocabularyCancel");

  saveButton.textContent="+";
  saveButton.setAttribute("aria-label","Add to My Vocabulary Flashcards");
  saveButton.title="Add to My Vocabulary Flashcards";

  saveButton.style.setProperty("position","absolute","important");
  saveButton.style.setProperty("top","16px","important");
  saveButton.style.setProperty("right","16px","important");
  saveButton.style.setProperty("display","flex","important");
  saveButton.style.setProperty("align-items","center","important");
  saveButton.style.setProperty("justify-content","center","important");
  saveButton.style.setProperty("width","52px","important");
  saveButton.style.setProperty("height","52px","important");
  saveButton.style.setProperty("min-width","52px","important");
  saveButton.style.setProperty("padding","0","important");
  saveButton.style.setProperty("margin","0","important");
  saveButton.style.setProperty("border-radius","50%","important");
  saveButton.style.setProperty("font-size","36px","important");
  saveButton.style.setProperty("line-height","1","important");
  saveButton.style.setProperty("z-index","99999","important");



  cancelButton.addEventListener("click",function(event){
    event.preventDefault();
    event.stopPropagation();
    closePopup();
  });

  saveButton.addEventListener("click",async function(event){
    event.preventDefault();
    event.stopPropagation();

    if(!pending) return;

    const cards=readCards();
    const key=pending.term.toLocaleLowerCase("en");

    const existing=cards.find(card=>
      String(card.term||"").toLocaleLowerCase("en")===key
    );

    const card={
      id:existing?.id || crypto.randomUUID(),
      term:pending.term,
      meaning:pending.meaning || "Review this word in context.",
      phonetic:pending.phonetic || "",
      sentence:pending.sentence,
      source:pending.source,
      savedAt:new Date().toISOString()
    };

    if(existing){
      Object.assign(existing,card);
    }else{
      cards.unshift(card);
    }

    const status=popup.querySelector("#lceVocabularyStatus");

    if(writeCards(cards)){
      const accountSave = await saveCardToAccount(card);

      if(accountSave.signedIn === true){
        status.textContent =
          "✅ Saved to " +
          (accountSave.nickname ? accountSave.nickname + "’s" : "your") +
          " Vocabulary Flashcards";
      }else if(accountSave.signedIn === false){
        status.textContent =
          "✅ Saved on this device. Log in to sync between devices.";
      }else{
        status.textContent =
          "✅ Saved on this device. Account sync is temporarily unavailable.";
      }

      saveButton.textContent="✓";
      saveButton.title="Saved";
      saveButton.setAttribute("aria-label","Saved to My Vocabulary Flashcards");
      saveButton.disabled=true;

      setTimeout(closePopup,1300);
    }else{
      status.textContent="❌ This flashcard could not be saved.";
    }
  });

  const result=await lookupMeaning(selected);

  if(sequence!==lookupSequence || !popup || !pending) return;

  pending.meaning=result.meaning;
  pending.phonetic=result.phonetic;

  const meaningNode=popup.querySelector("#lceVocabularyMeaning");
  const phoneticNode=popup.querySelector("#lceVocabularyPhonetic");

  if(meaningNode) meaningNode.textContent=result.meaning;

  cleanVocabularyPopupContext(popup, selected);

  if(phoneticNode){
    phoneticNode.innerHTML =
      (result.phonetic ? "<span><strong>Phonics:</strong> "+result.phonetic+"</span> · " : "") +
      '<button id="lceVocabularySpeak" type="button" ' +
      'style="border:0;background:transparent;color:#08265f;font-weight:900;padding:4px 2px;min-height:auto">' +
      '🔊 Hear pronunciation</button>';

    const speakButton = popup.querySelector("#lceVocabularySpeak");

    if(speakButton){
      speakButton.addEventListener("click", function(event){
        event.preventDefault();
        event.stopPropagation();
        speakVocabularyWord(selected);
      });
    }
  }
}



// LCE_CONTEXT_CLEANUP_V1
function cleanVocabularyPopupContext(popup, selected){
  try{
    if(!popup || !selected) return;

    const candidates = [
      ...popup.querySelectorAll("div, p, section")
    ];

    const contextNode = candidates.find((node) => {
      const text = (node.textContent || "")
        .replace(/\s+/g, " ")
        .trim();

      return /^From the reading:/i.test(text);
    });

    if(!contextNode) return;

    const fullText = (contextNode.textContent || "")
      .replace(/\s+/g, " ")
      .trim();

    const contextText = fullText
      .replace(/^From the reading:\s*/i, "")
      .trim();

    const circleCount =
      (contextText.match(/[○◯●]/g) || []).length;

    const noisy =
      contextText.length > 220 ||
      contextText.split(/\s+/).length > 35 ||
      circleCount >= 3 ||
      /Meaning:.*Example:/i.test(contextText);

    if(!noisy) return;

    const examples = {
      "carry out": "We need to carry out the plan tomorrow.",
      "eat out": "Let's eat out tonight.",
      "figure out": "I need to figure out the answer.",
      "give up": "Don't give up.",
      "go over": "Let's go over the report together.",
      "hang out": "We like to hang out after work.",
      "pick out": "She picked out a new shirt.",
      "point out": "He pointed out the mistake.",
      "show up": "He showed up ten minutes late.",
      "sort out": "We need to sort out this problem.",
      "speak up": "Please speak up. I can't hear you.",
      "turn off": "Please turn off the light."
    };

    const key = selected
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();

    const example = examples[key];

    if(example){
      contextNode.innerHTML = "";

      const label = document.createElement("strong");
      label.textContent = "Example:";

      const lineBreak = document.createElement("br");
      const sentence = document.createTextNode(example);

      contextNode.appendChild(label);
      contextNode.appendChild(lineBreak);
      contextNode.appendChild(sentence);
    }else{
      contextNode.style.display = "none";
    }
  }catch(error){
    console.warn(
      "Vocabulary context cleanup failed:",
      error
    );
  }
}


function speakVocabularyWord(word){
  try{
    if(!("speechSynthesis" in window)) return;

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = "en-US";
    utterance.rate = 0.82;

    const voices = speechSynthesis.getVoices();

    const preferred =
      voices.find(v => /google us english/i.test(v.name)) ||
      voices.find(v => v.lang === "en-US") ||
      voices.find(v => /^en/i.test(v.lang));

    if(preferred) utterance.voice = preferred;

    speechSynthesis.speak(utterance);
  }catch(e){}
}

function selectionFinished(){
  setTimeout(function(){
    const selection=window.getSelection();

    if(
      !selection ||
      selection.isCollapsed ||
      !selection.rangeCount
    ) return;

    showPopup(selection);
  },40);
}

document.querySelectorAll(
  "main p, main li, main article, main .question, main .explanation, main .feedback"
).forEach(function(el){
  el.classList.add("lce-vocab-selectable");
});

document.addEventListener("mouseup",selectionFinished);
document.addEventListener("touchend",selectionFinished);


// Close the vocabulary popup naturally when the student moves on.
document.addEventListener("pointerdown", function(event) {
  const popup = document.getElementById("lceVocabularyPopup");

  if (!popup) return;

  const isVisible =
    popup.style.display !== "none" &&
    !popup.hidden;

  if (!isVisible) return;

  if (popup.contains(event.target)) return;

  closePopup();
});

document.addEventListener("keydown", function(event) {
  if (event.key === "Escape") {
    closePopup();
  }
});

window.addEventListener("scroll", function() {
  closePopup();
}, { passive: true });


window.LCEVocabulary={
  read:readCards,

  clear:function(){
    return writeCards([]);
  },

  remove:function(id){
    return writeCards(
      readCards().filter(function(card){
        return card.id!==id;
      })
    );
  }
};

})();
