(function(){
"use strict";

const STORAGE_KEY="lceVocabularyFlashcardsV1";

function cleanTerm(value){
  return String(value||"")
    .replace(/\s+/g," ")
    .trim()
    .replace(/[‘’]/g,"'")
    .replace(/[“”]/g,'"')
    .slice(0,160);
}

// Keep the selected surface form; Cambridge resolves words and phrase entries.
function cambridgeLookupUrl(term){
  return "https://dictionary.cambridge.org/search/english/direct/?q="+encodeURIComponent(term);
}

function cardKey(value){
  return cleanTerm(value).toLocaleLowerCase("en");
}

function escapeVocabularyHtml(value){
  return String(value||"")
    .replace(/&/g,"&amp;")
    .replace(/</g,"&lt;")
    .replace(/>/g,"&gt;")
    .replace(/"/g,"&quot;")
    .replace(/'/g,"&#039;");
}

function usefulMeaning(value){
  const meaning=String(value||"").replace(/\s+/g," ").trim();
  return meaning && !/meaning unavailable|definition (?:temporarily )?unavailable|review this word in context/i.test(meaning);
}

function mergeCard(existing,incoming){
  if(!existing) return incoming;
  const incomingUseful=usefulMeaning(incoming.meaning);
  const existingUseful=usefulMeaning(existing.meaning);
  const preferIncoming=incomingUseful || !existingUseful;

  return Object.assign({},existing,incoming,{
    id:existing.id || incoming.id,
    term:incoming.term || existing.term,
    meaning:preferIncoming ? incoming.meaning : existing.meaning,
    phonics:incoming.phonics || incoming.phonetic || existing.phonics || existing.phonetic || "",
    phonetic:incoming.phonetic || incoming.phonics || existing.phonetic || existing.phonics || "",
    partOfSpeech:incoming.partOfSpeech || existing.partOfSpeech || existing.part_of_speech || "",
    sentence:preferIncoming ? incoming.sentence || existing.sentence : existing.sentence || incoming.sentence,
    source:preferIncoming ? incoming.source || existing.source : existing.source || incoming.source
  });
}

function readCards(){
  try{
    const data=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");
    if(!Array.isArray(data)) return [];
    const unique=new Map();
    for(const card of data){
      const key=cardKey(card?.term);
      if(!key) continue;
      unique.set(key,mergeCard(unique.get(key),card));
    }
    return [...unique.values()];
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

function vocabularyLookupContext(term, sentence){
  const words=value=>String(value || "").toLowerCase().replace(/[^a-z0-9’'-]+/g," ").trim();
  return words(sentence) === words(term) ? "" : String(sentence || "");
}

async function lookupMeaning(term){
  try{
    const response=await fetch(
      "/api/vocabulary-definition?word="+encodeURIComponent(term)+
      "&context="+encodeURIComponent(vocabularyLookupContext(term, pending?.sentence)),
      {cache:"no-store"}
    );

    const data=await response.json();

    return {
      word:cleanTerm(data.word||term),
      meaning:String(data.meaning||"Definition unavailable."),
      phonetic:String(data.phonetic||data.phonics||""),
      partOfSpeech:String(data.partOfSpeech||"")
    };
  }catch{
    return {
      word:term,
      meaning:"Definition temporarily unavailable.",
      phonetic:"",
      partOfSpeech:""
    };
  }
}


function vocabularyMeaningUnavailable(value){
  const text=String(value||"").replace(/\s+/g," ").trim();

  return (
    !text ||
    /^meaning unavailable\b/i.test(text) ||
    /^definition(?: temporarily)? unavailable\b/i.test(text) ||
    /^review this word in context\.?$/i.test(text)
  );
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
        source:card.source,
        partOfSpeech:card.partOfSpeech || ""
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
  position:fixed;
  z-index:99999;
  width:min(380px,calc(100vw - 24px));
  max-height:calc(100dvh - 24px);
  background:#fff;
  color:#172b4d;
  border:1px solid #dce4ef;
  border-radius:18px;
  padding:18px;
  box-shadow:0 15px 36px rgba(0,0,0,.20);
  font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  display:flex;
  flex-direction:column;
  overflow:hidden;
}

#lceVocabularyPopup .lce-vocab-header{
  flex:0 0 auto;
  padding-right:2px;
}

#lceVocabularyPopup .lce-vocab-scroll{
  min-height:0;
  overflow:auto;
  overscroll-behavior:contain;
  scrollbar-gutter:stable;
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

#lceVocabularyPopup .lce-part-of-speech{
  display:inline-flex;
  align-items:center;
  min-height:28px;
  margin:0 0 10px;
  padding:4px 9px;
  border-radius:999px;
  background:#eef4ff;
  color:#08265f;
  font-size:.78rem;
  font-weight:850;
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
  flex:0 0 auto;
  margin:12px -18px -18px;
  padding:12px 18px 14px;
  border-top:1px solid #dce4ef;
  background:#fff;
  position:sticky;
  bottom:0;
  z-index:2;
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
  flex:1 1 190px;
}

#lceVocabularyCancel{
  background:#eef2f7;
  color:#08265f;
  flex:0 1 110px;
}

#lceVocabularyPopup .lce-cambridge-link{
  display:flex;
  align-items:center;
  min-height:44px;
  color:inherit;
  font-size:.88rem;
  text-decoration:underline;
  text-underline-offset:3px;
  overflow-wrap:anywhere;
}

#lceVocabularyPopup .lce-cambridge-link:focus-visible{
  outline:2px solid currentColor;
  outline-offset:2px;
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

@media (hover:none), (pointer:coarse){
  .lce-vocab-selectable{
    -webkit-user-select:none!important;
    user-select:none!important;
    -webkit-touch-callout:none!important;
  }
}

@media(max-width:600px){
  #lceVocabularyPopup{
    left:0!important;
    right:0!important;
    bottom:0!important;
    top:auto!important;
    width:100%!important;
    max-height:min(78dvh,680px);
    border-radius:20px 20px 0 0;
    border-left:0;
    border-right:0;
    border-bottom:0;
    padding:18px 16px 16px;
    box-shadow:0 -12px 36px rgba(0,0,0,.24);
  }

  #lceVocabularyPopup .lce-vocab-actions{
    margin:12px -16px -16px;
    padding:12px 16px max(14px,env(safe-area-inset-bottom));
  }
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

function sourceLabel(){
  const title=document.title.replace(/\s*\|\s*Let's Chat English.*$/i,"").trim() || "Let’s Chat English";
  const path=window.location && window.location.pathname ? window.location.pathname : "";
  return path && path!=="/" ? title+" ("+path+")" : title;
}

function blockedVocabularyNode(node){
  return node.closest(
    "button, a, input, textarea, select, option, label, nav, header, footer, " +
    "[role=button], [role=navigation], [contenteditable=true], " +
    "[data-lce-vocabulary=exclude], [data-vocabulary-exclude], #lceVocabularyPopup, " +
    ".score, .scores, .scoreboard, .counter, .timer, .progress, .progress-bar, " +
    ".controls, .actions, .toolbar, .tabs, .pagination"
  );
}

function vocabularyMetadata(node){
  let element=node && node.closest
    ? node.closest("[data-lce-vocabulary-term], [data-vocabulary-term], [data-vocab-term], [data-expression]")
    : null;

  // Completion feedback often repeats a short suffix outside the marked
  // word. Resolve every selection in that feedback to the complete word.
  if(!element && node?.closest){
    element=node.closest(".feedback")?.querySelector(
      "[data-lce-vocabulary-term], [data-vocabulary-term], [data-vocab-term], [data-expression]"
    ) || null;
  }

  if(!element) return null;

  return {
    element,
    term:cleanTerm(
      element.dataset.lceVocabularyTerm ||
      element.dataset.vocabularyTerm ||
      element.dataset.vocabTerm ||
      element.dataset.expression
    ),
    sentence:String(
      element.dataset.lceVocabularyContext ||
      element.dataset.vocabularyContext ||
      ""
    ).replace(/\s+/g," ").trim(),
    meaning:String(
      element.dataset.lceVocabularyMeaning ||
      element.dataset.vocabularyMeaning ||
      ""
    ).replace(/\s+/g," ").trim(),
    phonetic:String(
      element.dataset.lceVocabularyPhonics ||
      element.dataset.vocabularyPhonics ||
      ""
    ).trim(),
    partOfSpeech:String(
      element.dataset.lceVocabularyPartOfSpeech ||
      element.dataset.vocabularyPartOfSpeech ||
      ""
    ).trim()
  };
}

function positionVocabularyPopup(anchorRect){
  if(!popup || window.matchMedia("(max-width:600px)").matches) return;

  const margin=12;
  const gap=10;
  const viewportWidth=document.documentElement.clientWidth;
  const viewportHeight=document.documentElement.clientHeight;
  const popupRect=popup.getBoundingClientRect();
  const width=popupRect.width;
  const height=popupRect.height;
  const belowTop=anchorRect.bottom+gap;
  const aboveTop=anchorRect.top-height-gap;
  const roomBelow=viewportHeight-anchorRect.bottom-margin;
  const top=roomBelow>=height || aboveTop<margin ? belowTop : aboveTop;

  popup.style.left=Math.max(
    margin,
    Math.min(anchorRect.left,viewportWidth-width-margin)
  )+"px";
  popup.style.top=Math.max(
    margin,
    Math.min(top,viewportHeight-height-margin)
  )+"px";
}

async function showPopup(selection,explicitMetadata){
  const selected=cleanTerm(explicitMetadata?.term || selection?.toString());

  if(!selected || selected.length>160) return;
  if(!/[A-Za-z]/.test(selected)) return;

  const range=selection && selection.rangeCount ? selection.getRangeAt(0) : null;
  let node=explicitMetadata?.element || range?.commonAncestorContainer;

  if(node.nodeType===Node.TEXT_NODE) node=node.parentElement;
  if(!node) return;

  if(blockedVocabularyNode(node)) return;

  const contextNode =
    node.closest(
      "h1, h2, h3, h4, h5, h6, [role=heading], .paragraph, p, li, .question, .question-text, " +
      ".explanation, .feedback, .description"
    ) || node;

  const rect=explicitMetadata?.element?.getBoundingClientRect() || range.getBoundingClientRect();

  const sentence=explicitMetadata?.sentence || sentenceFor(
      contextNode.innerText || contextNode.textContent || "",
      selected
    );

  closePopup();

  const sequence=++lookupSequence;

  pending={
    term:selected,
    sentence,
    source:sourceLabel(),
    meaning:explicitMetadata?.meaning || "",
    phonetic:explicitMetadata?.phonetic || "",
    partOfSpeech:explicitMetadata?.partOfSpeech || "",
    savedAt:new Date().toISOString()
  };

  popup=document.createElement("div");
  popup.id="lceVocabularyPopup";

  popup.innerHTML=`
    <div class="lce-vocab-header">
      <span class="lce-word">📇 ${escapeVocabularyHtml(selected)}</span>
      <div id="lceVocabularyPhonetic" class="lce-phonetic"></div>
      <div id="lceVocabularyPartOfSpeech" class="lce-part-of-speech" hidden></div>
    </div>
    <div class="lce-vocab-scroll">
      <div class="lce-meaning-label">Meaning</div>
      <div id="lceVocabularyMeaning" class="lce-meaning">
        Looking up meaning…
      </div>
      <div class="lce-context">
        <strong>From the reading:</strong><br>
        ${escapeVocabularyHtml(sentence)}
      </div>
      <a class="lce-cambridge-link" id="lceVocabularyCambridge"
        href="${escapeVocabularyHtml(cambridgeLookupUrl(selected))}"
        target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"
        aria-label="Check Cambridge Dictionary for ${escapeVocabularyHtml(selected)} (opens in a new tab)">Check Cambridge Dictionary ↗</a>
      <div id="lceVocabularyStatus"></div>
    </div>
    <div class="lce-vocab-actions">
      <button
        id="lceVocabularySave"
        type="button"
        aria-label="Add to My Vocabulary Flashcards"
        title="Add to My Vocabulary Flashcards"
      >＋ Add to Flashcards</button>
      <button id="lceVocabularyCancel" type="button" aria-label="Close vocabulary card">
        Close
      </button>
    </div>
  `;

  document.body.appendChild(popup);
  positionVocabularyPopup(rect);

  const saveButton=popup.querySelector("#lceVocabularySave");
  const cancelButton=popup.querySelector("#lceVocabularyCancel");

  saveButton.textContent="＋ Add to Flashcards";
  saveButton.setAttribute("aria-label","Add to My Vocabulary Flashcards");
  saveButton.title="Add to My Vocabulary Flashcards";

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
    const key=cardKey(pending.term);

    const existingIndex=cards.findIndex(card=>cardKey(card.term)===key);
    const existing=existingIndex>=0 ? cards[existingIndex] : null;

    const card={
      id:existing?.id || crypto.randomUUID(),
      term:pending.term,
      meaning:pending.meaning || "Review this word in context.",
      phonetic:pending.phonetic || "",
      phonics:pending.phonetic || "",
      partOfSpeech:pending.partOfSpeech || "",
      sentence:pending.sentence,
      source:pending.source,
      savedAt:new Date().toISOString()
    };

    const merged=mergeCard(existing,card);

    if(existingIndex>=0){
      cards[existingIndex]=merged;
    }else{
      cards.unshift(merged);
    }

    const status=popup.querySelector("#lceVocabularyStatus");

    if(writeCards(cards)){
      const accountSave = await saveCardToAccount(merged);

      if(accountSave.signedIn === true){
        if(accountSave.id && accountSave.id!==merged.id){
          merged.id=accountSave.id;
          writeCards(cards);
        }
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

      saveButton.textContent="✓ Saved";
      saveButton.title="Saved";
      saveButton.setAttribute("aria-label","Saved to My Vocabulary Flashcards");
      saveButton.disabled=true;

      setTimeout(closePopup,1300);
    }else{
      status.textContent="❌ This flashcard could not be saved.";
    }
  });

  const lookupTerm=selected;
  const result=pending.meaning
    ? {
        word:selected,
        meaning:pending.meaning,
        phonetic:pending.phonetic,
        partOfSpeech:pending.partOfSpeech
      }
    : await lookupMeaning(lookupTerm);

  if(sequence!==lookupSequence || !popup || !pending) return;

  // Keep complete surface forms for ordinary words ("required" must not
  // become "require"), but accept a recognized multiword dictionary term so
  // selecting one component still saves the whole phrasal verb or idiom.
  const dictionaryTerm=cleanTerm(result.word);
  const dictionaryIsExpression=/\s/.test(dictionaryTerm);
  const savedTerm=dictionaryIsExpression ? dictionaryTerm : selected;
  pending.term=savedTerm;
  pending.meaning=result.meaning;
  pending.phonetic=result.phonetic;
  pending.partOfSpeech=result.partOfSpeech || pending.partOfSpeech || "";

  const wordNode=popup.querySelector(".lce-word");
  const meaningNode=popup.querySelector("#lceVocabularyMeaning");
  const phoneticNode=popup.querySelector("#lceVocabularyPhonetic");
  const partOfSpeechNode=popup.querySelector("#lceVocabularyPartOfSpeech");

  if(wordNode) wordNode.textContent="📇 "+savedTerm;
  if(meaningNode) meaningNode.textContent=result.meaning;
  if(partOfSpeechNode && pending.partOfSpeech){
    partOfSpeechNode.textContent=pending.partOfSpeech;
    partOfSpeechNode.hidden=false;
  }

  cleanVocabularyPopupContext(popup, selected);
  positionVocabularyPopup(rect);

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
        speakVocabularyWord(savedTerm);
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
      /Meaning:.*Example:/i.test(contextText) ||
      /^(?:ESL reason|Meaning|Definition|Explanation):/i.test(contextText);

    if(!noisy) return;

    const examples = {
      "cost an arm and a leg": "That luxury watch cost an arm and a leg.",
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


async function speakVocabularyWord(word){
  try{
    const response=await fetch("/api/pronunciation",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({text:word})
    });

    if(!response.ok) throw new Error("Pronunciation unavailable");

    const blob=await response.blob();
    const url=URL.createObjectURL(blob);
    const audio=new Audio(url);

    audio.addEventListener("ended",()=>URL.revokeObjectURL(url),{once:true});
    audio.addEventListener("error",()=>URL.revokeObjectURL(url),{once:true});

    await audio.play();
    return;
  }catch(e){
    const status = popup && popup.querySelector("#lceVocabularyStatus");
    if(status){
      status.textContent="Deepgram pronunciation is temporarily unavailable.";
    }
  }
}

function selectionFinished(){
  setTimeout(function(){
    const selection=window.getSelection();

    if(
      !selection ||
      selection.isCollapsed ||
      !selection.rangeCount
    ) return;

    let selectedNode=selection.getRangeAt(0).commonAncestorContainer;
    if(selectedNode.nodeType===Node.TEXT_NODE) selectedNode=selectedNode.parentElement;
    const metadata=vocabularyMetadata(selectedNode);
    showPopup(selection,metadata);
  },40);
}

document.querySelectorAll(
  "main p, main li, main article, main .question, main .explanation, main .feedback"
).forEach(function(el){
  el.classList.add("lce-vocab-selectable");
});

document.addEventListener("mouseup",selectionFinished);
document.addEventListener("touchend",selectionFinished);

function vocabularyWordSelectionAtPoint(x,y){
  let textNode=null;
  let offset=0;

  if(document.caretRangeFromPoint){
    const caret=document.caretRangeFromPoint(x,y);
    if(!caret) return null;
    textNode=caret.startContainer;
    offset=caret.startOffset;
  } else if(document.caretPositionFromPoint){
    const caret=document.caretPositionFromPoint(x,y);
    if(!caret) return null;
    textNode=caret.offsetNode;
    offset=caret.offset;
  } else {
    return null;
  }

  if(!textNode || textNode.nodeType!==Node.TEXT_NODE) return null;

  const text=textNode.textContent || "";
  if(!text) return null;

  if(offset>=text.length) offset=text.length-1;
  if(offset<0) return null;

  const isWordChar=function(char){
    return /[A-Za-z'-]/.test(char || "");
  };

  if(!isWordChar(text[offset]) && offset>0 && isWordChar(text[offset-1])){
    offset-=1;
  }

  if(!isWordChar(text[offset])) return null;

  let start=offset;
  let end=offset+1;

  while(start>0 && isWordChar(text[start-1])) start-=1;
  while(end<text.length && isWordChar(text[end])) end+=1;

  const range=document.createRange();
  range.setStart(textNode,start);
  range.setEnd(textNode,end);

  return {
    toString:function(){
      return text.slice(start,end);
    },
    rangeCount:1,
    getRangeAt:function(){
      return range;
    }
  };
}

document.addEventListener("click",function(event){
  const metadata=vocabularyMetadata(event.target);

  if(metadata && metadata.term && !blockedVocabularyNode(metadata.element)){
    event.preventDefault();
    showPopup(null,metadata);
    return;
  }

  if(
    event.target.closest &&
    event.target.closest(
      "a, button, input, textarea, select, option, label, [role='button'], [data-lce-vocabulary='exclude'], [data-vocabulary-exclude]"
    )
  ) return;

  const learningText=event.target.closest && event.target.closest(
    "main p, main li, main article, main .question, main .question-text, " +
    "main .explanation, main .feedback, main .description, main .content"
  );

  if(!learningText || blockedVocabularyNode(event.target)) return;

  const selection=vocabularyWordSelectionAtPoint(event.clientX,event.clientY);

  if(!selection || selection.isCollapsed || !selection.rangeCount) return;

  const selectedNode=selection.getRangeAt(0).commonAncestorContainer;

  if(!learningText.contains(selectedNode)) return;

  event.preventDefault();
  showPopup(selection);
});

document.addEventListener("keydown",function(event){
  if(event.key!=="Enter" && event.key!==" ") return;
  const metadata=vocabularyMetadata(event.target);
  if(!metadata || !metadata.term || blockedVocabularyNode(metadata.element)) return;
  event.preventDefault();
  showPopup(null,metadata);
});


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

window.addEventListener("resize", function() {
  closePopup();
}, { passive: true });


function escapeHtml(value){
  return String(value ?? "")
    .replace(/&/g,"&amp;")
    .replace(/</g,"&lt;")
    .replace(/>/g,"&gt;")
    .replace(/"/g,"&quot;")
    .replace(/'/g,"&#039;");
}

function installManualFlashcardCreator(){
  if(document.getElementById("lceManualFlashcardButton")) return;

  const style=document.createElement("style");
  style.textContent=`
    #lceManualFlashcardButton{
      --lce-safe-bottom:env(safe-area-inset-bottom,0px);
      position:fixed;
      left:18px;
      bottom:calc(78px + env(safe-area-inset-bottom, 0px));
      z-index:2147483000;
      border:0;
      border-radius:999px;
      padding:12px 16px;
      background:#123d2b;
      color:#fff;
      font:800 14px/1 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
      box-shadow:0 8px 28px rgba(0,0,0,.24);
      cursor:pointer
    }
    #lceManualFlashcardButton:hover{transform:translateY(-1px)}
    #lceManualFlashcardPanel{
      position:fixed;
      left:14px;
      top:50%;
      transform:translateY(-50%);
      box-sizing:border-box;
      z-index:2147483001;
      width:min(390px,calc(100vw - 28px));
      max-height:min(680px,calc(100dvh - 40px));
      overflow:auto;
      background:#fff;
      color:#17231b;
      border:1px solid #d9e2dc;
      border-radius:20px;
      padding:18px;
      box-shadow:0 18px 50px rgba(0,0,0,.28);
      font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif
    }
    #lceManualFlashcardPanel[hidden]{display:none!important}
    #lceManualFlashcardPanel h2{margin:0 0 6px;font-size:1.25rem}
    #lceManualFlashcardPanel p{margin:0 0 14px;color:#607066;font-size:.9rem}
    #lceManualFlashcardPanel label{
      display:block;
      margin:10px 0 4px;
      font-weight:800;
      font-size:.82rem
    }
    #lceManualFlashcardPanel input,
    #lceManualFlashcardPanel textarea,
    #lceManualFlashcardPanel select{
      width:100%;
      box-sizing:border-box;
      border:1px solid #cfd9d2;
      border-radius:10px;
      padding:10px;
      background:#fff;
      color:#17231b;
      font:inherit
    }
    #lceManualFlashcardPanel textarea{min-height:74px;resize:vertical}
    .lceManualFlashActions{
      display:flex;
      gap:8px;
      flex-wrap:wrap;
      margin-top:14px
    }
    .lceManualFlashActions button,
    .lceManualFlashActions a{
      border:0;
      border-radius:10px;
      padding:10px 12px;
      text-decoration:none;
      font-weight:800;
      cursor:pointer
    }
    #lceManualFlashLookup{
      background:#173d6b;
      color:#fff
    }
    #lceManualFlashChoices{
      display:grid;
      gap:8px;
      margin-top:10px
    }
    .lceMeaningChoice{
      width:100%;
      text-align:left;
      border:1px solid #cad6cf;
      border-radius:11px;
      padding:10px 12px;
      background:#f7faf8;
      color:#17231b;
      cursor:pointer;
      font:inherit
    }
    .lceMeaningChoice:hover{
      background:#eef5f0
    }
    .lceMeaningChoice strong{
      display:block;
      margin-bottom:4px
    }
    #lceManualFlashSave{background:#176b43;color:#fff}
    #lceManualFlashClose{background:#edf2ee;color:#173d2b}
    .lceManualFlashOpen{background:#edf2ee;color:#173d2b}
    #lceManualFlashStatus{margin-top:10px;font-size:.86rem;font-weight:750}
    @media(max-width:600px){
      #lceManualFlashcardButton{left:12px;right:auto;bottom:calc(76px + env(safe-area-inset-bottom, 0px))}
      #lceManualFlashcardPanel{left:14px;right:auto}
    }
  `;
  document.head.appendChild(style);

  const button=document.createElement("button");
  button.id="lceManualFlashcardButton";
  button.type="button";
  button.textContent="📇 + Flashcard";
  button.setAttribute("aria-label","Create my flashcard");

  const panel=document.createElement("div");
  panel.id="lceManualFlashcardPanel";
  panel.hidden=true;
  panel.innerHTML=`
    <h2>📇 Create My Flashcard</h2>
    <p>Add any English word or phrase you want to study.</p>

    <label for="lceManualFlashTerm">Word or phrase</label>
    <input id="lceManualFlashTerm" autocomplete="off" placeholder="e.g. follow up">

    <div class="lceManualFlashActions">
      <button id="lceManualFlashLookup" type="button">🔎 Look Up Meaning</button>
    </div>

    <div id="lceManualFlashChoices"></div>

    <label for="lceManualFlashMeaning">Chosen meaning</label>
    <textarea id="lceManualFlashMeaning" placeholder="Choose a meaning above or write your own"></textarea>

    <label for="lceManualFlashPOS">Part of speech</label>
    <input id="lceManualFlashPOS" readonly placeholder="Filled when you choose a meaning">

    <label for="lceManualFlashSentence">Example sentence</label>
    <textarea id="lceManualFlashSentence" placeholder="Use it in a sentence"></textarea>

    <label for="lceManualFlashPhonics">Phonics / pronunciation note</label>
    <input id="lceManualFlashPhonics" placeholder="optional">

    <label for="lceManualFlashCategory">Category</label>
    <select id="lceManualFlashCategory">
      <option>General English</option>
      <option>Business English</option>
      <option>Medical English</option>
      <option>Technology</option>
      <option>Travel</option>
      <option>Grammar</option>
      <option>Logistics</option>
      <option>Commodities</option>
      <option>IELTS / TOEFL</option>
      <option>Student choice</option>
    </select>

    <div class="lceManualFlashActions">
      <button id="lceManualFlashSave" type="button">➕ Save Flashcard</button>
      <a class="lceManualFlashOpen" href="/activities/my-vocabulary-flashcards.html">📚 Study My Cards</a>
      <button id="lceManualFlashClose" type="button">Close</button>
    </div>

    <div id="lceManualFlashStatus" aria-live="polite"></div>
  `;

  document.body.appendChild(button);
  document.body.appendChild(panel);
  button.setAttribute("aria-controls",panel.id);
  button.setAttribute("aria-expanded","false");
  // Re-evaluate real rendered fixed controls, including legacy return links and Buddy.
  // Do not infer safety from a single hard-coded offset.
  if(window.requestAnimationFrame && document.querySelectorAll){
    let queued=false;
    function positionLauncher(){
      queued=false;
      const gap=12, width=button.offsetWidth || 150, height=button.offsetHeight || 44;
      const vh=window.visualViewport?.height || window.innerHeight;
      const vw=window.visualViewport?.width || window.innerWidth;
      const offsetY=window.visualViewport?.offsetTop || 0;
      const offsetX=window.visualViewport?.offsetLeft || 0;
      const occupied=[];
      document.querySelectorAll('button,a,aside,[role="dialog"],[data-floating-control]').forEach(el=>{
        if(el===button || panel.contains(el) || el.closest('#lceVocabularyPopup'))return;
        const rect=el.getBoundingClientRect();
        if(!rect.width || !rect.height || getComputedStyle(el).visibility==='hidden')return;
        let ancestor=el, fixed=false;
        while(ancestor && ancestor!==document.body){
          if(getComputedStyle(ancestor).position==='fixed'){fixed=true;break;}
          ancestor=ancestor.parentElement;
        }
        if(fixed)occupied.push(rect);
      });
      let chosen=null;
      // Prefer a left-hand rail, leaving the site's right-hand Buddy control alone.
      for(let bottom=gap+6+(parseFloat(getComputedStyle(button).getPropertyValue("--lce-safe-bottom"))||0);bottom<vh-height-gap;bottom+=height+gap){
        const candidate={left:offsetX+gap,right:offsetX+gap+width,top:offsetY+vh-bottom-height,bottom:offsetY+vh-bottom};
        if(candidate.right>offsetX+vw-gap)break;
        if(!occupied.some(r=>candidate.left<r.right+gap && candidate.right>r.left-gap && candidate.top<r.bottom+gap && candidate.bottom>r.top-gap)){chosen=candidate;break;}
      }
      // A full-screen dialog can leave no safe space. Restore on close.
      button.style.visibility=chosen?'visible':'hidden';
      if(chosen){button.style.left=chosen.left+'px';button.style.top=chosen.top+'px';button.style.bottom='auto';}
    }
    const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(positionLauncher);}};
    window.addEventListener('resize',schedule,{passive:true});
    window.addEventListener('scroll',schedule,{passive:true});
    window.visualViewport?.addEventListener('resize',schedule);
    window.visualViewport?.addEventListener('scroll',schedule);
    new MutationObserver(records=>{if(records.some(r=>r.target!==button && !panel.contains(r.target)))schedule();}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden','open']});
    schedule();
  }

  const term=panel.querySelector("#lceManualFlashTerm");
  const meaning=panel.querySelector("#lceManualFlashMeaning");
  const sentence=panel.querySelector("#lceManualFlashSentence");
  const phonics=panel.querySelector("#lceManualFlashPhonics");
  const posField=panel.querySelector("#lceManualFlashPOS");
  const category=panel.querySelector("#lceManualFlashCategory");
  const status=panel.querySelector("#lceManualFlashStatus");
  const lookup=panel.querySelector("#lceManualFlashLookup");
  const choices=panel.querySelector("#lceManualFlashChoices");
  let selectedPartOfSpeech="",lookupRequest=0;
  term.oninput=function(){lookupRequest++;meaning.value="";phonics.value="";posField.value="";selectedPartOfSpeech="";choices.innerHTML="";lookup.disabled=false;lookup.textContent="🔎 Look Up Meaning";status.textContent="";};
  function openCreator(options){
    panel.hidden=false;button.setAttribute("aria-expanded","true");
    if(options?.term){term.value=options.term;term.oninput();}
    if(options?.category && Array.from(category.options || []).some(o=>o.value===options.category))category.value=options.category;
    setTimeout(()=>term.focus(),0);
  }
  window.LCEOpenFlashcardCreator=openCreator;

  button.onclick=function(){
    panel.hidden=!panel.hidden;
    button.setAttribute("aria-expanded",String(!panel.hidden));
    if(!panel.hidden) setTimeout(()=>term.focus(),0);
  };

  panel.querySelector("#lceManualFlashClose").onclick=function(){
    panel.hidden=true;
    button.setAttribute("aria-expanded","false");
    button.focus?.();
  };
  panel.onkeydown=function(event){if(event.key==="Escape")panel.querySelector("#lceManualFlashClose").click();};

  lookup.onclick=async function(){
    const clean=term.value.trim();

    if(!clean){
      status.textContent="❌ Type a word or phrase first.";
      term.focus();
      return;
    }

    const request=++lookupRequest;
    meaning.value="";selectedPartOfSpeech="";posField.value="";phonics.value="";
    lookup.disabled=true;
    lookup.textContent="🔎 Looking up…";
    status.textContent="Finding learner-friendly meanings…";
    choices.innerHTML="";

    try{
      const response=await fetch(
        "/api/vocabulary-definition?word="+encodeURIComponent(clean)
      );

      const data=await response.json();
      if(request!==lookupRequest || term.value.trim()!==clean)return;

      if(!response.ok || !data || data.ok===false){
        throw new Error("Lookup failed");
      }

      const found=Array.isArray(data.meanings) && data.meanings.length
        ? data.meanings
        : data.meaning
          ? [{
              meaning:data.meaning,
              partOfSpeech:data.partOfSpeech || ""
            }]
          : [];

      if(!found.length){
        status.textContent="❌ No reliable meaning was found. You can write your own.";
        return;
      }

      phonics.value=data.phonics || data.phonetic || "";

      found.forEach(function(item,index){
        const choice=document.createElement("button");
        choice.type="button";
        choice.className="lceMeaningChoice";

        const pos=item.partOfSpeech
          ? item.partOfSpeech
          : "Meaning "+(index+1);

        choice.innerHTML=
          "<strong>"+escapeHtml(pos)+"</strong>"+
          escapeHtml(item.meaning || "");

        choice.onclick=function(){
          meaning.value=item.meaning || "";
          selectedPartOfSpeech=item.partOfSpeech || data.partOfSpeech || "";
          posField.value=selectedPartOfSpeech;
          phonics.value=item.phonics || item.phonetic || data.phonics || data.phonetic || "";
          status.textContent="✅ Meaning selected. You can edit it before saving.";
        };

        choices.appendChild(choice);
      });

      if(found.length===1){
        meaning.value=found[0].meaning || "";
        selectedPartOfSpeech=
          found[0].partOfSpeech ||
          data.partOfSpeech ||
          "";
        posField.value=selectedPartOfSpeech;
        status.textContent="✅ Meaning found. You can edit it before saving.";
      }else{
        status.textContent="👇 Choose the meaning you want for your flashcard.";
      }
    }catch(err){
      if(request!==lookupRequest)return;
      console.error("Flashcard dictionary lookup failed",err);
      status.textContent="❌ Meaning lookup is unavailable. You can still write your own meaning.";
    }finally{
      if(request===lookupRequest){
      lookup.disabled=false;
      lookup.textContent="🔎 Look Up Meaning";
      }
    }
  };

  panel.querySelector("#lceManualFlashSave").onclick=async function(){
    const clean=term.value.trim();
    const cleanMeaning=meaning.value.trim();

    if(!clean){
      status.textContent="❌ Add a word or phrase first.";
      return;
    }

    if(!cleanMeaning){
      status.textContent="❌ Add a meaning first.";
      return;
    }

    const card={
      id:"manual-"+Date.now()+"-"+Math.random().toString(36).slice(2,8),
      term:clean,
      phonics:phonics.value.trim(),
      meaning:cleanMeaning,
      sentence:sentence.value.trim(),
      source:"Let’s Chat English • "+category.value,
      partOfSpeech:selectedPartOfSpeech
    };

    status.textContent="Saving flashcard…";

    try{
      // Always save to the device first.
      if(window.LCEVocabulary.save(card)===false)throw new Error("Device storage unavailable");

      // Also sync to the student's account when available.
      try{
        const response=await fetch("/api/vocabulary-flashcards",{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify(card)
        });

        if(!response.ok){
          status.textContent="✅ Saved on this device. Account sync is currently unavailable.";
        }else{
          status.textContent="✅ Saved to My Vocabulary Flashcards.";
        }
      }catch{
        status.textContent="✅ Saved on this device. Account sync is currently unavailable.";
      }

      term.value="";
      meaning.value="";
      sentence.value="";
      phonics.value="";
      choices.innerHTML="";
      selectedPartOfSpeech="";posField.value="";
    }catch(err){
      console.error("Manual flashcard save failed",err);
      status.textContent="❌ Flashcard could not be saved.";
    }
  };
}

if(document.readyState==="loading"){
  document.addEventListener("DOMContentLoaded",installManualFlashcardCreator,{once:true});
}else{
  installManualFlashcardCreator();
}


window.LCEVocabulary={
  read:readCards,
  create:function(options){window.LCEOpenFlashcardCreator?.(options);},

  open:function(options){
    const element=options?.element || document.activeElement || document.body;
    return showPopup(null,Object.assign({element},options||{}));
  },

  save:function(card){
    const cards=readCards();
    const normalized=Object.assign({},card,{term:cleanTerm(card?.term)});
    const index=cards.findIndex(item=>cardKey(item.term)===cardKey(normalized.term));
    const merged=mergeCard(index>=0?cards[index]:null,normalized);
    if(index>=0) cards[index]=merged; else cards.unshift(merged);
    return writeCards(cards);
  },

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
