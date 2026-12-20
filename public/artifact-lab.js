(() => {
  const main = document.querySelector('.lab-main');
  const room = document.querySelector('#room');
  const doors = [...document.querySelectorAll('[data-open]')];
  const titles = { docusense:'DocuSense', promptforge:'PromptForge', studypilot:'StudyPilot', resumeiq:'ResumeIQ', codelens:'CodeLens', replycraft:'ReplyCraft' };
  const accents = { docusense:'green', promptforge:'red', studypilot:'gold', resumeiq:'blue', codelens:'purple', replycraft:'orange' };
  let active = '', lastResult = null, studyData = null, requestVersion = 0, opening = false;
  const esc = (v='') => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const field = (label,name,value='',opts={}) => `<label class="lab-field">${label}${opts.select?`<select name="${name}">${opts.select.map(v=>`<option>${esc(v)}</option>`).join('')}</select>`:`<textarea name="${name}" ${opts.rows?`rows="${opts.rows}"`:''} placeholder="${esc(opts.placeholder||'')}">${esc(value)}</textarea>`}</label>`;
  const button = (label,action,cls='lab-button') => `<button type="${action==='submit'?'submit':'button'}" class="${cls}" data-action="${action}">${label}</button>`;
  const box = (heading,content) => `<section class="result-block"><h3>${heading}</h3>${content}</section>`;
  const list = values => `<ul>${(Array.isArray(values)?values:[]).map(x=>`<li>${esc(typeof x==='string'?x:JSON.stringify(x))}</li>`).join('')||'<li>No items returned.</li>'}</ul>`;

  function openDoor(id,door){
    if(opening)return;
    opening=true;
    door.classList.add('opening');
    setTimeout(()=>{opening=false;active=id;main.classList.add('room-active',`theme-${accents[id]}`);room.hidden=false;renderRoom();room.scrollIntoView({behavior:reduced()?'auto':'smooth',block:'start'});room.querySelector('.room-back')?.focus({preventScroll:true});},reduced()?0:680);
  }
  function reduced(){return matchMedia('(prefers-reduced-motion: reduce)').matches;}
  doors.forEach(d=>d.addEventListener('click',()=>openDoor(d.dataset.open,d)));
  function renderRoom(){
    const intros={docusense:'Review clarity, structure, repetition, and visible writing signals. AI authorship judgments are uncertain and should never be treated as proof.',promptforge:'Turn an underspecified request into a prompt with a clear task, context, constraints, and output format.',studypilot:'Build understanding through an explanation, analogy, terminology, and a short interactive quiz.',resumeiq:'Compare the experience you provide with a job description. This does not predict hiring.',codelens:'Read and reason about code without executing it. Suggestions may need testing in your own environment.',replycraft:'Shape a rough note into a message that fits your audience, purpose, and tone.'};
    const forms={
      docusense:`${field('Paste document text','text','',{rows:12,placeholder:'Paste an essay, report, article, or assignment…'})}<p class="example">Example: “Urban trees reduce heat exposure by providing shade and cooling the air through evapotranspiration.”</p>`,
      promptforge:`${field('Your original prompt','prompt','',{rows:7,placeholder:'e.g. Help me with climate change'})}${field('Intended task','task','',{select:['Writing','Coding','Research','Analysis','Brainstorming','Learning']})}<p class="example">Tip: mention audience, context, constraints, and desired output.</p>`,
      studypilot:`${field('Topic or concept','concept','',{placeholder:'e.g. gradient descent'})}${field('Difficulty','level','',{select:['Beginner','Intermediate','Advanced']})}<p class="example">Try: “How does a neural network learn?”</p>`,
      resumeiq:`${field('Resume text','resume','',{rows:9,placeholder:'Paste relevant resume text. Remove personal contact details first if you prefer.'})}${field('Job description','job','',{rows:8,placeholder:'Paste the role description…'})}`,
      codelens:`${field('Code','code','',{rows:13,placeholder:'Paste code to explain or review…'})}${field('Language','language','',{select:['Python','JavaScript','C++','Java','Other']})}<p class="example">Code is analyzed as text and never executed by this service.</p>`,
      replycraft:`${field('Rough message or intent','message','',{rows:7,placeholder:'Write your rough note or describe what you want to say…'})}${field('Message type','type','',{select:['Professional email','Client reply','Follow-up','LinkedIn message','General message']})}${field('Tone','tone','',{select:['Professional','Friendly','Formal','Concise','Persuasive']})}`
    };
    const names={docusense:'DOCUMENT INTELLIGENCE',promptforge:'PROMPT ENGINEERING WORKSHOP',studypilot:'INTERACTIVE LEARNING STUDIO',resumeiq:'CAREER ANALYSIS ROOM',codelens:'DEVELOPER’S AI LABORATORY',replycraft:'COMMUNICATION STUDIO'};
    room.className='room';room.dataset.artifact=active;
    room.innerHTML=`<div class="room-head"><div><span class="room-kicker">${names[active]} · POWERED BY THE PORTFOLIO AI</span><h2>${titles[active]}</h2><p>${intros[active]}</p></div>${button('← Back to Artifact Lab','back','room-back')}</div><div class="tool-layout"><section class="lab-panel tool-input"><div class="tool-mark">${({docusense:'▤',promptforge:'✳',studypilot:'✎',resumeiq:'▧',codelens:'⌘',replycraft:'✉'})[active]}</div><h3>Start with your material</h3><form class="tool-form">${forms[active]}<div class="lab-controls"><button type="button" class="lab-button sample-button" data-action="sample">Load sample</button>${button('Analyze with AI','submit','lab-button primary-tool')}<button type="button" class="lab-button" data-action="clear">Clear</button></div></form></section><section class="lab-panel tool-output"><div class="output-head"><span class="room-kicker">RESULT CONSOLE</span><span class="ai-state" id="aiState">READY</span></div><div id="toolResult" class="result-content" aria-live="polite"><div class="empty-result"><b>✦</b><h3>Your result will appear here</h3><p>Enter some material and run the tool. Your text is sent securely to the portfolio AI for this request.</p></div></div></section></div>`;
  }
  room.addEventListener('click',async e=>{
    const b=e.target.closest('[data-action]');if(!b)return;
    if(b.dataset.action==='back'){requestVersion++;opening=false;main.classList.remove('room-active',...Object.values(accents).map(x=>`theme-${x}`));room.hidden=true;doors.forEach(d=>d.classList.remove('opening'));document.querySelector('#doorway').scrollIntoView({behavior:reduced()?'auto':'smooth'});doors.find(d=>d.dataset.open===active)?.focus({preventScroll:true});return;}
    if(b.dataset.action==='clear'){requestVersion++;renderRoom();return;}
    if(b.dataset.action==='sample'){const samples={docusense:{text:'Urban trees reduce heat exposure by providing shade and cooling the air through evapotranspiration. Tree cover is not distributed evenly across cities, so some neighborhoods face greater heat risk during summer.'},promptforge:{prompt:'Help me make a study plan for learning Python.',task:'Learning'},studypilot:{concept:'How gradient descent helps a model learn',level:'Beginner'},resumeiq:{resume:'Data analyst intern with experience using Python, pandas, SQL, and Excel. Cleaned a 20,000-row sales dataset, built weekly dashboards, and presented findings to a five-person team.',job:'Junior Data Analyst. Required: SQL, Python, spreadsheet skills, data cleaning, dashboard reporting, and clear communication.'},codelens:{code:`def average(values):
    total = 0
    for value in values:
        total += value
    return total / len(values)

print(average([4, 8, 12]))`,language:'Python'},replycraft:{message:'Hi, I saw your message about the project deadline. I can send you the first draft by Thursday afternoon. Let me know if there is anything specific you want me to focus on.',type:'Professional email',tone:'Friendly'}};const form=room.querySelector('.tool-form');for(const [name,value] of Object.entries(samples[active]||{})){const input=form.elements.namedItem(name);if(input)input.value=value;}form.querySelector('textarea,select')?.focus();return;}
    if(b.dataset.action==='copy'){await copyText(b.dataset.copy||'');b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1200);return;}
    if(b.dataset.action==='quiz'){await checkQuiz(+b.dataset.index,+b.dataset.choice,b);return;}
    if(b.dataset.action==='revise'){const instruction=room.querySelector('[name="revision"]')?.value.trim();if(!instruction)return showError('Add a revision instruction first.');const message=room.querySelector('[name="message"]')?.value.trim()||lastResult?.polished||'';await callAI({task:'replyCraft',input:{message,type:room.querySelector('[name="type"]')?.value||'General message',tone:room.querySelector('[name="tone"]')?.value||'Professional',revision:`Previous draft: ${lastResult?.polished||''}\nRevision requested: ${instruction}`}});}
  });
  room.addEventListener('submit',async e=>{if(!e.target.matches('.tool-form'))return;e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());let task=active==='docusense'?'docuSense':active==='promptforge'?'promptForge':active==='studypilot'?'studyPilot':active==='resumeiq'?'resumeIQ':active==='codelens'?'codeLens':'replyCraft';await callAI({task,input:data});});

  async function callAI(payload){
    const version=++requestVersion;
    const state=room.querySelector('#aiState'),out=room.querySelector('#toolResult');
    if(state){state.textContent='THINKING';state.classList.add('busy');}
    if(out)out.innerHTML='<div class="loading-result"><span></span><span></span><span></span><p>Working through your request…</p></div>';
    room.querySelectorAll('button:not([data-action="back"])').forEach(b=>b.disabled=true);
    try{
      const response=await fetch('/api/artifact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const body=await response.json().catch(()=>({}));
      if(version!==requestVersion)return;
      if(!response.ok)throw new Error(body.error||'The AI request failed. Please try again.');
      if(!body.result||typeof body.result!=='object')throw new Error('The AI returned an unexpected result. Please try again.');
      lastResult=body.result;renderResult(payload.task,body.result,payload.input);
      if(state){state.textContent='COMPLETE';state.classList.remove('busy');}
    }catch(err){if(version===requestVersion){showError(err.message||'The AI service could not be reached. Please try again shortly.');if(state){state.textContent='ERROR';state.classList.remove('busy');}}}
    finally{if(version===requestVersion)room.querySelectorAll('button').forEach(b=>b.disabled=false);}
  }
  function showError(message){const out=room.querySelector('#toolResult');if(out)out.innerHTML=`<div class="error-result"><b>Request not completed</b><p>${esc(message)}</p><small>Your material was not saved by this page. You can edit it and try again.</small></div>`;}
  function renderResult(task,r,input={}){
    const out=room.querySelector('#toolResult');if(!out)return;
    if(task==='docuSense')out.innerHTML=`<div class="assessment"><small>CAUTIOUS TEXTUAL ASSESSMENT</small><strong>${esc(r.assessment||'Signals are mixed')}</strong><p>${esc(r.caveat||'Text alone cannot reliably establish authorship.')}</p></div>${box('Signals considered',list(r.signals))}${box('Writing quality',`<div class="quality-grid">${Object.entries(r.quality||{}).map(([k,v])=>`<div><small>${esc(k)}</small><p>${esc(v)}</p></div>`).join('')}</div>`)}${box('Repetitive or generic passages',list((r.repetitiveSections||[]).map(x=>`${x.quote||''} — ${x.reason||''}`)))}${box('Sentence improvements',list((r.improvements||[]).map(x=>`${x.original||''} → ${x.suggestion||''} (${x.reason||''})`)))}${box('Quality report',`<p>${esc(r.report||'')}</p>`)}<p class="caution">AI-likeness indicators are not a validated detector. Short text, formulaic genres, editing tools, and non-native English can produce false signals.</p>`;
    if(task==='promptForge')out.innerHTML=`${box('Ambiguities',list(r.ambiguity))}${box('Missing context',list(r.missingContext))}${box('Improved prompt',copyBlock(r.improved))}${box('Detailed version',copyBlock(r.detailed))}${box('Concise version',copyBlock(r.concise))}${box('What changed and why',list((r.changes||[]).map(x=>`${x.change||''}: ${x.reason||''}`)))}`;
    if(task==='studyPilot'){studyData=r;out.innerHTML=`${box('Concept explanation',`<p>${esc(r.explanation||'')}</p>`)}${box('An analogy',`<p>${esc(r.analogy||'')}</p>`)}${box('Key terminology',list((r.terms||[]).map(x=>`${x.term}: ${x.meaning}`)))}<section class="result-block quiz-block"><h3>Check your understanding</h3>${(r.quiz||[]).map((q,i)=>`<div class="quiz-question"><b>${i+1}. ${esc(q.question)}</b><div>${(q.options||[]).map((o,n)=>`<button class="quiz-option" data-action="quiz" data-index="${i}" data-choice="${n}">${esc(o)}</button>`).join('')}</div><p class="quiz-feedback" id="quizFeedback${i}"></p></div>`).join('')}</section>`;}
    if(task==='resumeIQ')out.innerHTML=`<div class="match-banner">MATCH REVIEW <span>Evidence-based comparison · no hiring prediction</span></div>${box('Strengths',list(r.strengths))}${box('Relevant matches',`<div class="match-list">${(r.matches||[]).map(x=>`<div><b>${esc(x.skill)}</b><p>${esc(x.evidence)}</p></div>`).join('')}</div>`)}${box('Gaps or weakly represented requirements',list(r.gaps))}${box('Resume improvements',list(r.improvements))}${box('Tailored professional summary',copyBlock(r.summary))}`;
    if(task==='codeLens')out.innerHTML=`${box('What this code does',`<p>${esc(r.overview||'')}</p>`)}${box('Step by step',list((r.steps||[]).map(x=>`${x.line?`Line ${x.line}: `:''}${x.explanation||''}`)))}${box('Potential issues',list((r.issues||[]).map(x=>`${x.issue||''} — ${x.why||''} Suggested fix: ${x.fix||''}`)))}${box('Possible corrected version',`<pre class="code-result">${esc(r.correctedCode||'No correction suggested.')}</pre>${r.correctedCode?copyBlock(r.correctedCode):''}`)}${box('Complexity',`<p>${esc(r.complexity||'Not determined')}</p>`)}${box('Example walkthrough',`<p>${esc(r.example||'')}</p>`)}`;
    if(task==='replyCraft'){const pol=esc(r.polished||'');out.innerHTML=`${box('Polished message',copyBlock(r.polished))}${box('Alternative versions',list(r.alternatives))}${box('Craft notes',list(r.notes))}<section class="result-block revise-block"><h3>Refine this message</h3><textarea name="revision" rows="3" placeholder="e.g. Make it warmer and shorten the second paragraph"></textarea><button class="lab-button" data-action="revise">Revise with AI</button></section>`;}
  }
  function copyBlock(value){const safe=esc(value||'');return `<div class="copy-block"><p>${safe||'No text returned.'}</p><button class="copy-button" data-action="copy" data-copy="${safe.replace(/"/g,'&quot;')}">Copy</button></div>`;}
  async function copyText(text){try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);return;}}catch{}const input=document.createElement('textarea');input.value=text;input.style.position='fixed';input.style.opacity='0';document.body.append(input);input.select();document.execCommand('copy');input.remove();}
  async function checkQuiz(index,chosen,button){const q=studyData?.quiz?.[index];if(!q)return;const correct=chosen===Number(q.answerIndex);const p=room.querySelector(`#quizFeedback${index}`);if(!p)return;room.querySelectorAll(`[data-index="${index}"]`).forEach(b=>b.disabled=true);p.textContent='Checking your reasoning…';try{const fb=await fetch('/api/artifact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task:'studyFeedback',input:{concept:room.querySelector('[name="concept"]')?.value||'',question:q.question,correctAnswer:q.options?.[q.answerIndex]||'',userAnswer:q.options?.[chosen]||'No answer selected',explanation:q.explanation||''}})});const data=await fb.json().catch(()=>({}));p.textContent=fb.ok?`${correct?'Correct. ':'Not quite. '}${data.result?.feedback||q.explanation||''} ${data.result?.nextHint||''}`:(correct?'Correct. ':'Not quite. ')+(q.explanation||data.error||'Review the explanation above and try again.');}catch{p.textContent=`${correct?'Correct. ':'Not quite. '}${q.explanation||'Please review the explanation above.'}`;}}
})();




