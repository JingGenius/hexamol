(function(){
var CARD='https://huggingface.co/google/cellgemma-e4b',REP='https://storage.googleapis.com/deepmind-media/gemma/cellgemma-report.pdf';
var INT={small:'Small-molecule drug',crispr:'Gene perturbation (CRISPR)',immune:'Cytokine, immune stimulus or immunotherapy',other:'Something else (radiation, antibody, drug combination, ...)'};
function S(t,u){return {t:t,u:u}}
var SCI={t:'SciPlex 3 (small molecules): the model card lists A549, K562 and MCF7, and the report names the same three lines. The matching decoder is called sciplex.',s:[S('Model card',CARD),S('Technical report',REP)]};
var NAD={t:'Nadig and Replogle Perturb-seq (gene perturbations): HepG2, Jurkat, K562 and RPE1 are named in the model card and the report. The matching decoder is called nadig/replogle.',s:[S('Model card',CARD),S('Technical report',REP)]};
var CTX=[
 {id:'a549',n:'A549 (lung adenocarcinoma line)',named:{small:SCI}},
 {id:'k562',n:'K562 (chronic myelogenous leukaemia line)',named:{small:SCI,crispr:{t:'Two gene-perturbation datasets name K562: Norman (CRISPRa, combinations of genes) and Nadig and Replogle Perturb-seq. Decoders: norman, nadig/replogle.',s:[S('Model card',CARD),S('Technical report',REP)]}}},
 {id:'mcf7',n:'MCF7 (breast cancer line)',named:{small:SCI}},
 {id:'hepg2',n:'HepG2',named:{crispr:NAD}},
 {id:'jurkat',n:'Jurkat',named:{crispr:NAD}},
 {id:'rpe1',n:'RPE1',named:{crispr:NAD}},
 {id:'hesc',n:'Human embryonic stem cells',named:{crispr:{t:'The 2025 Virtual Cell Challenge dataset (gene perturbations) is described in the model card as human embryonic stem cells. The matching decoder is called vcc.',s:[S('Model card',CARD)]}}},
 {id:'pbmc',n:'PBMC (peripheral blood mononuclear cells)',named:{immune:{t:'Parse 10M (PBMCs from many donors) and Dong (PBMC subpopulations) are the cytokine datasets. Decoders: parse, dong.',s:[S('Model card',CARD),S('Technical report',REP)]}}},
 {id:'tme',n:'Patient tumour microenvironment',named:{immune:{t:'TISCH2 (single-cell data from patients in tumour immunotherapy cohorts) is the clinical dataset; the decoder is called tisch. The model card names no cancer types. The report lists cohorts for lung, basal cell, colorectal, Merkel cell, melanoma, myeloma, CLL, ALL, glioma, AML, ovarian and squamous cell cancers.',s:[S('Model card',CARD),S('Technical report',REP)]}}},
 {id:'cancer',n:'Another human cancer cell line',note:'The model card describes Tahoe-100M, L1000 and EmeraldBay only as covering diverse or broad panels of human cancer cell lines, and the report does not list the lines. Whether your line is among them cannot be looked up here. The datasets\u2019 own documentation may list their lines; this site has not checked it.'},
 {id:'neuron',n:'A neuron or other neural cell',note:'The words neuron and neuronal do not appear in the model card or in the technical report text we read. The report lists brain or CNS only as one lineage of cancer cell lines in a figure, and one glioma tumour cohort among the TISCH2 test data. The model card says its training data are concentrated in cancer cell lines and immune cells.'},
 {id:'primary',n:'Another healthy primary cell type (not immune)',note:'Pretraining used broad human tissue atlases (CELLxGENE, Human Cell Atlas), but the contexts the model was fine-tuned and tested on are the ones named in this tool. The developers list healthy-tissue effects as unresolved.'},
 {id:'nonhuman',n:'A non-human cell (mouse, rat, ...)',note:'The model card says pretraining included data from 24 species, but every named fine-tuning context is human. Nothing in the documents describes perturbation prediction for non-human cells.'}
];
var gS=document.getElementById('f-ctx'),iS=document.getElementById('f-int'),oS=document.getElementById('f-goal'),out=document.getElementById('out');
CTX.forEach(function(c){var o=document.createElement('option');o.value=c.id;o.textContent=c.n;gS.appendChild(o)});
Object.keys(INT).forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent=INT[k];iS.appendChild(o)});
function lc(n){return /^(A |Another)/.test(n)?n.charAt(0).toLowerCase()+n.slice(1):n}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function links(a){return a.map(function(x){return '<a href="'+x.u+'" rel="noopener">'+x.t+'</a>'}).join(' \u00b7 ')}
function tag(){return '<span class="tag t-rec">Recorded data</span>'}
var CAUT='<h4>What this does not tell you</h4><ul>'
 +'<li>Being named is not the same as being accurate. In the developers\u2019 own tests, accuracy varies a lot between situations, and for cell lines the model had not seen it was sometimes close to a simple baseline.</li>'
 +'<li>The model card gives no numeric concentration range and does not mention exposure time. The prompt has no field for exposure time, so a prediction cannot be tied to a time point.</li>'
 +'<li>Your own molecule or gene may not resemble anything the model learned from. The prompt must also follow the format used in training, with the matching decoder.</li></ul>';

