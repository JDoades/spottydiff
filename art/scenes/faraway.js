// Faraway places: jungle, savanna, desert, museum, and two tables seen from above.
export default {
  jungle: {
    name: 'Jungle', of: 'jungle',
    ink: { s: 'sky+ mint+ yellow+ dusk+', g: 'lime green mint-', f: 'teal leaf mint- lime-' },
    layers: [
      `<rect width="400" height="300" fill="s"/><g part="sun"><circle cx="78" cy="66" r="24" fill="yellow"/></g><g fill="f+"><path d="M0 170V84q14-20 32-8 8-22 30-14 20-18 38 2 22-8 32 12 24-14 40 6 14-18 36-8 16-20 40-4 22-14 36 6 20-16 40-2 20-20 42-4 20-10 34 14v96z"/></g>
       <g part="temple"><path d="M92 172V148h10v-13h11v-13h11v-13h32v13h11v13h11v13h10v24z" fill="silver"/><path d="M146 109h10v13h11v13h11v13h10v24h-28z" fill="silver-"/><path d="M130 172v-50h16v50z" fill="grey"/><path d="M134 118v-5h8v5z" fill="slate"/></g><g part="falls"><path d="M286 172V96q18-8 36 0v76z" fill="sky"/><path d="M294 98v72M304 97v73M314 98v72" stroke="white" stroke-width="3" stroke-linecap="round"/></g><path d="M262 176q-2-60 10-78 8-8 16-2 4 40 0 80zM346 176q2-60-10-78-8-8-16-2-4 40 0 80z" fill="slate+"/><path d="M280 96q6-2 8 0 4 40 0 80h-8q4-40 0-80zM338 100q8 20 8 76h-8q2-40 0-76z" fill="grey"/>
       <path d="M0 176V128q12-12 26-2 6-16 24-8 16 0 16 18 12 4 14 30zM400 176V122q-12-12-26 0-8-10-20 0-10 6-8 20-12 8-12 34z" fill="f"/><path d="M0 158q60-10 130 2t150 2 120-6v144H0z" fill="g-"/><path d="M0 176q90-14 200-2t200-4v130H0z" fill="g"/>
       <g part="stream"><path d="M280 168q24-6 48 0-2 22-34 34t-54 40-26 58h-70q8-46 54-76t76-40q10-8 6-16z" fill="sky"/><path d="M296 176q-6 18-42 34t-58 60M314 176q-10 18-40 32" fill="none" stroke="white" stroke-width="3" stroke-linecap="round"/></g><g each="tufts" fill="g--"><path d="M40 214q-4-12-10-14 8 0 12 8 2-10 8-14 0 10-2 20zM352 236q-4-12-10-14 8 0 12 8 2-10 8-14 0 10-2 20zM94 268q-4-12-10-14 8 0 12 8 2-10 8-14 0 10-2 20z"/><path d="M344 284q-4-12-10-14 8 0 12 8 2-10 8-14 0 10-2 20zM30 286q-4-12-10-14 8 0 12 8 2-10 8-14 0 10-2 20z"/></g>`,
      { on: 'sky', of: 'jungle garden', area: [30, 80, 370, 124], many: 5, scale: 0.78, tall: 50 },
      { on: 'ceiling', of: 'jungle', line: [10, 390, 15], many: 6, scale: 0.86, gap: 16 },
      `<path d="M0 0h400v12q-10 14-26 5-12 12-28 2-14 12-30 1-16 10-30 0-14 12-30 1-16 11-30 0-14 11-30 0-14 12-30 0-16 10-30-1-14 12-30 1-16 9-30-2-16 10-30 0-14 8-26-4-10 8-20-2z" fill="f-"/><path d="M0 0h400v5q-12 8-28 1-14 8-28 0-16 8-30 0-16 8-32 0-14 8-28 0-16 8-32 0-14 8-28 0-16 8-32 0-14 8-28 0-16 8-32 0-14 8-28 0-16 6-34-1z" fill="f"/><g each="blossoms"><g><g fill="pink"><circle cx="34" cy="10" r="4.500"/><circle cx="42" cy="10" r="4.500"/><circle cx="38" cy="16" r="4.500"/></g><circle cx="38" cy="12" r="2.500" fill="yellow"/></g><g><g fill="orange"><circle cx="196" cy="9" r="4.500"/><circle cx="204" cy="9" r="4.500"/><circle cx="200" cy="15" r="4.500"/></g><circle cx="200" cy="11" r="2.500" fill="cream"/></g><g><g fill="purple"><circle cx="356" cy="10" r="4.500"/><circle cx="364" cy="10" r="4.500"/><circle cx="360" cy="16" r="4.500"/></g><circle cx="360" cy="12" r="2.500" fill="yellow"/></g></g>`,
      { on: 'ground', area: [20, 184, 380, 204], many: 6, scale: 0.72, lap: 0.22 },
      { on: 'ground lawn', area: [16, 226, 384, 296], many: 13, far: 0.76, lap: 0.16 },
    ],
  },
  savannaWaterhole: {
    name: 'Waterhole', of: 'savanna',
    ink: { s: 'dusk sky+ yellow+ pink+', g: 'amber+ sand- tan lime+', w: 'blue+ teal+ sky' },
    layers: [
      `<rect width="400" height="300" fill="s"/><g part="sun"><circle cx="292" cy="92" r="34" fill="orange"/><circle cx="292" cy="92" r="26" fill="amber"/></g><g part="mountain"><path d="M30 142l58-72q10-8 22 0l64 72z" fill="lilac-"/><path d="M80 80l8-10q10-8 22 0l9 10-9 6-8-5-8 6-7-6z" fill="white"/></g><path d="M0 140q60-18 130-8t140-4 130 4v40H0z" fill="g--"/>
       <g each="faraway" fill="brown"><path d="M206 134v-14l-8-8h4l6 5 6-6h4l-9 10v13zM190 112q2-8 18-8t20 8q-4 4-19 3t-19-3z"/><path d="M352 136v-18l-10-9h4l8 6 7-7h4l-10 11v17zM334 108q2-10 20-10t24 10q-6 5-22 4t-22-4z"/><path d="M20 138v-14l-8-8h4l6 5 6-6h4l-9 10v13zM4 116q2-8 18-8t20 8q-4 4-19 3t-19-3z"/></g><path d="M0 146q100-12 210-3t190-4v161H0z" fill="g"/><path d="M0 300V256q90-14 200-2t200-4v50z" fill="g-"/>`,
      { on: 'sky', of: 'savanna sky', area: [30, 30, 370, 80], many: 5, scale: 0.78 },
      { on: 'ground', area: [20, 160, 380, 176], many: 6, scale: 0.72, lap: 0.2 },
      `<path d="M96 216q0-34 104-34t108 32-104 36-108-34z" fill="g--"/><path d="M104 214q0-26 98-26t98 25-96 28-100-27z" fill="w"/><path d="M104 214q0-26 98-26t98 25q-10-17-98-17t-98 18z" fill="w-"/><g each="ripples" fill="none" stroke="white" stroke-width="2.600" stroke-linecap="round"><path d="M130 220q8-5 16 0t16 0"/><path d="M236 228q8-5 16 0t16 0"/></g>
       <g part="bather"><path d="M176 216q-2-10 8-12 4-12 18-11 18-2 24 12 6 4 6 11-26 8-56 0z" fill="purple"/><path d="M214 193q10 2 12 12 6 4 6 11-6 2-12 3 4-14-6-26z" fill="purple-"/><circle cx="198" cy="194" r="4" fill="purple-"/><circle cx="212" cy="193" r="4" fill="purple-"/><circle cx="194" cy="203" r="2" fill="ink"/><circle cx="208" cy="203" r="2" fill="ink"/><circle cx="184" cy="208" r="1.600" fill="ink"/><circle cx="191" cy="209" r="1.600" fill="ink"/><path d="M172 217q28 8 64 0" fill="none" stroke="white" stroke-width="2.600" stroke-linecap="round"/></g>
       <g part="lilies"><path d="M262 206a11 5 0 1 0 12-4l-2 4z" fill="green"/><path d="M280 216a9 4 0 1 0 10-3l-2 3z" fill="green"/><path d="M266 204l2-7 4 4 4-4 1 7z" fill="pink"/></g><g each="reeds" stroke="leaf" stroke-width="3" stroke-linecap="round" fill="none"><g><path d="M106 224q-4-14-8-22M112 228q0-16 2-28M118 230q4-10 10-16"/><path d="M114 200v-10" stroke="brown" stroke-width="5"/></g><g><path d="M288 232q-4-14-6-20M295 230q0-16 3-28M300 226q4-10 10-14"/><path d="M298 200v-10" stroke="brown" stroke-width="5"/></g></g>`,
      { on: 'ground lawn', area: [14, 214, 104, 244], many: 3, scale: 0.8, lap: 0.15 },
      { on: 'ground lawn', area: [300, 214, 386, 244], many: 3, scale: 0.8, lap: 0.15 },
      { on: 'ground lawn', area: [16, 276, 384, 297], many: 9, far: 0.9, lap: 0.2 },
    ],
  },
  desertCanyon: {
    name: 'Desert canyon', of: 'desert',
    ink: { s: 'sky sky+ dusk mint+', r: 'coral orange caramel rose', g: 'sand tan amber+ honey' },
    layers: [
      `<rect width="400" height="300" fill="s"/><g part="sun"><circle cx="206" cy="54" r="22" fill="yellow"/></g><path d="M0 160V96h30l8-10h40l6 14h36l10 16h36l12 20h50l14-16h40l8-14h44l10-8h56v86z" fill="r+"/>
       <g part="arch"><path d="M150 164q-2-40 6-64 6-12 40-14 40 0 50 14 8 30 4 64h-24q4-34-6-44-16-10-34 0-10 12-8 44z" fill="r"/><path d="M228 90q12 4 18 10 8 30 4 64h-14q4-50-8-74z" fill="r-"/></g><path d="M0 170V70l12-8h50l14 12v26l12 10v28l16 12v20z" fill="r"/><path d="M50 62h12l14 12v26l12 10v28l16 12v20H64q4-60-14-108z" fill="r-"/><path d="M400 170V56h-46l-14 10v30l-14 8v28l-18 14v24z" fill="r"/><path d="M400 170V56h-12q-10 50-4 114z" fill="r-"/>
       <g each="bands" fill="cream"><path d="M0 82q34 6 76-1v7q-40 6-76 1z"/><path d="M0 116q44 8 88 0v7q-44 7-88 0z"/><path d="M340 78q30 7 60 0v7q-30 7-60 0z"/><path d="M326 112q36 8 74 0v7q-36 7-74 0z"/></g><g part="cave"><path d="M20 164v-14q0-12 11-12t11 12v14z" fill="umber"/></g>
       <path d="M0 160q70-16 150-2t250-4v146H0z" fill="g-"/><path d="M0 178q90-18 190-2t210-6v130H0z" fill="g"/><g each="dunes" fill="none" stroke="g-" stroke-width="4" stroke-linecap="round"><path d="M30 214q40-12 84 0"/><path d="M250 208q40-10 90 2"/><path d="M140 252q50-14 110 0"/><path d="M290 280q40-10 84 0"/><path d="M16 282q36-10 76 0"/></g><g part="track"><path d="M172 160q24 24-10 52t-14 88h60q-10-40 14-74t-20-66z" fill="g+"/></g>`,
      { on: 'sky', of: 'desert sky', area: [30, 26, 370, 72], many: 4, scale: 0.75 },
      { on: 'ground', area: [20, 182, 380, 204], many: 6, scale: 0.74, lap: 0.2 },
      { on: 'ground lawn', area: [16, 226, 384, 296], many: 13, far: 0.78, lap: 0.15 },
    ],
  },
  museumHall: {
    name: 'Museum', of: 'museum',
    ink: { w: 'mint sand lilac sky+ rose+', c: 'red navy leaf purple', f: 'silver tan slate+' },
    layers: [
      `<rect width="400" height="300" fill="w"/><path d="M0 0h400v10H0z" fill="white-"/><path d="M0 10h400v5H0z" fill="w-"/><path d="M0 130h400v42H0z" fill="w-"/><path d="M0 126h400v6H0z" fill="white"/><g fill="w"><rect x="10" y="138" width="58" height="26" rx="2"/><rect x="78" y="138" width="58" height="26" rx="2"/><rect x="264" y="138" width="58" height="26" rx="2"/><rect x="332" y="138" width="58" height="26" rx="2"/></g>
       <path d="M158 172V80a42 42 0 0 1 84 0v92z" fill="white"/><path d="M166 172V82a34 34 0 0 1 68 0v90z" fill="w--"/><g transform="translate(0 -20)"><g any="nextroom"><g><path d="M170 192v-34h60v34z" fill="wood"/><path d="M182 158V96q0-16 18-16t18 16v62z" fill="sky+"/><circle cx="200" cy="136" r="22" fill="caramel"/><path d="M208 115.500a22 22 0 0 1-8 42.500q18-18 8-42.500z" fill="caramel-"/><path d="M200 137q0-5 5-5t6 7-9 9-13-10 11-16 16 10" fill="none" stroke="umber" stroke-width="3" stroke-linecap="round"/></g><g><path d="M180 192v-16h40v16z" fill="slate"/><path d="M174 176l26-84 26 84z" fill="gold"/><path d="M200 92l26 84h-20z" fill="gold-"/></g><g><path d="M178 88h44v52h-44z" fill="gold"/><path d="M183 93h34v42h-34z" fill="blue"/><circle cx="208" cy="104" r="5" fill="yellow"/><path d="M183 135v-14q16-12 34 0v14z" fill="green"/><path d="M172 192v-10h56v10z" fill="brown"/></g></g></g>
       <g each="pillars"><g><path d="M144 26h14v140h-14z" fill="white"/><path d="M153 26h5v140h-5z" fill="silver"/><path d="M140 18h22v9h-22zM140 164h22v9h-22z" fill="white-"/></g><g><path d="M242 26h14v140h-14z" fill="white"/><path d="M251 26h5v140h-5z" fill="silver"/><path d="M238 18h22v9h-22zM238 164h22v9h-22z" fill="white-"/></g></g><g part="crest"><path d="M172 34q0-8 12-8h32q12 0 12 8l-6 6h-44z" fill="c"/></g><circle cx="200" cy="29" r="12" fill="gold"/><circle cx="200" cy="29" r="9.500" fill="cream"/><g turn="clockhand" at="200 29" by="0 120 240"><path d="M200 30.500V22" stroke="ink" stroke-width="2.600" stroke-linecap="round"/></g>
       <rect y="172" width="400" height="128" fill="f"/><path d="M0 172h400v4H0z" fill="f--"/><g fill="f-"><path d="M0 176h38l-16 28H0zM84 176h46l-22 28H60zM177 176h46l4 28h-54zM270 176h46l24 28h-48zM362 176h38v28h-14zM22 204h38l-28 38H0v-12zM108 204h65l-6 38H78zM227 204h65l30 38h-89zM340 204h46l14 18v20h-32zM32 242h46l-34 58H0v-14zM167 242h66l10 58h-86zM322 242h46l32 44v14h-44z"/></g>
       <g part="carpet"><path d="M176 172h48l48 128H128z" fill="c"/><path d="M182 172h5l-42 128h-9zM213 172h5l46 128h-9z" fill="gold"/></g>`,
      { on: 'ceiling', of: 'museum castle cafe', spots: [[72, 0], [328, 0]], scale: 0.7, tall: 54 },
      { on: 'wall', spots: [[34, 90], [104, 90], [296, 90], [366, 90]], wide: 64, tall: 60 },
      { on: 'floor', area: [16, 192, 384, 295], many: 18, far: 0.72, lap: 0.14 },
    ],
  },
  craftTable: {
    name: 'Craft table', of: 'craft', dogs: '',
    ink: { t: 'tan wood white- sky+ honey', m: 'teal purple+ leaf navy+ rose', p: 'cream pink+ yellow+ mint' },
    layers: [
      `<rect width="400" height="300" fill="t"/><path d="M0 72h400M0 148h400M0 226h400M120 0v72M290 72v76M70 148v78M330 226v74M210 226v74" stroke="t-" stroke-width="3" fill="none"/><g part="mat"><rect x="62" y="38" width="280" height="220" rx="8" fill="m-"/><rect x="66" y="42" width="272" height="212" rx="6" fill="m"/><path d="M100 42v212M134 42v212M168 42v212M202 42v212M236 42v212M270 42v212M304 42v212M66 77h272M66 112h272M66 148h272M66 184h272M66 219h272" stroke="m+" stroke-width="1.500"/></g>
       <g each="sheets"><g transform="rotate(-12 44 70)"><rect x="-14" y="14" width="92" height="118" rx="2" fill="p"/><path d="M-14 128h92v4h-92z" fill="p-"/></g><g transform="rotate(9 350 226)"><rect x="296" y="172" width="98" height="116" rx="2" fill="p"/><path d="M296 284h98v4h-98z" fill="p-"/></g><g transform="rotate(5 340 40)"><path d="M292-20h92v92h-92z" fill="white"/><path d="M292 0h92M292 14h92M292 28h92M292 42h92M292 56h92" stroke="sky" stroke-width="2"/></g></g>
       <g each="splats"><path d="M24 232q-4-14 10-15 6-12 16-3 14-2 12 10 8 10-4 15-4 12-14 5-14 6-20-12z" fill="orange"/><path d="M196 18q-2-12 10-12 8-8 14 1 12 0 9 10 4 10-8 11-6 8-13 1-12 1-12-11z" fill="blue"/><path d="M366 150q-4-12 8-13 8-8 14 2 10 4 4 12 0 12-10 9-12 4-16-10z" fill="rose"/><path d="M182 280q-4-12 10-12 8-8 16 1 12 0 8 10 2 10-10 9-20 6-24-8z" fill="green"/></g>
       <g part="paw"><path d="M400 108q-30 6-40 2v-26q16-6 40 0z" fill="orange"/><path d="M400 108q-30 6-40 2v-6q14 2 40-4z" fill="orange-"/><path d="M376 83l3 11M389 83l2 12" stroke="orange--" stroke-width="5" stroke-linecap="round"/><path d="M366 82q-8-2-14 1-12 4-12 14t12 14q6 2 14 0-6-14 0-29z" fill="white"/><path d="M341 91.500h8M340 101h9" stroke="silver-" stroke-width="2.400" stroke-linecap="round"/></g>`,
      { on: 'flat', area: [8, 8, 392, 292], many: 25, lap: 0.04, scale: 0.98 },
    ],
  },
  treasureMap: {
    name: 'Treasure map', of: 'travel pirate', dogs: '',
    ink: { t: 'brown cocoa navy pine plum', a: 'sand cream tan', b: 'sky mint teal+ blue+', l: 'lime+ sand- mint- amber+' },
    layers: [
      `<rect width="400" height="300" fill="t"/><path d="M0 50h400M0 100h400M0 150h400M0 200h400M0 250h400M90 0v50M300 50v50M40 200v50M340 250v50" stroke="t-" stroke-width="3" fill="none"/><path d="M22 24l40-6 50 7 60-8 58 6 62-7 46 7 42-5 6 60-7 52 7 54-8 50 4 42-54 5-52-7-60 8-56-7-62 7-48-7-34 5-3-60 8-48-8-54 7-50z" fill="a--"/><path d="M22 20l40-6 50 7 60-8 58 6 62-7 46 7 42-5 6 60-7 52 7 54-8 50 4 40-54 5-52-7-60 8-56-7-62 7-48-7-34 5-3-58 8-48-8-54 7-50z" fill="a"/><path d="M36 34h328v226H36z" fill="b"/>
       <path d="M66 86q8-34 52-34 20-10 38 4 34 6 30 34-4 34-42 30-20 14-46 2-34-4-32-36zM232 180q-2-34 34-36 14-16 42-8 40 0 40 36 6 40-34 44-20 14-44 4-38-4-38-40z" fill="l--"/><path d="M66 82q8-34 52-34 20-10 38 4 34 6 30 34-4 34-42 30-20 14-46 2-34-4-32-36zM232 176q-2-34 34-36 14-16 42-8 40 0 40 36 6 40-34 44-20 14-44 4-38-4-38-40z" fill="l"/><g part="islet"><path d="M96 202q2-18 26-18 24 0 26 16 2 18-26 19-26 0-26-17z" fill="l"/><path d="M120 206v-20" stroke="brown" stroke-width="3.500"/><path d="M120 187q-12-6-14 5 8-3 14-5zM120 187q12-6 14 5-8-3-14-5zM120 187q-6-12-12-8 6 3 12 8zM120 187q6-12 12-8-6 3-12 8z" fill="leaf"/></g>
       <g each="trail" fill="none" stroke="red" stroke-width="5" stroke-linecap="round" stroke-dasharray="7 9"><path d="M112 98q30 20 52 12"/><path d="M184 118q26 12 34 40"/><path d="M226 172q30 24 58 12"/></g><g part="cross"><path d="M294 172l22 22M316 172l-22 22" stroke="red" stroke-width="8" stroke-linecap="round"/></g><g each="peaks" fill="brown"><path d="M92 82l14-24 14 24z"/><path d="M130 78l12-20 12 20z"/><path d="M262 172l13-22 13 22z"/></g>
       <g part="serpent"><g fill="none" stroke="purple" stroke-width="9" stroke-linecap="round"><path d="M250 92V74q0-12 10-12M268 92q0-16 11-16t11 16M308 92q0-12 9-12t9 12"/></g><circle cx="264" cy="62" r="7.500" fill="purple"/><circle cx="265" cy="60" r="1.800" fill="ink"/><path d="M240 93q10-5 20 0t20 0 20 0 20 0 20 0" fill="none" stroke="white" stroke-width="3"/></g><g part="rose"><circle cx="66" cy="230" r="18" fill="a"/><path d="M66 208l5 17 17 5-17 5-5 17-5-17-17-5 17-5z" fill="red"/><path d="M66 208l5 17 17 5H66z" fill="red--"/></g>
       <g each="waves" fill="none" stroke="white" stroke-width="3" stroke-linecap="round"><path d="M206 56q8-6 16 0t16 0"/><path d="M168 236q8-6 16 0t16 0"/><path d="M50 156q8-6 16 0t16 0"/><path d="M170 168q8-6 16 0t16 0"/></g>`,
      { on: 'flat', area: [8, 8, 392, 292], many: 17, lap: 0.03 },
    ],
  },
};
