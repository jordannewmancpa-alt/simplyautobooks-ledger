const appearancePresets=[
['original','Simply Classic','#087d71','#102e39','#f3f6f7','system','standard','soft','left'],
['navy','Executive Navy','#2456a6','#142b50','#edf2f8','system','standard','raised','left'],
['forest','Forest Ledger','#267344','#183c31','#edf5ef','human','spacious','soft','left'],
['slate','Slate Minimal','#475569','#263343','#f1f5f9','system','compact','flat','left'],
['indigo','Indigo Studio','#5144a9','#30265b','#f3f0fa','human','standard','raised','left'],
['ocean','Ocean Blue','#036b91','#0e3d59','#eef7fb','system','spacious','soft','left'],
['rose','Rosewood','#9b4160','#502d43','#faf0f4','serif','standard','soft','left'],
['sand','Warm Sand','#8d5a2b','#4b382b','#f8f2e8','serif','spacious','flat','left'],
['graphite','Graphite Pro','#374151','#20252c','#f0f1f3','system','compact','flat','left'],
['mint','Mint Fresh','#14765a','#23534a','#effaf5','human','spacious','raised','left'],
['plum','Royal Plum','#78418f','#422554','#f7f0fa','serif','standard','raised','left'],
['copper','Copper Desk','#a04b2c','#503629','#fff5ee','human','standard','soft','left'],
['blueprint','Blueprint','#1753a0','#142f58','#eaf2ff','mono','compact','flat','left'],
['paper','Paper Journal','#70552e','#3d3528','#f8f6ef','serif','spacious','flat','left'],
['teal-top','Teal Horizontal','#087d71','#102e39','#f3f6f7','system','standard','soft','top'],
['navy-top','Navy Horizontal','#2456a6','#142b50','#edf2f8','human','compact','raised','top'],
['violet-top','Violet Horizontal','#6342a5','#39245c','#f4effb','system','spacious','raised','top'],
['cobalt','Cobalt Workspace','#214fc2','#1e3a75','#eff4ff','human','standard','soft','right'],
['sage','Sage Workspace','#496b42','#344b37','#f0f5ec','serif','spacious','flat','right'],
['berry','Berry Workspace','#9e315e','#502440','#fdf1f6','human','standard','raised','right'],
['midnight','Midnight','#83b4ff','#151e30','#121926','system','standard','soft','left','dark'],
['charcoal','Charcoal','#a4b7c9','#181b20','#20242b','mono','compact','flat','left','dark'],
['aurora','Aurora','#72ddc1','#132f34','#102529','human','spacious','raised','top','dark'],
['contrast','High Contrast','#144c9c','#101010','#ffffff','system','standard','flat','left']
];
const appearanceFonts={system:'system-ui, sans-serif',human:'Verdana, Arial, sans-serif',serif:'Georgia, serif',mono:'ui-monospace, Consolas, monospace'};
let activeAppearance='original',setupSectionOpen=false;
function appearanceKey(){return 'autobooks:appearance:'+String(me?.email||'guest')}
function restoreAppearance(){try{activeAppearance=localStorage.getItem(appearanceKey())||'original'}catch{}applyAppearance(activeAppearance)}
function applyAppearance(id){const p=appearancePresets.find(x=>x[0]===id)||appearancePresets[0];activeAppearance=p[0];const root=document.documentElement;root.dataset.appearance=p[0];root.dataset.layout=p[8];root.dataset.density=p[6];root.dataset.dark=p[9]||'light';root.dataset.shadow=p[7];root.style.setProperty('--theme-accent',p[2]);root.style.setProperty('--theme-nav',p[3]);root.style.setProperty('--theme-bg',p[4]);root.style.setProperty('--theme-font',appearanceFonts[p[5]]);}
function chooseAppearance(id){applyAppearance(id);try{localStorage.setItem(appearanceKey(),activeAppearance)}catch{}render()}
function appearanceView(){return card('Appearance & layout','<p class="muted">Choose from 24 workspace styles. Changes apply immediately across the application and are remembered for your sign-in in this browser. Accounting data and permissions are unchanged.</p><div class="theme-gallery">'+appearancePresets.map(p=>'<button class="theme-choice" aria-pressed="'+(activeAppearance===p[0])+'" onclick="chooseAppearance(&quot;'+p[0]+'&quot;)"><span class="theme-preview '+p[8]+'" style="--sample-accent:'+p[2]+';--sample-nav:'+p[3]+';--sample-bg:'+p[4]+';--sample-card:'+(p[9]==='dark'?'#29353e':'white')+';--sample-gap:'+(p[6]==='compact'?'3px':p[6]==='spacious'?'8px':'5px')+';--sample-shadow:'+(p[7]==='raised'?'0 2px 5px #0003':'none')+'"><span class="sample-nav"><i></i><i></i><i></i></span><span class="sample-main"><i></i><span><i></i><i></i></span><b></b></span></span><strong>'+esc(p[1])+(activeAppearance===p[0]?' ✓':'')+'</strong><small>'+esc(p[6]+' · '+p[5]+' · '+p[8]+' navigation')+'</small></button>').join('')+'</div><button class="secondary" onclick="chooseAppearance(&quot;original&quot;)">Restore original appearance</button>')}
function taxpayerSection(){if(!can('setup'))return '';return card('Taxpayer Setup','<p class="muted">Manage your business profile, tax entity, ownership, financial accounts, past bookkeeping records, and initial accounting rules.</p><button class="secondary" onclick="toggleTaxpayerSection()">'+(setupSectionOpen?'Hide taxpayer setup':'Open taxpayer setup')+'</button>'+(setupSectionOpen?'<div id="taxpayerWizard" style="margin-top:16px">'+setupView()+'</div>':''))}
function toggleTaxpayerSection(){if(setupSectionOpen){setupSectionOpen=false;render()}else setupOpen()}
