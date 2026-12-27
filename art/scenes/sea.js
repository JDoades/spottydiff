// The beach, under the sea, on the ice and aboard a pirate ship.
export default {
  beach: {
    name: 'Beach', of: 'beach',
    ink: { s: 'sky+ sky dusk mint+', w: 'blue+ teal+ sky-', p: 'sand cream peach honey+', r: 'red navy orange purple' },
    layers: [
      `<rect width="400" height="300" fill="s"/><g part="sun"><circle cx="312" cy="38" r="20" fill="yellow"/></g><rect y="96" width="400" height="90" fill="w"/><path d="M0 96h400v5H0z" fill="w++"/>
       <g part="island"><path d="M236 97q12-15 32-11 12-11 28-1 20 0 28 12z" fill="mint-"/></g><path d="M0 98V70q34-12 66 2t46 26z" fill="leaf"/><path d="M0 98V84q40-6 74 2t38 12z" fill="leaf-"/><g part="lighthouse"><path d="M31 74l4-44h14l4 44z" fill="white"/><path d="M33.800 44h16.400l1 10H32.800zM32 63h20l1 11H31z" fill="r"/><path d="M34 20h16v10H34z" fill="yellow"/><path d="M32 21l10-9 10 9z" fill="r"/><path d="M31 29h22v3H31z" fill="slate"/></g>
       <g each="waves" fill="none" stroke="w++" stroke-width="2.600" stroke-linecap="round"><path d="M140 112q9-7 18 0t18 0"/><path d="M330 116q9-7 18 0t18 0"/><path d="M30 122q9-7 18 0t18 0"/><path d="M236 144q9-7 18 0t18 0"/><path d="M100 146q9-7 18 0t18 0"/></g>`,
      { on: 'sky', of: 'sky', area: [96, 24, 376, 66], many: 4, scale: 0.72 },
      { on: 'water', of: 'beach sea', line: [70, 390, 140], many: 3, scale: 0.62, gap: 30 },
      `<path d="M0 160q60-14 130-4t140-2 130-4v150H0z" fill="white"/><path d="M0 167q60-14 130-4t140-2 130-4v143H0z" fill="p-"/><path d="M0 178q60-12 130-4t140-2 130-3v131H0z" fill="p"/>
       <g part="rocks"><path d="M344 176q2-18 18-18 8-10 20-6 14 2 18 12v16q-30 4-56-4z" fill="slate"/><path d="M380 151q15 2 20 13v16q-12 2-24 1 12-14 4-30z" fill="slate-"/></g><g part="puddle"><path d="M96 246q14-9 40-7 26 1 24 10-6 8-34 8-34-1-30-11z" fill="w+"/><path d="M112 246q10-4 22-3" fill="none" stroke="white" stroke-width="2.400" stroke-linecap="round"/></g>
       <g each="ripples" fill="none" stroke="p-" stroke-width="3" stroke-linecap="round"><path d="M20 214q14-6 28 0t28 0"/><path d="M236 208q14-6 28 0t28 0"/><path d="M300 262q14-6 28 0t28 0"/><path d="M184 286q14-6 28 0t28 0"/><path d="M34 276q14-6 28 0t28 0"/></g>`,
      { on: 'ground', area: [22, 188, 378, 206], many: 6, scale: 0.86, lap: 0.2 },
      { on: 'ground lawn', area: [14, 222, 386, 295], many: 15, far: 0.8, lap: 0.16 },
    ],
  },
  coralReef: {
    name: 'Coral reef', of: 'sea', dogs: 'sea',
    ink: { w: 'sky+ teal+ blue+ mint+', p: 'sand cream tan peach', r: 'purple rose slate leaf' },
    layers: [
      `<rect width="400" height="300" fill="w"/><g each="rays" fill="w++"><path d="M34 0h44L30 210h-60z"/><path d="M150 0h30l-18 210h-64z"/><path d="M262 0h46l40 210h-68z"/></g><path d="M0 0h400v14q-25 12-50 0t-50 0-50 0-50 0-50 0-50 0-50 0-50 0z" fill="w++"/>
       <path d="M0 250v-62q26-22 48-4t40 6 34-30 44 22 46 26 50-14 44-40 46 20 48-6v82z" fill="w-"/><g part="arch"><path d="M176 240q-6-84 40-92 52 2 50 92h-24q4-58-24-62-22 6-18 62z" fill="w--"/></g><g part="farcoral"><path d="M150 236v-58M150 212q-20-4-20-30M150 200q18-4 18-34" fill="none" stroke="w--" stroke-width="9" stroke-linecap="round"/></g>
       <g each="bubbles" fill="white"><circle cx="22" cy="150" r="6"/><circle cx="35" cy="129" r="5.500"/><circle cx="284" cy="172" r="6"/><circle cx="294" cy="150" r="5.500"/><circle cx="384" cy="118" r="6"/></g><path d="M0 196q60-6 112 1 18 5 14 20-6 14-2 30H0z" fill="w--"/><path d="M0 196q60-6 112 1 12 4 13 10-60-8-125-3z" fill="w-"/><path d="M400 190q-60-6-104 1-16 5-12 20 6 14 2 36h114z" fill="w--"/><path d="M400 190q-60-6-104 1-11 4-12 10 56-8 116-3z" fill="w-"/><path d="M0 232q70-14 150-5t130-3 120-1v77H0z" fill="p-"/><g part="mound"><path d="M150 236q10-26 40-24 28 0 36 22z" fill="r"/><path d="M196 212q24 2 30 22h-26q6-12-4-22z" fill="r-"/></g>`,
      { on: 'seabed', line: [8, 118, 199], many: 3, scale: 0.68, gap: 10 },
      { on: 'seabed', line: [294, 394, 193], many: 3, scale: 0.68, gap: 10 },
      { on: 'sea', area: [30, 34, 370, 172], many: 14, scale: 0.86, lap: 0.04 },
      { on: 'seabed', area: [20, 230, 380, 252], many: 9, scale: 0.84, lap: 0.2 },
      `<path d="M0 262q60-12 130-3t130 0 140-5v46H0z" fill="p"/><g each="ripples" fill="none" stroke="p-" stroke-width="3" stroke-linecap="round"><path d="M40 274q12-6 24 0t24 0"/><path d="M180 270q12-6 24 0t24 0"/><path d="M310 278q12-6 24 0t24 0"/></g>`,
      { on: 'seabed', area: [16, 274, 384, 297], many: 10, scale: 0.95, lap: 0.18 },
    ],
  },
  shipwreck: {
    name: 'Shipwreck', of: 'sea', dogs: 'sea',
    ink: { w: 'navy+ indigo+ teal- blue-', h: 'brown wood slate cocoa', c: 'cream coral silver lilac', p: 'sand tan peach mint' },
    layers: [
      `<rect width="400" height="300" fill="w"/><path d="M0 0h400v52q-50 20-100 2T200 58 100 54 0 60z" fill="w+"/><path d="M0 250v-70q30-20 60 2t60-10 70 20 80-24 70 12 60-16v86z" fill="w--"/>
       <g part="rigging"><path d="M92 136L188 34M108 136L190 58M124 136l66-54M108 119l27 0M128 98l26 0M148 77l18 0" fill="none" stroke="h--" stroke-width="2.200"/></g><path d="M185 26l5-10 3 6 4-8 4 14 1 114h-17z" fill="h-"/><path d="M196 18l1-4 4 14 1 114h-7z" fill="h--"/><path d="M276 80l6-8 3 6 5-4 1 68h-15z" fill="h-"/><g part="sail"><path d="M140 50h106q-6 24 0 42l-14-7-10 15-16-12-14 16-18-14-12 12-12-16-14 8q10-22 4-44z" fill="c"/><path d="M222 50h24q-6 24 0 42l-14-7-10 15q8-26 0-50z" fill="c-"/></g><path d="M132 45h122v6H132z" fill="h--"/><g part="crowsnest"><path d="M178 26h31l-4 15h-23z" fill="h"/><path d="M175 23h37v5h-37z" fill="h--"/></g>
       <path d="M52 112l40 26h226l8-40h54q-2 82-34 144H118Q70 190 52 112z" fill="h"/><path d="M84 186q160 16 288-6-6 30-26 62H118q-22-24-34-56z" fill="h-"/><path d="M66 142q30 14 80 14h230M76 170q30 14 80 14h212" fill="none" stroke="h--" stroke-width="2.400"/><path d="M84 134h238v7H88z" fill="h--"/><path d="M318 94h66v8h-66z" fill="h--"/>
       <g each="windows"><g><rect x="334" y="108" width="14" height="18" rx="2" fill="gold"/><rect x="336.500" y="110.500" width="9" height="13" fill="ink"/></g><g><rect x="356" y="108" width="14" height="18" rx="2" fill="gold"/><rect x="358.500" y="110.500" width="9" height="13" fill="ink"/></g></g><g each="portholes"><g><circle cx="112" cy="164" r="8" fill="gold"/><circle cx="112" cy="164" r="5" fill="ink"/></g><g><circle cx="262" cy="168" r="8" fill="gold"/><circle cx="262" cy="168" r="5" fill="ink"/></g><g><circle cx="292" cy="167" r="8" fill="gold"/><circle cx="292" cy="167" r="5" fill="ink"/></g><g><circle cx="322" cy="165" r="8" fill="gold"/><circle cx="322" cy="165" r="5" fill="ink"/></g></g>
       <path d="M146 170l18-10 16 8 24-8 20 14-4 22 8 14-24 12-32-6-26 4 4-22-12-12z" fill="ink"/><g any="peek"><g><circle cx="178" cy="188" r="7" fill="yellow"/><circle cx="198" cy="188" r="7" fill="yellow"/><circle cx="179" cy="189" r="3.200" fill="ink"/><circle cx="199" cy="189" r="3.200" fill="ink"/></g><g><path d="M158 212q0-18 18-20t16-16 12-8" fill="none" stroke="coral" stroke-width="9" stroke-linecap="round"/><g fill="coral+"><circle cx="162" cy="202" r="2"/><circle cx="176" cy="191" r="2"/><circle cx="190" cy="181" r="2"/></g></g></g><g part="figurehead"><path d="M56 116q-20 0-24-16 10 6 18-2-2-10 6-14 8 6 6 18 4 6 6 18z" fill="gold"/></g>
       <g each="bubbles" fill="w++"><circle cx="232" cy="150" r="4"/><circle cx="240" cy="122" r="5"/><circle cx="30" cy="172" r="5"/><circle cx="40" cy="152" r="3.500"/></g>`,
      { on: 'seabed', line: [100, 312, 137], many: 4, scale: 0.6, tall: 44, gap: 14 },
      { on: 'sea', area: [28, 30, 372, 196], many: 11, scale: 0.78, lap: 0.04 },
      `<path d="M0 226q80-16 170-5t230-7v86H0z" fill="p-"/><g part="mast"><path d="M284 252l92-26 3 8-92 28z" fill="h-"/><path d="M286 258l92-26 1 2-92 28z" fill="h--"/></g>`,
      { on: 'seabed', area: [20, 232, 380, 252], many: 8, scale: 0.84, lap: 0.18 },
      `<path d="M0 264q70-12 140-3t140-1 120-3v43H0z" fill="p"/><g each="coins" fill="gold"><circle cx="70" cy="272" r="4.500"/><circle cx="196" cy="268" r="4.500"/><circle cx="208" cy="272" r="4.500"/><circle cx="330" cy="268" r="4.500"/></g>`,
      { on: 'seabed', area: [16, 275, 384, 297], many: 10, scale: 0.95, lap: 0.16 },
    ],
  },
  polarIce: {
    name: 'On the ice', of: 'polar',
    ink: { s: 'sky+ lilac+ dusk+ navy', w: 'blue+ teal+ sky-', i: 'sky++ lilac++ mint++ pink++', m: 'sky lilac mint silver' },
    layers: [
      `<rect width="400" height="300" fill="s"/><g part="aurora"><path d="M0 34q50-30 110-6t120-8 170 0v16q-90-16-160 6T110 52 0 58z" fill="mint"/><path d="M0 58q50-26 110-6t130-10 160-6v9q-90-4-156 12T110 66 0 72z" fill="lilac"/></g><g any="orb"><circle cx="346" cy="34" r="15" fill="yellow"/><path d="M340 18a17 17 0 1 0 18 24 15 15 0 0 1-18-24z" fill="cream"/></g>
       <path d="M0 122V96l30-30 26 18 36-44 40 50 22-16 40 48z" fill="m"/><path d="M92 40l40 50 22-16 40 48h-70q4-46-32-82z" fill="m-"/><path d="M92 40l16 20-8-2-8 8-8-8-8 2zM30 66l11 7-9-1-8 6-5-1z" fill="white"/><g part="farpeak"><path d="M236 122l40-52 28 26 34-40 62 66z" fill="m"/><path d="M338 56l62 66h-70q14-30 8-66z" fill="m-"/><path d="M338 56l18 19-9-2-9 7-6-7-8 0zM276 70l10 9-9-1-8 4-3 0z" fill="white"/></g><rect y="118" width="400" height="110" fill="w"/><path d="M0 118h400v5H0z" fill="w++"/>
       <g each="waves" fill="none" stroke="w++" stroke-width="2.600" stroke-linecap="round"><path d="M176 134q9-7 18 0t18 0"/><path d="M16 138q9-7 18 0t18 0"/><path d="M340 136q9-7 18 0t18 0"/><path d="M184 196q9-7 18 0t18 0"/></g>`,
      { on: 'sky', of: 'sky', area: [30, 28, 320, 58], many: 3, scale: 0.68 },
      { on: 'water', of: 'polar', line: [16, 390, 150], many: 4, scale: 0.6, gap: 24 },
      `<path d="M10 180l22-12h118l26 9-16 12H28z" fill="i"/><path d="M10 180l18 9h132l16-12v8l-16 13H28l-18-10z" fill="i-"/><path d="M226 184l24-12h118l26 10-18 11H242z" fill="i"/><path d="M226 184l16 9h134l18-11v8l-18 13H242l-16-11z" fill="i-"/>`,
      { on: 'ground lawn', line: [30, 158, 182], many: 3, scale: 0.68, gap: 10 },
      { on: 'ground lawn', line: [246, 376, 186], many: 3, scale: 0.68, gap: 10 },
      `<path d="M0 214l40-8 60 7 70-9 62 8 74-9 94 7v90H0z" fill="i"/><path d="M0 214l40-8 60 7 70-9 62 8 74-9 94 7v6l-94-6-74 9-62-8-70 9-60-7-40 8z" fill="white"/><g part="icehole"><ellipse cx="300" cy="256" rx="30" ry="9" fill="i-"/><ellipse cx="300" cy="258" rx="26" ry="7" fill="w"/></g><g part="mound"><path d="M20 262q8-22 34-20 24 0 32 20z" fill="white"/><path d="M58 242q22 2 28 20H60q8-10-2-20z" fill="i-"/></g>
       <g each="cracks" fill="none" stroke="i-" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M120 236l18 8 12-4 16 10"/><path d="M206 280l16-8 14 6 18-4"/><path d="M344 284l14-6 12 6 20-6"/><path d="M80 288l16-6 14 6"/></g>`,
      { on: 'ground lawn', area: [16, 224, 384, 295], many: 16, far: 0.76, lap: 0.16 },
    ],
  },
  pirateDeck: {
    name: 'Pirate ship', of: 'pirate harbour',
    ink: { s: 'sky+ sky dusk mint+', w: 'blue+ teal+ navy+', d: 'tan wood+ honey sand', c: 'white cream+ red+ sky++', b: 'red navy purple leaf ink' },
    layers: [
      `<rect width="400" height="300" fill="s"/><g part="sun"><circle cx="44" cy="40" r="19" fill="yellow"/></g><rect y="98" width="400" height="60" fill="w"/><path d="M0 98h400v5H0z" fill="w++"/><g part="island"><path d="M306 99q10-14 28-14 24 0 34 14z" fill="sand"/><path d="M336 86q-2-14 3-24h4q-4 12-1 24z" fill="brown"/><path d="M342 63q-14-10-22 2 8-2 11 2 5-4 11-4 8 0 11 6 4-4 10-1-6-14-21-5z" fill="green"/></g>`,
      { on: 'sky', of: 'sky', spots: [[72, 34], [352, 32], [30, 74]], scale: 0.64, wide: 64 },
      { on: 'water', of: 'sea', line: [8, 392, 122], many: 4, scale: 0.44, gap: 26 },
      `<g part="ropes"><path d="M20 128L190 6M52 128L192 26M84 128L192 48M46 109h27M72 90h26M98 72h24M126 52h22" fill="none" stroke="brown" stroke-width="2.400"/></g><path d="M191 0h18v176h-18z" fill="brown"/><path d="M202 0h7v176h-7z" fill="brown-"/><path d="M96 14q104 8 208 0-14 34 0 70-104 18-208 0 14-36 0-70z" fill="c"/><g any="pattern"><path d="M99 26q101 8 202 0l-3 14q-98 8-196 0zM101 56q99 8 198 0l2 14q-101 10-202 0z" fill="b"/><path d="M132 16.200l26 1.200v73l-26-3zM187 18h26v75h-26zM242 17.400l26-1.200v71l-26 3z" fill="b"/><path d="M200 72l-22-21a12 12 0 0 1 22-14 12 12 0 0 1 22 14z" fill="b"/></g><path d="M86 9h228v6H86z" fill="brown-"/><path d="M92 84h216v5H92z" fill="brown-"/>
       <rect y="160" width="400" height="140" fill="d"/><path d="M0 158h400v10H0z" fill="d--"/><g each="posts" fill="wood"><path d="M18 132h12v28H18z"/><path d="M62 132h12v28H62z"/><path d="M106 132h12v28h-12z"/><path d="M150 132h12v28h-12z"/><path d="M238 132h12v28h-12z"/><path d="M282 132h12v28h-12z"/><path d="M326 132h12v28h-12z"/><path d="M370 132h12v28h-12z"/></g><path d="M0 126h400v8H0z" fill="brown"/><path d="M0 131h400v3H0z" fill="brown-"/><path d="M183 166h34v10h-34z" fill="brown--"/><g part="coil"><path d="M188 122h24v6h-24zM189 131h22v6h-22z" fill="cream-"/></g><g part="bell"><path d="M222 100q0-12 8-12t8 12l3 6h-22z" fill="gold"/><circle cx="230" cy="108" r="3" fill="gold--"/><path d="M208 84h24v4h-24z" fill="brown--"/></g>
       <path d="M0 196h400M0 226h400M0 262h400M60 168l-10 28M180 176l-3 20M300 168l8 28M120 196l-10 30M240 196l4 30M360 196l12 30M40 226l-16 36M170 226l-6 36M310 226l12 36M100 262l-16 38M230 262l4 38M370 262l18 38" fill="none" stroke="d-" stroke-width="2.200"/><g part="hatch"><path d="M160 230h84l8 26h-100z" fill="brown"/><path d="M168 235h14l-2 16h-16zM188 235h12v16h-13zM206 235h12l1 16h-13zM224 235h13l4 16h-15z" fill="ink"/></g>`,
      { on: 'ground', of: 'pirate', area: [22, 180, 378, 200], many: 6, scale: 0.86, lap: 0.2 },
      { on: 'ground lawn', of: 'pirate', area: [14, 220, 386, 295], many: 14, far: 0.84, lap: 0.16 },
    ],
  },
  rockPool: {
    name: 'Rock pool', of: 'beach sea', dogs: '',
    ink: { w: 'sky+ mint+ teal+ blue+', r: 'slate brown grey plum+', p: 'sand cream tan+' },
    layers: [
      `<rect width="400" height="300" fill="r-"/><path d="M34 60Q60 14 130 22t130-6 104 40 14 120-40 98-124 10-130-4-60-70T34 60z" fill="w-"/><path d="M42 64Q66 22 132 30t126-6 100 38 14 112-40 92-118 10-126-4-56-66T42 64z" fill="w"/><path d="M84 96q30-40 104-34t120 20 10 90-90 44-126-20T84 96z" fill="p"/><path d="M98 110q30-34 96-30t104 18" fill="none" stroke="p-" stroke-width="3" stroke-linecap="round"/>
       <g each="boulders"><g><path d="M0 0h84q6 30-24 44T18 72 0 84z" fill="r"/><path d="M84 0q6 30-24 44T18 72 0 84V70q34-4 44-26T74 0z" fill="r--"/></g><g><path d="M318 0h82v70q-20 4-30-14t-34-20-18-36z" fill="r"/><path d="M400 70q-20 4-30-14t-34-20-18-36h9q4 20 24 26t30 22 19 12z" fill="r--"/></g><g><path d="M400 214v86h-86q-2-22 20-32t34-34 32-20z" fill="r"/><path d="M314 300q-2-22 20-32t34-34 32-20v10q-18 4-28 26t-32 28-16 22z" fill="r--"/></g><g><path d="M0 206q26-2 34 24t28 34 24 36H0z" fill="r"/><path d="M0 206q26-2 34 24t28 34 24 36H76q-4-20-22-28T24 238 0 216z" fill="r--"/></g></g>
       <g each="weeds" fill="none" stroke="leaf" stroke-width="6" stroke-linecap="round"><path d="M176 4q-8 14 2 24t-2 22M190 2q6 12-2 22"/><path d="M394 128q-14-6-22 2t-20-2M396 144q-12 4-20-2"/><path d="M6 146q14-8 22 0t20-4M4 160q12 4 20-2"/><path d="M212 298q8-14-2-22t4-20M226 298q-4-12 4-18"/></g><g each="barnacles" fill="r++"><g><circle cx="22" cy="22" r="6"/><circle cx="36" cy="18" r="5"/><circle cx="28" cy="34" r="4.500"/></g><g><circle cx="378" cy="24" r="6"/><circle cx="364" cy="16" r="5"/><circle cx="382" cy="40" r="4.500"/></g><g><circle cx="376" cy="276" r="6"/><circle cx="362" cy="284" r="5"/><circle cx="384" cy="262" r="4.500"/></g><g><circle cx="20" cy="276" r="6"/><circle cx="34" cy="284" r="5"/><circle cx="16" cy="260" r="4.500"/></g></g>
       <g each="gleams" fill="none" stroke="white" stroke-width="3" stroke-linecap="round"><path d="M112 44q20-6 40-2"/><path d="M268 40q18 2 32 12"/><path d="M346 190q-2 20-14 34"/><path d="M64 190q2 18 14 32"/></g>`,
      { on: 'flat', of: 'sea', area: [20, 26, 380, 276], many: 27, scale: 0.94, lap: 0.02 },
    ],
  },
};