var D='2026-12-29',NV='Not verified: taken from research notes of 2026-12-29; the original page could not be read or gave no such detail';
var MODELS=[
 ['State (Arc Institute)','https://github.com/ArcInstitute/state','Predicting how cells respond to perturbations.','Code CC BY-NC-SA 4.0. Model weights and outputs: Arc State Model Non-Commercial License, plus an acceptable-use policy. Both non-commercial.',D+' (repository page)'],
 ['C2S-Scale (Yale, Google)','https://github.com/vandijklab/cell2sentence','Language models that read single-cell data written as text; Gemma-2-27B is the largest.','Code Apache-2.0. The repository page gives no weights licence and points to each Hugging Face card; the Gemma-2-27B model card says its weights are CC BY 4.0.','Code '+D+'; 27B model card, copy of 2026-12-22'],
 ['GEARS (Stanford)','https://github.com/snap-stanford/GEARS','Predicting responses to single and multiple gene perturbations.','MIT.',D+' (repository page)'],
 ['scGPT','https://github.com/bowang-lab/scGPT','General single-cell foundation model. Perturbation prediction is one fine-tuning use, not its only purpose.','MIT.',D+' (repository page)'],
 ['UCE (Stanford)','https://github.com/snap-stanford/UCE','General single-cell embedding model for many species. Not built for perturbation prediction.','MIT.',D+' (repository page)'],
 ['CPA (Theis lab)','https://github.com/theislab/cpa','Predicting combined effects of perturbations, such as drugs and doses.','BSD-3-Clause.',D+' (repository page)'],
 ['scFoundation (BioMap)','https://github.com/biomap-research/scFoundation','Large single-cell foundation model.','Code Apache-2.0. The weights come under a separate Model License: non-commercial research use only, with copying, publishing and distribution of the weights barred and no sublicensing.','Code '+D+'; Model License (MODEL_LICENSE file), copy of 2027-01-01'],
 ['Geneformer','https://github.com/ctheodoris/Geneformer','General single-cell foundation model.','Apache-2.0 (Hugging Face model card). The GitHub page could not be read.','Model card, copy of 2026-12-19'],
 ['CellularAI (Illumina)','https://github.com/Illumina/CellularAI','Predicting responses to genetic perturbations in unseen cell types.','Code Apache-2.0. The training summary data are access-controlled with their own terms. The page does not mention model weights.','Repository page, copy of 2026-11-25'],
 ['TxPert (Recursion)','https://github.com/valence-labs/TxPert','Predicting transcriptional effects of perturbations.','Recursion Non-Commercial End User License Agreement. The page says only a subset of the models in the paper is provided.','Repository page, copy of 2026-11-09']
];
var DATA=[
 ['Tahoe-100M','https://huggingface.co/datasets/tahoebio/Tahoe-100M','Single-cell responses of about 50 cancer cell lines to small-molecule drugs at several doses, over 100 million profiles. The dataset card gives the drug count inconsistently (1,100 in the text, 379 in a table), so no single figure is quoted here.','CC0 (public domain).','Dataset card, copy of 2026-12-15',['small']],
 ['scPerturb','https://projects.sanderlab.org/scperturb/','A harmonised collection of 44 single-cell perturbation datasets (gene and drug).','The project page states no licence. Check each dataset before reuse.','Count: Nature Methods 2024 abstract. Licence: not stated on the project page.',['crispr','small']],
 ['Virtual Cell Challenge 2026 data','https://virtualcellchallenge.org/','Gene knockdowns (CRISPRi) in six cell lines from different tissues of origin. Arc\u2019s announcement does not name the cell lines or give the number of genes. The 2026 task had no training set. A separate 2025 dataset (300 knockdowns in H1 embryonic stem cells) can be downloaded through the Arc Virtual Cell Atlas.','The Arc announcement states no licence for either dataset. Check the download page before reuse.','Arc announcement page, copy of 2026-12-31',['crispr']],
 ['CLUE / L1000 (Broad)','https://clue.io','Gene-expression signatures of many drugs and gene perturbations in cell lines.','Terms page: access keys, code and data files are for academic use within not-for-profit institutions, keys are personal, and redistribution is not allowed.','Terms page, stored copy (date unknown), read 2026-12-31',['small','crispr']],
 ['DepMap / PRISM','https://depmap.org/portal/','Cancer cell-line dependencies and drug-sensitivity screens.','No licence is stated on the front page. The Terms & Conditions page returned a browser check when we tried it on 2026-12-31, so its terms are still not read.','Portal front page, copy of 2026-12-30; terms page not readable (tried again 2027-01-01, same browser check)',['small','crispr']],
 ['CZ CELLxGENE','https://cellxgene.cziscience.com/','Curated human and mouse single-cell atlases, mostly unperturbed cells.','The citation page states no licence. Check each dataset page.','Citation page, copy of 2026-12-31',['immune','other']],
 ['GEO (NCBI)','https://www.ncbi.nlm.nih.gov/geo/','Archive of expression studies of every kind, including immune and drug treatments. Search by hand.','Per study. NCBI\u2019s disclaimer page returned a browser check, so its terms are not read.','Terms page not readable on 2026-12-31 or 2027-01-01 (browser check)',['small','crispr','immune','other']],
 ['ArrayExpress (EMBL-EBI)','https://www.ebi.ac.uk/biostudies/arrayexpress','Archive of expression studies, like GEO.','Per study. EMBL-EBI\u2019s general terms of use name no default licence: data owners set the reuse terms, and EMBL-EBI asks for attribution.','EMBL-EBI terms of use, copy of 2026-12-31 (read 2027-01-01)',['small','crispr','immune','other']]
];
function fillTbl(id,rows,n){var tb=document.querySelector('#'+id+' tbody');if(!tb)return;rows.forEach(function(x){var tr=document.createElement('tr');
 var nm=x[1]?'<a href="'+x[1]+'" rel="noopener">'+esc(x[0])+'</a>':esc(x[0]);
 tr.innerHTML='<td>'+nm+'</td><td>'+esc(x[2])+'</td><td>'+esc(x[3])+'</td><td class="mono">'+esc(x[4])+'</td>';tb.appendChild(tr)})}
