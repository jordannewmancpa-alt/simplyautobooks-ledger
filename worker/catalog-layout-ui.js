const catalogLayouts={options:'grid',actions:'grid',reports:'grid'};
function catalogLayoutKey(){return 'autobooks:catalog-layout:'+String(me?.email||'guest')}
function restoreCatalogLayouts(){try{const saved=JSON.parse(localStorage.getItem(catalogLayoutKey())||'{}');for(const k of Object.keys(catalogLayouts))catalogLayouts[k]=saved[k]==='list'?'list':'grid'}catch{}}
function setCatalogLayout(section,mode){if(!Object.hasOwn(catalogLayouts,section)||!['grid','list'].includes(mode))return;catalogLayouts[section]=mode;try{localStorage.setItem(catalogLayoutKey(),JSON.stringify(catalogLayouts))}catch{}render()}
function catalogLayoutControls(section){return '<div class="catalog-controls" role="group" aria-label="'+esc(section)+' display layout"><span class="muted">View:</span>'+[['grid','▦ Grid'],['list','☰ List']].map(([mode,title])=>'<button type="button" class="'+(catalogLayouts[section]===mode?'':'secondary')+'" aria-pressed="'+(catalogLayouts[section]===mode)+'" onclick="setCatalogLayout(&quot;'+section+'&quot;,&quot;'+mode+'&quot;)">'+title+'</button>').join('')+'</div>'}
function catalogClass(section){return 'report-grid'+(catalogLayouts[section]==='list'?' catalog-list':'')}
