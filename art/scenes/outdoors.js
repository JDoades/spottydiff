// Gardens, parks, farms, woods and campsites.
export default {
  vegetablePatch: {
    name: 'Vegetable patch', of: 'garden',
    ink: { s: 'sky sky+ dusk mint+', g: 'lime green mint-', l: 'leaf pine teal-', r: 'coral navy teal plum', e: 'cocoa brown umber' },
    layers: [
      `<rect width="400" height="300" fill="s"/><g part="sun"><circle cx="66" cy="40" r="19" fill="yellow"/></g><path d="M0 112q70-36 150-18t130-10 120 10v60H0z" fill="g+"/>
       <g part="smoke" fill="white"><circle cx="359" cy="24" r="6"/><circle cx="367" cy="13" r="8"/></g><path d="M349 32h13v24h-13z" fill="coral-"/><path d="M292 72h84v60h-84z" fill="cream"/><path d="M356 72h20v60h-20z" fill="cream-"/><path d="M282 76l20-36h64l20 36z" fill="r"/><path d="M356 40h10l20 36h-20z" fill="r-"/><g any="windows"><g fill="yellow"><path d="M304 84h18v16h-18zM334 84h18v16h-18z"/></g><g fill="navy"><path d="M304 84h18v16h-18zM334 84h18v16h-18z"/></g></g><path d="M312 84h2v16h-2zM342 84h2v16h-2zM304 91h18v2h-18zM334 91h18v2h-18z" fill="white"/>
       <path d="M0 154v-38q8-12 20-8 10-12 24-3 12-10 24 1 12-10 25 0 12-9 24 0 10-8 21 3v45zM194 154v-45q12-11 24-3 12-10 25 0 12-10 24 0 13-10 25 0 12-9 24 0 13-9 25 1 11-9 23 0 14-8 24 2 6 0 12 4v41z" fill="l"/><path d="M0 142q36-7 70-2t68 0v16H0zM194 142q50-6 100 0t106-3v17H194z" fill="l-"/>
       <g each="blossom" fill="pink"><circle cx="30" cy="118" r="4.500"/><circle cx="78" cy="122" r="4.500"/><circle cx="118" cy="117" r="4.500"/><circle cx="226" cy="121" r="4.500"/><circle cx="272" cy="116" r="4.500"/><circle cx="330" cy="122" r="4.500"/><circle cx="378" cy="118" r="4.500"/></g>
       <path d="M138 154v-44h7v44zM187 154v-44h7v44z" fill="white-"/><g any="gate"><path d="M145 116h42v6h-42zM145 140h42v6h-42zM148 110h6v42h-6zM158 110h6v42h-6zM168 110h6v42h-6zM178 110h6v42h-6z" fill="white"/><path d="M145 154v-34q21-22 42 0v34z" fill="r"/></g>
       <path d="M0 150h400v150H0z" fill="g"/><path d="M150 152h32l22 34h-70z" fill="sand"/>`,
      { on: 'sky', of: 'sky', area: [30, 28, 280, 66], many: 4, scale: 0.8 },
      { on: 'ground', line: [6, 394, 178], many: 6, scale: 0.82 },
      `<path d="M18 188h364l14 30H4z" fill="wood"/><path d="M25 191h350l9 20H16z" fill="e"/><path d="M4 218l1.500-4h389l1.500 4v6H4z" fill="wood-"/><g fill="none" stroke="e-" stroke-width="2.500"><path d="M23 197h354M20 204h360"/></g>
       <g each="sprouts" fill="lime"><path d="M40 200q-7 0-8-8 7 0 8 5 1-5 8-5-1 8-8 8z"/><path d="M104 200q-7 0-8-8 7 0 8 5 1-5 8-5-1 8-8 8z"/><path d="M168 200q-7 0-8-8 7 0 8 5 1-5 8-5-1 8-8 8z"/><path d="M232 200q-7 0-8-8 7 0 8 5 1-5 8-5-1 8-8 8z"/><path d="M296 200q-7 0-8-8 7 0 8 5 1-5 8-5-1 8-8 8z"/><path d="M360 200q-7 0-8-8 7 0 8 5 1-5 8-5-1 8-8 8z"/></g>`,
      { on: 'lawn', line: [22, 378, 211], many: 9, gap: 4, scale: 0.9 },
      `<g each="stones" fill="silver"><ellipse cx="46" cy="233" rx="19" ry="5"/><ellipse cx="124" cy="234" rx="21" ry="5"/><ellipse cx="204" cy="233" rx="20" ry="5"/><ellipse cx="284" cy="234" rx="21" ry="5"/><ellipse cx="360" cy="233" rx="19" ry="5"/></g>`,
      { on: 'ground lawn', line: [8, 392, 243], many: 5, tall: 66, gap: 12, scale: 0.9 },
      `<path d="M8 246h384l12 26H-4z" fill="wood"/><path d="M14 249h372l8 17H6z" fill="e"/><path d="M-2 272l1-4h402l1 4v7H-2z" fill="wood-"/><path d="M12 257h376" fill="none" stroke="e-" stroke-width="2.500"/>`,
      { on: 'lawn', line: [12, 388, 266], many: 8, gap: 8 },
      { on: 'ground lawn', line: [4, 396, 298], many: 5, tall: 60, gap: 26, scale: 0.95 },
    ],
  },
  farmyard: {
    name: 'Farmyard', of: 'farm',
    ink: { s: 'sky sky+ dusk mint+', b: 'red teal navy wood coral', y: 'sand tan honey', g: 'lime green mint-' },
    layers: [
      `<rect width="400" height="300" fill="s"/><g part="sun"><circle cx="232" cy="34" r="19" fill="yellow"/></g><path d="M0 118q80-40 180-22t220-18v100H0z" fill="g"/><g each="fields"><path d="M196 98q30 3 58-1l10 26-74 4z" fill="yellow"/><path d="M262 96q36-5 66-10l20 30-76 6z" fill="leaf+"/><path d="M336 85q36-6 64-7v34l-44 4z" fill="amber+"/></g><path d="M0 138q100-14 200-8t200-10v64H0z" fill="g-"/>
       <path d="M313 146l13-88h6l13 88h-6l-10-72-10 72z" fill="slate"/><path d="M319 122l20-20M339 122l-20-20" stroke="slate" stroke-width="2"/><g turn="windpump" at="329 58" by="0 30"><path d="M329 58l-7-24h14zM329 58l24-7v14zM329 58l7 24h-14zM329 58l-24 7V51z" fill="white"/><path d="M329 58l-22-12 9-9zM329 58l12-22 9 9zM329 58l22 12-9 9zM329 58l-12 22-9-9z" fill="silver"/></g><circle cx="329" cy="58" r="5" fill="red"/>
       <path d="M140 74h36v96h-36z" fill="silver"/><path d="M164 74h12v96h-12z" fill="silver-"/><path d="M140 92h36v3h-36zM140 116h36v3h-36zM140 140h36v3h-36z" fill="grey"/><path d="M138 76q0-22 20-22t20 22z" fill="b-"/><g part="ladder"><path d="M147 78v90M157 78v90M147 86h10M147 98h10M147 110h10M147 122h10M147 134h10M147 146h10M147 158h10" stroke="slate" stroke-width="2.200" fill="none"/></g>
       <path d="M16 90l16-32 44-24 44 24 16 32v82H16z" fill="b"/><path d="M104 49l16 9 16 32v82h-28z" fill="b-"/><path d="M8 92l18-38 50-28 50 28 18 38-8 4-17-35-43-24-43 24-17 35z" fill="white-"/><g part="cock"><path d="M76 26V10" stroke="ink" stroke-width="2.500"/><path d="M62 4q8 8 14 5 4-1 4-8 5-2 6 2l4 2-4 2q-1 10-12 10-10-1-12-13z" fill="ink"/><path d="M62 18h28v3H62z" fill="ink"/></g>
       <g any="loft"><g><path d="M62 62h28v24H62z" fill="white"/><path d="M65 65h22v18H65z" fill="ink"/><path d="M65 83q4-9 11-7t11 7z" fill="amber"/></g><g><path d="M62 62h28v24H62z" fill="white"/><path d="M65 65h22v18H65z" fill="b"/><path d="M65 65l22 18M87 65L65 83" stroke="white" stroke-width="3"/></g></g>
       <path d="M42 104h68v68H42z" fill="white"/><g any="doors"><g><path d="M46 108h28v64H46zM78 108h28v64H78z" fill="b"/><path d="M46 108l28 64M74 108l-28 64M78 108l28 64M106 108l-28 64" stroke="white" stroke-width="4"/></g><g><path d="M46 108h60v64H46z" fill="ink"/><path d="M52 172v-22h22v22zM76 172v-18h24v18z" fill="amber"/><path d="M62 150v22M88 154v18" stroke="red" stroke-width="2.500"/></g></g>
       <path d="M0 168h400v132H0z" fill="y"/><path d="M0 166q50-6 100 2t150-2 150 0v8q-60 6-120 2t-140 4-140-2z" fill="g-"/><path d="M190 146h210v5H190zM190 158h210v5H190z" fill="wood"/><g each="posts" fill="wood-"><path d="M196 138h9v34h-9z"/><path d="M246 138h9v34h-9z"/><path d="M296 138h9v34h-9z"/><path d="M346 138h9v34h-9z"/><path d="M386 138h9v34h-9z"/></g>
       <g part="puddle"><path d="M222 234q-4-12 26-13 40-3 52 7 6 13-28 15-44 2-50-9z" fill="sky"/><path d="M236 230q12-5 30-4" stroke="white" stroke-width="2.500" fill="none" stroke-linecap="round"/></g><g each="straw" fill="amber"><path d="M30 214l22-6 2 4-22 6z"/><path d="M128 252l20 5-1 4-20-5z"/><path d="M340 262l22-5 1 4-22 5z"/><path d="M60 280l20 4-1 4-20-4z"/></g>`,
      { on: 'sky', of: 'sky', area: [176, 26, 380, 60], many: 3, scale: 0.75 },
      { on: 'ground', area: [30, 184, 370, 210], many: 6, scale: 0.8, lap: 0.25 },
      { on: 'ground lawn', area: [16, 222, 384, 296], many: 13, far: 0.8, lap: 0.2 },
    ],
  },
  woodland: {
    name: 'Woodland', of: 'wild',
    ink: { s: 'sky+ dusk+ mint+ yellow+', f: 'mint teal+ leaf+ lime', g: 'green lime leaf', t: 'brown cocoa slate wood', p: 'tan sand honey' },
    layers: [
      `<rect width="400" height="300" fill="s"/><g part="sunbeams" fill="white"><path d="M176 0h22l-60 130h-40zM236 0h20l-30 130h-36zM300 0h16l10 130h-34z"/></g><path d="M0 74q20-20 42-8 14-22 40-10 20-14 38 4 22-8 34 12 20-10 38 2 20-14 40-4 14-18 38-8 20-18 44-2 20-14 42 0 20-12 44 6v114H0z" fill="f"/><g each="far" fill="f--"><path d="M92 112h10v46H92z"/><path d="M134 122h8v36h-8z"/><path d="M178 122h10v36h-10z"/><path d="M224 122h8v36h-8z"/><path d="M264 122h10v36h-10z"/><path d="M304 122h8v36h-8z"/></g>
       <path d="M0 108q30-16 60-4t70-4 70 4 70-4 70 4 60-4v24q-12 10-26 0-14 10-30 0-14 12-32 0-16 10-32 0-16 12-32 0-16 10-32 0-14 12-32 0-16 10-32 0-14 12-32 0-16 10-32 0-14 10-30 0-16 8-28 0-10 8-20 0z" fill="f-"/>
       <path d="M0 150q60-12 130-4t140-2 130 4v152H0z" fill="g"/><path d="M182 148q34 20 12 44t-70 40-52 68h110q-6-34 40-62t28-54-34-36z" fill="p"/><path d="M182 148q34 20 12 44t-70 40-52 68h14q6-38 54-62t70-46-6-44z" fill="p-"/>`,
      { on: 'sky', of: 'sky', area: [90, 28, 310, 64], many: 3, scale: 0.72 },
      `<path d="M14 0h34q-3 90 12 172H4q14-80 10-172z" fill="t"/><path d="M38 0h10q-3 90 12 172H36q8-90 2-172z" fill="t-"/><path d="M352 0h32q-4 90 12 170h-56q16-80 12-170z" fill="t"/><path d="M374 0h10q-4 90 12 170h-24q8-90 2-170z" fill="t-"/>
       <ellipse cx="29" cy="92" rx="10" ry="14" fill="ink"/><g any="hollow"><g><circle cx="25" cy="91" r="4" fill="yellow"/><circle cx="34" cy="91" r="4" fill="yellow"/><circle cx="25" cy="91" r="1.700" fill="ink"/><circle cx="34" cy="91" r="1.700" fill="ink"/></g><path d="M20 98q9-6 18 0-1 7-9 8-8-1-9-8z" fill="wood"/></g><g part="bracket" fill="orange"><path d="M340 96h16v7q-14 2-16-7z"/><path d="M344 110h12v6q-10 2-12-6z"/></g><g part="ivy"><path d="M370 170q-12-30 2-50t-6-46" fill="none" stroke="leaf" stroke-width="3"/><g fill="green"><circle cx="365" cy="152" r="6"/><circle cx="373" cy="134" r="6"/><circle cx="367" cy="116" r="6"/><circle cx="376" cy="102" r="6"/><circle cx="366" cy="84" r="6"/></g></g>
       <path d="M0 0h118q2 16-14 18-4 16-22 12-10 14-26 4-12 14-28 4-12 8-28-2zM400 0H288q0 16 16 18 4 14 22 10 10 14 26 6 12 12 26 2 10 4 22-2z" fill="g-"/><path d="M0 0h86q0 10-12 12-8 10-20 4-12 12-26 4-12 8-28 2zM400 0h-80q0 10 14 12 8 10 20 4 12 10 24 2 12 6 22 0z" fill="g+"/>
       <g each="ferns" fill="leaf"><path d="M66 170q-2-16-16-20 14-2 18 10 0-14 10-22 4 12-4 22 8-10 20-6-12 4-18 16z"/><path d="M312 166q-2-16-16-20 14-2 18 10 0-14 10-22 4 12-4 22 8-10 20-6-12 4-18 16z"/><path d="M8 178q-2-16-12-20 10-2 14 10 0-14 10-22 4 12-4 22 8-10 20-6-12 4-18 16z"/></g>`,
      { on: 'ground', area: [26, 176, 374, 206], many: 7, scale: 0.8, lap: 0.25 },
      { on: 'ground lawn', area: [16, 220, 384, 296], many: 13, far: 0.78, lap: 0.2 },
    ],
  },
  campsite: {
    name: 'Campsite', of: 'camping wild',
    ink: { s: 'sky dusk night lilac', m: 'indigo+ slate+ teal purple+ grey', w: 'blue teal sky-', g: 'green lime leaf mint-', b: 'yellow red+ white orange' },
    layers: [
      `<rect width="400" height="300" fill="s"/><g any="heavens"><circle cx="318" cy="38" r="20" fill="yellow"/><path d="M322 18a20 20 0 1 0 14 34 24 24 0 0 1-14-34z" fill="cream"/></g><path d="M-10 132L66 40l44 54 50-70 62 86 40-46 60 62 40-40 48 46v20H-10z" fill="m"/><path d="M66 40l44 54-16 38H60q16-46 6-92zM160 24l62 86 4 22h-70q14-54 4-108zM262 64l60 62v6h-60q6-36 0-68z" fill="m-"/>
       <g each="snow" fill="white"><path d="M66 40l-22 27 9 1 8 8 8-9 8 7 8-7z"/><path d="M160 24l-22 31 10 1 8 9 10-10 8 8 8-8z"/><path d="M262 64l-17 20 8 1 8 7 8-8 9 1z"/></g>
       <path d="M0 126l8-20 8 20 9-26 9 26 7-18 8 18 9-24 9 24 8-16 7 16h270l7-18 8 18 9-28 10 28 7-20 7 20v10H0z" fill="pine"/><path d="M0 124h400v40H0z" fill="w"/><path d="M0 124h400v5H0z" fill="w+"/><g each="ripples" fill="w+"><rect x="88" y="136" width="34" height="3" rx="1.500"/><rect x="196" y="134" width="40" height="3" rx="1.500"/><rect x="300" y="138" width="36" height="3" rx="1.500"/></g>`,
      { on: 'sky', of: 'sky', area: [30, 26, 370, 62], many: 4, scale: 0.72 },
      { on: 'water', line: [70, 392, 152], many: 3, scale: 0.62, gap: 26, of: 'camping wild park' },
      `<path d="M0 158q90-10 200-4t200-2v148H0z" fill="g"/><path d="M0 158q90-10 200-4t200-2v6q-110 6-200 3T0 166z" fill="sand"/><g part="jetty"><path d="M22 138h44v5H22z" fill="wood"/><path d="M18 143h52l6 24H12z" fill="wood"/><path d="M16 150h56v2.500H16zM14 158h60v2.500H14z" fill="wood-"/><path d="M20 132h5v14h-5zM62 132h5v14h-5z" fill="brown"/></g>
       <path d="M232 300q-10-50-60-78t-90-58h26q40 26 110 50t96 86z" fill="tan"/><path d="M0 0h10v162H0zM390 0h10v158h-10z" fill="brown"/><path d="M6 0h4v162H6zM390 0h3v158h-3z" fill="brown-"/><path d="M10 70q95 40 190 26t190-26" fill="none" stroke="ink" stroke-width="1.800"/><g each="bulbs" fill="b"><circle cx="44" cy="87" r="5"/><circle cx="90" cy="98" r="5"/><circle cx="138" cy="103" r="5"/><circle cx="186" cy="102" r="5"/><circle cx="234" cy="95" r="5"/><circle cx="282" cy="88.500" r="5"/><circle cx="328" cy="82" r="5"/><circle cx="366" cy="77" r="5"/></g>`,
      { on: 'ground', area: [30, 178, 370, 208], many: 6, scale: 0.82, lap: 0.25 },
      { on: 'ground lawn', area: [16, 222, 384, 296], many: 13, far: 0.8, lap: 0.2 },
    ],
  },
  greenhouse: {
    name: 'Greenhouse', of: 'garden',
    ink: { w: 'white leaf teal wood slate', s: 'sky sky+ dusk mint+', h: 'green lime mint-', b: 'coral honey silver tan', f: 'pink yellow red purple orange' },
    layers: [
      `<rect width="400" height="300" fill="s"/><g any="outside"><path d="M0 150q60-30 130-14t120-8 150 14v110H0z" fill="h"/><g><path d="M0 150q60-30 130-14t120-8 150 14v110H0z" fill="h"/><path d="M172 164v-60h9v60z" fill="brown"/><circle cx="176" cy="90" r="21" fill="h-"/></g><path d="M0 176h400v60H0zM0 176l20-22 20 22 20-22 20 22 20-22 20 22 20-22 20 22 20-22 20 22 20-22 20 22 20-22 20 22 20-22 20 22 20-22 20 22 20-22 20 22z" fill="h"/></g>
       <path d="M0 0l170 40h60L400 0v8L232 48h-64L0 8z" fill="w"/><path d="M60 0l70 32 5-2L72 0zM340 0l-70 32-5-2 63-30zM150 0l28 40h5L158 0zM250 0l-28 40h-5l25-40z" fill="w-"/><g part="skylight"><path d="M96 0l42 29 34 8-12-37z" fill="w"/><path d="M108 2l33 23 24 6-10-29z" fill="snow"/></g>
       <path d="M0 44h170v5H0zM230 44h170v5H230z" fill="w"/><path d="M20 46h5v156h-5zM74 46h5v156h-5zM128 46h5v156h-5zM267 46h5v156h-5zM321 46h5v156h-5zM375 46h5v156h-5zM0 122h170v4H0zM230 122h170v4H230z" fill="w"/><path d="M34 86l26-32h9L34 97zM34 104l35-43v8l-35 43zM335 86l26-32h9l-35 43zM335 104l35-43v8l-35 43zM281 168l26-32h9l-35 43zM88 176l28-34h9l-37 45z" fill="snow"/>
       <rect y="198" width="400" height="46" fill="b"/><g fill="b-"><path d="M0 212h400v2H0zM0 227h400v2H0zM30 198h2v14h-2zM90 198h2v14h-2zM150 198h2v14h-2zM250 198h2v14h-2zM310 198h2v14h-2zM370 198h2v14h-2zM60 213h2v15h-2zM120 213h2v15h-2zM280 213h2v15h-2zM340 213h2v15h-2z"/></g>
       <path d="M164 42h72v200h-72z" fill="w"/><path d="M171 60h58v78h-58z" fill="s+"/><path d="M171 116q28-12 58-2v24h-58z" fill="h+"/><path d="M198 60h4v78h-4z" fill="w"/><path d="M171 146h58v88h-58z" fill="w-"/><g any="panel"><path d="M178 153h44v74h-44z" fill="w"/><path d="M178 153h18v74h-18zM204 153h18v74h-18z" fill="w"/></g><g part="wreath"><circle cx="200" cy="92" r="14" fill="none" stroke="leaf" stroke-width="7"/><g fill="f"><circle cx="200" cy="78" r="4.500"/><circle cx="188" cy="99" r="4.500"/><circle cx="212" cy="99" r="4.500"/></g></g><circle cx="226" cy="142" r="3.500" fill="gold"/>
       <g part="thermometer"><rect x="153" y="104" width="10" height="32" rx="5" fill="white"/><circle cx="158" cy="129" r="4" fill="red"/><path d="M156.500 114h3v14h-3z" fill="red"/></g>
       <path d="M0 240h400v60H0z" fill="silver"/><path d="M0 262h400M60 240l-26 22M150 240l-12 22M250 240l12 22M340 240l26 22M10 262l-10 9M100 262l-22 38M200 262v38M300 262l22 38M390 262l10 9" stroke="silver-" stroke-width="2" fill="none"/>
       <path d="M12 76h6v176h-6zM138 76h6v176h-6zM256 76h6v176h-6zM382 76h6v176h-6z" fill="tan-"/><g fill="tan"><rect x="4" y="94" width="148" height="7" rx="2"/><rect x="4" y="156" width="148" height="7" rx="2"/><rect x="4" y="218" width="148" height="7" rx="2"/><rect x="248" y="94" width="148" height="7" rx="2"/><rect x="248" y="156" width="148" height="7" rx="2"/><rect x="248" y="218" width="148" height="7" rx="2"/></g><path d="M4 99h148v2H4zM4 161h148v2H4zM4 223h148v2H4zM248 99h148v2H248zM248 161h148v2H248zM248 223h148v2H248z" fill="tan--"/>
       <g each="buckets" fill="f"><path d="M24 230h26l-3 20H27z"/><path d="M100 230h26l-3 20h-20z"/><path d="M274 230h26l-3 20h-20z"/><path d="M344 230h26l-3 20h-20z"/></g>`,
      { on: 'top', line: [8, 148, 94], tall: 56, scale: 0.92, gap: 3 },
      { on: 'top', line: [252, 392, 94], tall: 56, scale: 0.92, gap: 3 },
      { on: 'top', line: [8, 148, 156], tall: 56, scale: 0.92, gap: 3 },
      { on: 'top', line: [252, 392, 156], tall: 56, scale: 0.92, gap: 3 },
      { on: 'top', line: [8, 148, 218], tall: 56, scale: 0.92, gap: 3 },
      { on: 'top', line: [252, 392, 218], tall: 56, scale: 0.92, gap: 3 },
      { on: 'ground lawn', of: 'greenhouse', spots: [[200, 256]], scale: 0.9, wide: 80 },
      { on: 'ground lawn floor', of: 'greenhouse', line: [6, 394, 294], many: 7, gap: 10 },
    ],
  },
  duckPond: {
    name: 'Duck pond', of: 'park garden',
    ink: { s: 'sky sky+ dusk mint+', g: 'lime green mint-', w: 'blue+ teal+ sky mint', b: 'red wood white teal navy', l: 'leaf pine teal- amber' },
    layers: [
      `<rect width="400" height="300" fill="s"/><g part="sun"><circle cx="300" cy="36" r="19" fill="yellow"/></g><g fill="l+"><circle cx="20" cy="104" r="28"/><circle cx="62" cy="98" r="24"/><circle cx="104" cy="106" r="22"/><circle cx="296" cy="104" r="24"/><circle cx="338" cy="96" r="28"/><circle cx="384" cy="104" r="26"/><circle cx="146" cy="110" r="18"/><circle cx="256" cy="110" r="18"/><circle cx="200" cy="112" r="20"/></g><path d="M0 116q100-14 200-4t200-4v192H0z" fill="g"/>`,
      { on: 'sky', of: 'sky', area: [40, 26, 360, 62], many: 4, scale: 0.8 },
      { on: 'ground', line: [92, 396, 142], many: 5, scale: 0.72, gap: 14 },
      `<path d="M10 200q-4-52 92-56t190-4 104 52q4 48-70 60t-190 6T10 200z" fill="sand"/><path d="M20 200q-4-44 86-48t184-4 96 46q4 42-66 52t-184 6T20 200z" fill="w"/><path d="M20 200q-4-44 86-48t184-4 96 46q-10-34-96-38t-184 4-86 40z" fill="w-"/>
       <g each="ripples" fill="none" stroke="white" stroke-width="2.500" stroke-linecap="round"><path d="M66 184q10-4 20 0t20 0"/><path d="M180 172q10-4 20 0t20 0"/><path d="M300 180q10-4 20 0t20 0"/><path d="M112 228q10-4 20 0t20 0"/><path d="M250 232q10-4 20 0t20 0"/></g>
       <g part="bridge"><path d="M-4 170q44-44 96-22l-3 11q-46-18-88 22z" fill="b-"/><path d="M-4 146q48-46 98-20v5q-50-24-98 22z" fill="b"/><path d="M10 134h5v34h-5zM30 122h5v32h-5zM50 116h5v32h-5zM70 118h5v31h-5zM88 122h6v34h-6z" fill="b"/></g>
       <g each="cobbles" fill="silver"><ellipse cx="352" cy="244" rx="13" ry="7"/><ellipse cx="327" cy="252" rx="12" ry="7"/><ellipse cx="48" cy="242" rx="13" ry="7"/><ellipse cx="74" cy="251" rx="12" ry="7"/><ellipse cx="384" cy="222" rx="10" ry="8"/></g>`,
      { on: 'water', line: [100, 350, 178], many: 3, scale: 0.75, gap: 18 },
      { on: 'water', line: [40, 366, 208], many: 4, scale: 0.88, gap: 14 },
      { on: 'water', line: [80, 320, 240], many: 3, gap: 14 },
      { on: 'ground lawn', line: [4, 396, 268], many: 5, tall: 66, gap: 30, scale: 0.9 },
      { on: 'lawn ground', line: [4, 396, 297], many: 8, tall: 60, gap: 8 },
    ],
  },
};