fillTbl('mod-tbl',MODELS);fillTbl('dat-tbl',DATA);
function dataBlock(it){var rows=DATA.filter(function(d){return d[5].indexOf(it)>-1});if(!rows.length)return '';
 return '<h4>Public experimental data on record for this kind of intervention</h4><ul>'+rows.map(function(d){return '<li><a href="'+d[1]+'" rel="noopener">'+esc(d[0])+'</a>: '+esc(d[2])+'</li>'}).join('')+'</ul><p class="sub">That a dataset exists does not mean it contains your cell line or your compound. Open it and look.</p>'}
function render(){
 var goal=oS.value,cx=gS.value,it=iS.value;
 if(goal==='data'){
  if(!it){out.innerHTML='<p class="sub" style="margin:18px 0 0">Choose a kind of intervention to see where public data may exist.</p>';return}
  out.innerHTML='<div class="res named">'+tag().replace('Recorded data','Experimental result')+'<h3><span class="badge named">ON RECORD</span>Public data for '+INT[it].toLowerCase()+'</h3>'+dataBlock(it)+'<p>The "Cell line or cell type" box is not used for this question, because the cell-line lists are not copied here.</p></div>';return;
 }
 if(goal==='patient'){
  out.innerHTML='<div class="res blocked">'+tag()+'<h3><span class="badge blocked">NOT INTENDED</span>Not a use the developers support</h3>'
  +'<p>The model card says the model must not be used for clinical diagnosis, patient care or medical decision-making. It also says biological hypotheses and candidate targets need independent validation in the laboratory. A gene-expression prediction does not show whether something works or is safe in people.</p>'
  +'<p class="srcs">Source: '+links([S('Model card',CARD),S('Technical report',REP)])+'</p>'
  +'<p>If you meant to ask which genes may shift in a cell context, change the first box.</p></div>';return;
 }
 if(!cx||!it){out.innerHTML='<p class="sub" style="margin:18px 0 0">Choose a cell context and an intervention to see the answer.</p>';return}
 var c=CTX.filter(function(x){return x.id===cx})[0],nm=c.named&&c.named[it];
 if(nm){
  out.innerHTML='<div class="res named">'+tag()+'<h3><span class="badge named">NAMED</span>'+esc(c.n)+' with '+INT[it].toLowerCase()+'</h3>'
  +'<h4>What the documentation says</h4><p>'+nm.t+'</p><p class="srcs">Source: '+links(nm.s)+'</p>'+CAUT+dataBlock(it)+'</div>';return;
 }
 var why=c.note||'',other='';
 if(c.named){var ks=Object.keys(c.named).map(function(k){return INT[k].toLowerCase()});other='<p>This context is named, but only for a different kind of intervention: '+ks.join(', ')+'. For '+INT[it].toLowerCase()+' the documents say nothing, so we cannot conclude.</p>'}
 if(it==='other'&&!why&&!other)why='The documents name no datasets for this kind of intervention.';
 if(it==='other'&&(c.named||c.note))other+='<p>The documents also name no datasets for this kind of intervention.</p>';
 out.innerHTML='<div class="res unknown">'+tag()+'<h3><span class="badge unknown">NOT NAMED</span>Cannot conclude for '+esc(lc(c.n))+' with '+INT[it].toLowerCase()+'</h3>'
 +'<h4>What the documentation says</h4>'+(why?'<p>'+esc(why)+'</p>':'')+other
 +'<p>The model card says a decoder (the part that turns the model\u2019s output into expression values) does not carry over to data from a different assay or normalisation without retraining, and gives no statement that the model works beyond the datasets it lists.</p>'
 +'<p class="srcs">Source: '+links([S('Model card',CARD),S('Technical report',REP)])+'</p>'
 +'<h4>What you can do</h4><ul><li>Treat any prediction for this case as unsupported by the documentation, and say so when you report it.</li><li>Ask the developers, or look for a direct measurement of your case instead.</li></ul>'+dataBlock(it)+'</div>';
}
oS.addEventListener('change',function(){gS.disabled=(oS.value==='data');render()});[gS,iS].forEach(function(s){s.addEventListener('change',render)});
})();
