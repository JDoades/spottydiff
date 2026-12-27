// Rooms at home, at work and at school.
export default {
  livingRoom: {
    name: 'Living room', of: 'home',
    ink: { w: 'mint cream sky lilac sand pink', f: 'teal navy plum leaf coral', d: 'red yellow purple blue green', r: 'rose indigo pine orange slate' },
    layers: [
      `<rect width="400" height="300" fill="w"/><path d="M20 0h10v150H20zM60 0h10v150H60zM100 0h10v150h-10zM140 0h10v150h-10zM180 0h10v150h-10zM220 0h10v150h-10zM260 0h10v150h-10zM300 0h10v150h-10zM340 0h10v150h-10zM380 0h10v150h-10z" fill="w+"/><path d="M0 146h400v60H0z" fill="w-"/><path d="M0 142h400v6H0z" fill="white-"/>
       <rect x="282" y="34" width="96" height="98" rx="3" fill="white"/><g any="weather"><path d="M288 40h84v86h-84z" fill="sky"/><path d="M288 40h84v86h-84z" fill="night"/><path d="M288 40h84v86h-84z" fill="dusk"/></g><g part="moon"><circle cx="350" cy="60" r="8" fill="yellow+"/></g><path d="M288 126v-22q18-16 40-6t44-10v38z" fill="leaf"/><g part="tree"><path d="M307 112v-12h4v12z" fill="brown"/><circle cx="309" cy="92" r="11" fill="green"/></g><path d="M327 40h6v86h-6zM288 80h84v5h-84z" fill="white"/><rect x="276" y="129" width="108" height="7" rx="2" fill="white-"/>
       <g part="curtain"><path d="M278 28h28q2 60-14 104h-14z" fill="d"/><path d="M296 28h10q2 60-14 104h-5q14-46 9-104z" fill="d-"/></g><path d="M382 28h-28q-2 60 14 104h14z" fill="d"/><path d="M364 28h-10q-2 60 14 104h5q-14-46-9-104z" fill="d-"/><path d="M268 28h124" stroke="wood-" stroke-width="4" stroke-linecap="round"/>
       <path d="M0 204h400v96H0z" fill="wood+"/><path d="M0 222h400M0 244h400M0 270h400M60 204v18M190 222v22M90 244v26M300 244v26M330 204v18M210 270v30M40 270v30M360 270v30" stroke="wood" stroke-width="1.400" fill="none"/><path d="M0 198h400v9H0z" fill="white-"/>
       <path d="M126 122h110v88H126z" fill="f"/><path d="M222 122h14v88h-14z" fill="f-"/><rect x="118" y="112" width="126" height="10" rx="2" fill="wood"/><path d="M118 118h126v2a2 2 0 0 1-2 2H120a2 2 0 0 1-2-2z" fill="wood-"/><path d="M150 210v-46q0-18 31-18t31 18v46z" fill="ink"/>
       <g any="fire"><g><path d="M164 208q-8-16 6-28 2 8 6 8-2-14 8-24 0 14 9 20 2-4 1-8 10 14 2 32z" fill="orange"/><path d="M172 208q-4-10 4-16 4 4 6-8 6 8 7 14 3 4 0 10z" fill="yellow"/></g><path d="M168 208q-4-10 5-18 2 5 5 5 0-9 6-14 1 9 7 13 5 6 1 14z" fill="orange"/></g><path d="M162 204h40v7h-40z" fill="brown"/><circle cx="164" cy="207" r="4" fill="wood"/><circle cx="200" cy="207" r="4" fill="wood"/><g each="tiles" fill="f+"><path d="M132 132h12v12h-12z"/><path d="M132 158h12v12h-12z"/><path d="M132 184h12v12h-12z"/><path d="M217 132h12v12h-12z"/><path d="M217 158h12v12h-12z"/><path d="M217 184h12v12h-12z"/></g><path d="M120 208h122v7H120z" fill="slate"/>
       <rect x="8" y="102" width="98" height="6" rx="1" fill="wood"/><path d="M8 106h98v2H8z" fill="wood-"/><path d="M20 108v9h5l5-9zM94 108v9h-5l-5-9z" fill="wood--"/>`,
      { on: 'wall', spots: [[56, 28], [180, 32]], tall: 48, wide: 66, scale: 0.85 },
      { on: 'ceiling', spots: [[114, 0], [254, 0]], wide: 68, tall: 72, scale: 0.85 },
      { on: 'top', line: [8, 106, 102], tall: 48, scale: 0.9, gap: 3 },
      { on: 'top', line: [118, 244, 112], tall: 50, scale: 0.95, gap: 3 },
      { on: 'floor', line: [2, 124, 218], gap: 2, scale: 0.85 },
      { on: 'floor', line: [244, 398, 218], gap: 2, scale: 0.85 },
      `<path d="M66 262a134 26 0 0 1 268 0 134 26 0 0 1-268 0z" fill="r"/><g any="rug"><path d="M88 262a112 20 0 0 1 224 0 112 20 0 0 1-224 0zM108 262a92 15 0 0 0 184 0 92 15 0 0 0-184 0z" fill="r+"/><g fill="r+"><ellipse cx="96" cy="256" rx="14" ry="5"/><ellipse cx="112" cy="271" rx="14" ry="5"/><ellipse cx="136" cy="249" rx="14" ry="5"/><ellipse cx="304" cy="256" rx="14" ry="5"/><ellipse cx="288" cy="271" rx="14" ry="5"/><ellipse cx="264" cy="249" rx="14" ry="5"/></g></g>
       <path d="M140 256l-4 32M260 256l4 32" stroke="wood--" stroke-width="6" stroke-linecap="round"/><path d="M142 272h116v5H142z" fill="wood-"/><rect x="126" y="248" width="148" height="9" rx="3" fill="wood"/><path d="M126 253h148v1a3 3 0 0 1-3 3H129a3 3 0 0 1-3-3z" fill="wood-"/><g part="paper"><path d="M160 266h34v6h-34z" fill="cream"/><path d="M160 262h30v4h-30z" fill="sky"/></g>`,
      { on: 'top', line: [127, 273, 249], tall: 50, gap: 3 },
      { on: 'floor', line: [2, 130, 296], gap: 2, scale: 0.95 },
      { on: 'floor', line: [270, 398, 296], gap: 2, scale: 0.95 },
    ],
  },
  bedroom: {
    name: 'Bedroom', of: 'bed',
    ink: { w: 'lilac mint pink sky cream', q: 'teal coral navy yellow purple', p: 'white orange pink+ lime', h: 'wood white- brown teal- rose' },
    layers: [
      `<rect width="400" height="300" fill="w"/><g fill="w-"><circle cx="20" cy="150" r="2.500"/><circle cx="60" cy="140" r="2.500"/><circle cx="100" cy="150" r="2.500"/><circle cx="20" cy="22" r="2.500"/><circle cx="60" cy="16" r="2.500"/><circle cx="120" cy="60" r="2.500"/><circle cx="120" cy="110" r="2.500"/><circle cx="160" cy="92" r="2.500"/><circle cx="200" cy="100" r="2.500"/><circle cx="240" cy="92" r="2.500"/><circle cx="280" cy="60" r="2.500"/><circle cx="280" cy="110" r="2.500"/><circle cx="310" cy="90" r="2.500"/><circle cx="350" cy="100" r="2.500"/><circle cx="386" cy="90" r="2.500"/><circle cx="386" cy="150" r="2.500"/><circle cx="340" cy="146" r="2.500"/><circle cx="300" cy="150" r="2.500"/></g>
       <rect x="16" y="38" width="88" height="86" rx="3" fill="white"/><g any="sky"><path d="M22 44h76v74H22z" fill="night"/><path d="M22 44h76v74H22z" fill="indigo"/><path d="M22 44h76v74H22z" fill="sky"/></g><g any="moon"><circle cx="79" cy="78" r="11" fill="yellow+"/><path d="M82 67a11 11 0 1 0 6 17 10 10 0 0 1-6-17z" fill="yellow+"/></g><g each="stars" fill="cream"><path d="M36 70l1.600 3.200 3.500.5-2.500 2.500.6 3.500-3.200-1.700-3.200 1.700.6-3.500-2.500-2.500 3.500-.5z"/><path d="M48 84l1.600 3.200 3.500.5-2.500 2.500.6 3.500-3.200-1.700-3.200 1.700.6-3.500-2.500-2.500 3.500-.5z"/></g><path d="M22 118v-14q20-14 38-4t38-6v24z" fill="pine"/><path d="M57 44h6v74h-6z" fill="white"/><rect x="10" y="121" width="100" height="7" rx="2" fill="white-"/><g part="blind"><path d="M16 36h88v20q-7 7-14.700 0-7.300 7-14.600 0-7.400 7-14.700 0-7.300 7-14.700 0-7.300 7-14.600 0Q23 63 16 56z" fill="q"/></g><rect x="12" y="32" width="96" height="6" rx="3" fill="white-"/>
       <path d="M0 200h400v100H0z" fill="sand-"/><path d="M0 194h400v9H0z" fill="white"/><path d="M0 220h400M0 244h400M0 272h400M70 203v17M330 220v24M50 244v28M350 272v28M110 272v28" stroke="sand--" stroke-width="1.400" fill="none"/>
       <rect x="134" y="80" width="132" height="6" rx="1" fill="h"/><path d="M134 84h132v2H134z" fill="h-"/><path d="M148 86v8h5l5-8zM252 86v8h-5l-5-8z" fill="h--"/>
       <path d="M0 6q50 20 100 0t100 0 100 0 100 0" fill="none" stroke="slate" stroke-width="1.400"/><g each="lights"><path d="M22 12h7v3l2 8a5.500 5.500 0 0 1-11 0l2-8z" fill="yellow"/><path d="M70 12h7v3l2 8a5.500 5.500 0 0 1-11 0l2-8z" fill="rose"/><path d="M125 2h7v3l2 8a5.500 5.500 0 0 1-11 0l2-8z" fill="teal"/><path d="M168 2h7v3l2 8a5.500 5.500 0 0 1-11 0l2-8z" fill="orange"/><path d="M223 12h7v3l2 8a5.500 5.500 0 0 1-11 0l2-8z" fill="yellow"/><path d="M271 12h7v3l2 8a5.500 5.500 0 0 1-11 0l2-8z" fill="rose"/><path d="M325 2h7v3l2 8a5.500 5.500 0 0 1-11 0l2-8z" fill="teal"/><path d="M369 2h7v3l2 8a5.500 5.500 0 0 1-11 0l2-8z" fill="orange"/></g>`,
      { on: 'top', line: [135, 265, 80], tall: 54, scale: 0.92, gap: 3 },
      { on: 'wall', of: 'bed home', spots: [[312, 62], [370, 62]], tall: 58, wide: 60, scale: 0.88 },
      { on: 'ceiling', of: 'bed home', spots: [[118, 0], [264, 0]], wide: 62, tall: 74, scale: 0.9 },
      { on: 'floor', line: [2, 126, 220], gap: 2, scale: 0.88 },
      { on: 'floor', line: [274, 398, 220], gap: 2, scale: 0.88 },
      `<path d="M124 222v-84q0-20 20-20 14-14 56-14t56 14q20 0 20 20v84z" fill="h"/><path d="M262 119.500q14 3 14 18.500v84h-14z" fill="h-"/><g any="headboard"><path d="M146 132h16v40h-16zM174 126h16v46h-16zM210 126h16v46h-16zM238 132h16v40h-16z" fill="h-"/><path d="M200 146l-10-10a6.300 6.300 0 0 1 10-7.300 6.300 6.300 0 0 1 10 7.300z" fill="h-"/></g>
       <path d="M130 176h140v90H130z" fill="white-"/><g each="pillows"><path d="M138 156q28-9 56 0 5 14 0 28-28 5-56 0-5-14 0-28z" fill="p"/><path d="M206 156q28-9 56 0 5 14 0 28-28 5-56 0-5-14 0-28z" fill="p"/></g><path d="M124 194q76-10 152 0l6 78q-82 10-164 0z" fill="q"/><path d="M262 192.500l14 1.500 6 78q-9 1-16 1.500z" fill="q-"/><path d="M123.500 194q76-10 153 0l1 14q-77-10-155 0z" fill="p+"/>
       <g any="quilt"><g fill="p"><path d="M146 220l3 6 6.500 1-4.700 4.500 1 6.500-5.800-3-5.800 3 1-6.500-4.700-4.500 6.500-1z"/><path d="M200 214l3 6 6.500 1-4.700 4.500 1 6.500-5.800-3-5.800 3 1-6.500-4.700-4.500 6.500-1z"/><path d="M252 220l3 6 6.500 1-4.700 4.500 1 6.500-5.800-3-5.800 3 1-6.500-4.700-4.500 6.500-1z"/><path d="M172 242l3 6 6.500 1-4.700 4.500 1 6.500-5.800-3-5.800 3 1-6.500-4.700-4.500 6.500-1z"/><path d="M228 242l3 6 6.500 1-4.700 4.500 1 6.500-5.800-3-5.800 3 1-6.500-4.700-4.500 6.500-1z"/></g><path d="M121.800 220q78-9 156.600 0l.8 10q-79-9-158 0zM120.500 242q79-9 159.500 0l.8 10q-80-9-161 0z" fill="p"/><path d="M150 205l14-1-4 71-14-.7zM193 203.200h14v73.500h-14zM236 204l14 1 4 69.500-14 .8z" fill="p"/></g>`,
      { on: 'top', of: 'toys', line: [146, 254, 206], tall: 52, many: 3, scale: 0.85, gap: 3 },
      { on: 'floor', line: [2, 124, 295], gap: 2, scale: 0.95 },
      { on: 'floor', line: [276, 398, 295], gap: 2, scale: 0.95 },
      { on: 'floor', line: [126, 274, 298], tall: 55, many: 3, scale: 0.85 },
    ],
  },
  bathroom: {
    name: 'Bathroom', of: 'bath',
    ink: { w: 'sky mint pink lilac lime+', c: 'coral teal navy purple yellow', t: 'white- wood slate rose', m: 'orange teal- pink- indigo leaf' },
    layers: [
      `<rect width="400" height="300" fill="w"/><path d="M0 0h400v24H0z" fill="w+"/><path d="M0 24h400M0 54h400M0 84h400M0 114h400M0 144h400M0 174h400M0 204h400M20 24v192M50 24v192M80 24v192M110 24v192M140 24v192M170 24v192M200 24v192M230 24v192M260 24v192M290 24v192M320 24v192M350 24v192M380 24v192" stroke="w+" stroke-width="1.600" fill="none"/>
       <g each="tiles" fill="w-"><path d="M111 115h28v28h-28z"/><path d="M171 25h28v28h-28z"/><path d="M231 115h28v28h-28z"/></g>
       <path d="M0 216h400v84H0z" fill="snow-"/><g fill="snow"><path d="M0 216h40l-10 22H0zM80 216h40l-6 22H72zM160 216h40v22h-42zM240 216h40l8 22h-42zM320 216h40l12 22h-42zM30 238h42l-8 28H18zM114 238h44l-4 28h-46zM200 238h46l4 28h-50zM288 238h42l12 28h-46zM372 238h28v28h-14zM0 266h18l-12 34H0zM64 266h44l-6 34H52zM154 266h46v34h-50zM250 266h46l10 34h-52zM342 266h44l14 30v4h-44z"/></g>
       <path d="M6 34h92v182H6z" fill="snow+"/><path d="M6 34h92v182H6z" fill="none" stroke="silver" stroke-width="3"/><path d="M76 216V54q0-10-14-10H50v8" fill="none" stroke="silver-" stroke-width="4"/><path d="M36 62q0-10 14-10t14 10z" fill="slate"/><g part="water" fill="sky"><path d="M39 68h3v14h-3zM48.500 66h3v14h-3zM58 68h3v14h-3zM43 88h3v14h-3zM53 86h3v14h-3zM39 108h3v14h-3zM49 106h3v14h-3zM59 108h3v14h-3zM43 128h3v14h-3zM54 126h3v14h-3zM39 148h3v14h-3zM49 146h3v14h-3zM59 148h3v14h-3z"/></g>
       <path d="M0 200h104v16H0z" fill="white-"/><path d="M0 200h104v5H0z" fill="white"/><g part="curtain"><path d="M4 32h42q6 80-4 166-5 5-9.500 0-5 5-9.500 0-5 5-9.500 0-5 5-9.500 0z" fill="c"/><path d="M34 32h12q6 80-4 166-3 3-6 2 8-86-2-168z" fill="c-"/><g fill="c+"><circle cx="14" cy="52" r="5"/><circle cx="29" cy="70" r="5"/><circle cx="13" cy="88" r="5"/><circle cx="29" cy="106" r="5"/><circle cx="13" cy="124" r="5"/><circle cx="29" cy="142" r="5"/><circle cx="13" cy="160" r="5"/><circle cx="27" cy="178" r="5"/></g></g><path d="M2 30h100" stroke="slate" stroke-width="4" stroke-linecap="round"/>
       <g fill="t"><rect x="110" y="86" width="90" height="6" rx="1"/><rect x="110" y="146" width="90" height="6" rx="1"/></g><path d="M110 90h90v2h-90zM110 150h90v2h-90z" fill="t-"/>
       <g any="mirror"><g><circle cx="312" cy="68" r="38" fill="t"/><circle cx="312" cy="68" r="32" fill="snow"/><path d="M292 86l30-42 10 6-30 42z" fill="white"/></g><g><rect x="276" y="28" width="72" height="80" rx="10" fill="t"/><rect x="282" y="34" width="60" height="68" rx="6" fill="snow"/><path d="M290 90l32-50 10 4-32 52z" fill="white"/></g></g><g each="lamps"><g><path d="M266 0h6v14h-6z" fill="gold"/><path d="M269 9q10 3 10 16h-20q0-13 10-16z" fill="yellow+"/><path d="M272 10q7 4 7 15h-6q1-9-1-15z" fill="yellow"/></g><g><path d="M352 0h6v14h-6z" fill="gold"/><path d="M355 9q10 3 10 16h-20q0-13 10-16z" fill="yellow+"/><path d="M358 10q7 4 7 15h-6q1-9-1-15z" fill="yellow"/></g></g>
       <path d="M208 172h192v58H208z" fill="t"/><path d="M208 224h192v8H208z" fill="t--"/><g fill="t+"><rect x="216" y="184" width="50" height="36" rx="3"/><rect x="344" y="184" width="50" height="36" rx="3"/><rect x="274" y="196" width="62" height="24" rx="3"/></g><g each="handles" fill="gold"><rect x="231" y="190" width="20" height="5" rx="2.500"/><rect x="359" y="190" width="20" height="5" rx="2.500"/><rect x="295" y="202" width="20" height="5" rx="2.500"/></g><rect x="202" y="166" width="198" height="9" rx="2" fill="white"/><path d="M202 171h198v4H204a2 2 0 0 1-2-2z" fill="white-"/>
       <path d="M274 150h64q0 17-20 17h-24q-20 0-20-17z" fill="snow"/><path d="M322 150h16q0 17-20 17h-6q10-4 10-17z" fill="snow-"/><rect x="270" y="146" width="72" height="6" rx="3" fill="white"/><path d="M314 146v-16q0-7-8-7t-8 7v3" fill="none" stroke="gold" stroke-width="4.500"/><g part="tapdrip"><path d="M298 136q5 6 0 9-5-3 0-9z" fill="blue"/></g>`,
      { on: 'top', line: [111, 199, 86], tall: 50, scale: 0.88, gap: 4 },
      { on: 'top', line: [111, 199, 146], tall: 50, scale: 0.88, gap: 4 },
      { on: 'wall', of: 'bath home', spots: [[236, 74], [374, 76]], wide: 52, tall: 60, scale: 0.92 },
      { on: 'top', line: [204, 270, 166], tall: 50, gap: 4, scale: 0.88 },
      { on: 'top', line: [340, 398, 166], tall: 50, gap: 4, scale: 0.88 },
      { on: 'floor', line: [102, 206, 232], gap: 2, scale: 0.85 },
      { on: 'floor', line: [212, 398, 244], gap: 14, scale: 0.8, many: 3 },
      `<g part="mat"><ellipse cx="206" cy="270" rx="92" ry="19" fill="m"/><ellipse cx="206" cy="270" rx="78" ry="14" fill="m+"/><ellipse cx="206" cy="270" rx="58" ry="9" fill="m"/></g>`,
      { on: 'floor', line: [2, 398, 295], gap: 3, scale: 0.95 },
    ],
  },
  playroom: {
    name: 'Playroom', of: 'toys',
    ink: { w: 'sky mint cream pink lilac', u: 'white- wood yellow coral teal', c: 'navy plum pine rose', r: 'red purple orange leaf indigo' },
    layers: [
      `<rect width="400" height="300" fill="w"/><path d="M0 160q30-20 60 0t60 0 60 0 60 0 60 0 60 0 60 0v50H0z" fill="w-"/>
       <g transform="translate(0 -4)"><circle cx="336" cy="84" r="43" fill="white"/><circle cx="336" cy="84" r="36" fill="sky"/><g part="sun"><circle cx="354" cy="68" r="9" fill="yellow"/></g><g part="cloud"><path d="M314 80a6 6 0 0 1 0-12 9 9 0 0 1 17-1 6.500 6.500 0 0 1 1 13z" fill="white"/></g><path d="M302 97q16-12 34-3t35-2a36 36 0 0 1-69 5z" fill="green"/><path d="M333 42h6v84h-6zM294 81h84v6h-84z" fill="white"/><path d="M296 126h80v7h-80z" fill="white-"/></g>
       <path d="M0 210h400v90H0z" fill="sand"/><path d="M0 230h400M0 254h400M0 280h400M50 210v20M170 230v24M330 230v24M90 254v26M260 254v26M40 280v20M370 280v20" stroke="sand-" stroke-width="1.500" fill="none"/><path d="M0 203h400v8H0z" fill="white"/>
       <rect x="12" y="66" width="248" height="142" rx="3" fill="u"/><path d="M12 200h248v8H12z" fill="u-"/><g fill="c"><path d="M18 72h56v58H18zM78 72h56v58H78zM138 72h56v58h-56zM198 72h56v58h-56zM18 137h56v58H18zM78 137h56v58H78zM138 137h56v58h-56zM198 137h56v58h-56z"/></g><path d="M12 62h248v7H12z" fill="u-"/>
       <path d="M0 8q100 26 200 0 100 26 200 0" fill="none" stroke="slate" stroke-width="1.500"/><g each="pompoms"><circle cx="24" cy="14" r="7" fill="red"/><circle cx="60" cy="20" r="7" fill="yellow"/><circle cx="100" cy="22" r="7" fill="teal"/><circle cx="142" cy="19" r="7" fill="navy"/><circle cx="240" cy="17" r="7" fill="orange"/><circle cx="292" cy="21" r="7" fill="green"/><circle cx="342" cy="19" r="7" fill="red"/><circle cx="380" cy="13" r="7" fill="purple"/></g>`,
      { on: 'top', line: [14, 258, 63], tall: 53, many: 5, gap: 8, scale: 0.88 },
      { on: 'top', spots: [[46, 130], [106, 130], [166, 130], [226, 130], [46, 195], [106, 195], [166, 195], [226, 195]], wide: 55, tall: 57, scale: 0.94 },
      { on: 'ceiling', of: 'toys bed', spots: [[284, 0]], wide: 72, scale: 0.8 },
      { on: 'wall', of: 'toys home school', spots: [[298, 158], [366, 158]], wide: 60, tall: 44, scale: 0.85 },
      `<ellipse cx="190" cy="262" rx="150" ry="30" fill="r"/><g any="rug"><path d="M66 262a124 23 0 0 1 248 0 124 23 0 0 1-248 0zM92 262a98 17 0 0 0 196 0 98 17 0 0 0-196 0z" fill="r+"/><g fill="yellow"><path d="M84 254l5 5 9 .7-6.500 4 2 6.300-9.500-3-9.500 3 2-6.300-6.500-4 9-.7z"/><path d="M190 238l5 5 9 .7-6.500 4 2 6.300-9.500-3-9.500 3 2-6.300-6.500-4 9-.7z"/><path d="M296 254l5 5 9 .7-6.500 4 2 6.300-9.500-3-9.500 3 2-6.300-6.500-4 9-.7z"/></g></g><g each="bricks"><path d="M150 262h16v9h-16z" fill="yellow"/><path d="M214 256h16v9h-16z" fill="teal"/><circle cx="246" cy="270" r="6" fill="white"/></g>`,
      { on: 'floor', area: [14, 236, 386, 297], many: 11, far: 0.82, lap: 0.24 },
    ],
  },
  office: {
    name: 'Office', of: 'office',
    ink: { w: 'cream mint sky sand lilac', d: 'wood white- teal brown', b: 'orange navy rose leaf', k: 'slate indigo pine plum' },
    layers: [
      `<rect width="400" height="300" fill="w"/><path d="M0 128h400v60H0z" fill="w-"/><path d="M0 126h400v3H0z" fill="white"/>
       <rect x="192" y="26" width="124" height="96" rx="2" fill="white"/><g any="sky"><path d="M198 32h112v84H198z" fill="sky"/><path d="M198 32h112v84H198z" fill="dusk"/><path d="M198 32h112v84H198z" fill="night"/></g><g part="sun"><circle cx="296" cy="64" r="8" fill="yellow"/></g><path d="M198 116V80h16V66h18v24h12V56h20v36h10V74h20v14h16v28z" fill="slate-"/><g each="towers"><path d="M204 116V88h14v28z" fill="grey"/><path d="M222 116V66l9-8 9 8v50z" fill="indigo"/><path d="M280 116V82h16v34z" fill="grey"/></g><g fill="yellow"><path d="M208 93h3v4h-3zM212.500 101h3v4h-3zM226 70h3v4h-3zM232 78h3v4h-3zM226 86h3v4h-3zM232 96h3v4h-3zM284 88h3v4h-3zM289 97h3v4h-3z"/></g><path d="M251 32h5v84h-5z" fill="white"/><g part="blind"><path d="M196 28h116v22H196z" fill="b"/><path d="M196 34h116v2.500H196zM196 41h116v2.500H196zM196 48h116v3H196z" fill="b-"/></g><rect x="186" y="119" width="136" height="7" rx="2" fill="white-"/>
       <g fill="d"><rect x="10" y="62" width="168" height="7" rx="1"/><rect x="10" y="120" width="168" height="7" rx="1"/></g><path d="M10 67h168v2H10zM10 125h168v2H10z" fill="d-"/><path d="M24 69v9h5l5-9zM164 69v9h-5l-5-9zM24 127v9h5l5-9zM164 127v9h-5l-5-9z" fill="d--"/>
       <path d="M0 232h400v68H0z" fill="k"/><g fill="k+"><path d="M0 232h40l-14 34H0zM100 232h50l-8 34H86zM200 232h50l6 34h-56zM300 232h50l14 34h-56zM26 266h60l-14 34H10zM142 266h58v34h-66zM256 266h52l12 34h-58zM364 266h36v34h-22z"/></g><path d="M0 226h400v7H0z" fill="white-"/>`,
      { on: 'top', line: [11, 177, 62], tall: 56, gap: 4 },
      { on: 'top', line: [11, 177, 120], tall: 50, gap: 4 },
      { on: 'wall', spots: [[358, 38], [358, 97]], wide: 66, tall: 56, scale: 0.87 },
      `<path d="M10 186h380v14H10z" fill="d-"/><path d="M130 200h140v28H130z" fill="d--"/><path d="M14 196h102v46H14zM284 196h102v46H284z" fill="d"/><path d="M14 236h102v6H14zM284 236h102v6H284z" fill="d--"/><g fill="d+"><rect x="20" y="200" width="42" height="34" rx="2"/><rect x="68" y="200" width="42" height="15" rx="2"/><rect x="68" y="219" width="42" height="15" rx="2"/><rect x="290" y="200" width="42" height="15" rx="2"/><rect x="290" y="219" width="42" height="15" rx="2"/><rect x="338" y="200" width="42" height="34" rx="2"/></g><g each="handles" fill="b"><rect x="32" y="205" width="18" height="4.500" rx="2"/><rect x="80" y="205" width="18" height="4.500" rx="2"/><rect x="80" y="224" width="18" height="4.500" rx="2"/><rect x="302" y="205" width="18" height="4.500" rx="2"/><rect x="302" y="224" width="18" height="4.500" rx="2"/><rect x="350" y="205" width="18" height="4.500" rx="2"/></g>
       <rect x="2" y="180" width="396" height="9" rx="2" fill="d"/><path d="M2 186h396v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" fill="d--"/>`,
      { on: 'top', line: [6, 394, 181], tall: 54 },
      { on: 'floor', line: [2, 398, 262], many: 4, gap: 26 },
      { on: 'floor', line: [2, 398, 296], many: 5, gap: 14 },
    ],
  },
  classroom: {
    name: 'Classroom', of: 'school',
    ink: { w: 'sand sky mint cream pink', k: 'pine slate navy ink', d: 'yellow coral teal lime lilac', f: 'wood wood+ snow- mint-' },
    layers: [
      `<rect width="400" height="300" fill="w"/><path d="M0 134h400v70H0z" fill="w-"/><path d="M0 131h400v4H0z" fill="white"/><path d="M0 204h400v96H0z" fill="f"/><path d="M0 222h400M0 246h400M0 272h400M70 204v18M210 222v24M330 204v18M120 246v26M280 246v26M50 272v28M350 272v28M200 272v28" stroke="f-" stroke-width="1.500" fill="none"/><path d="M0 198h400v8H0z" fill="white-"/>
       <rect x="8" y="30" width="84" height="88" rx="2" fill="white"/><g any="weather"><path d="M14 36h72v76H14z" fill="sky"/><path d="M14 36h72v76H14z" fill="grey"/><path d="M14 36h72v76H14z" fill="dusk"/></g><path d="M14 112V96q18-12 36-4t36-4v24z" fill="green"/><g part="tree"><path d="M29 104V90h5v14z" fill="brown"/><circle cx="31.500" cy="80" r="13" fill="leaf"/></g><g part="ball"><circle cx="70" cy="100" r="5" fill="red"/></g><path d="M47 36h6v76h-6zM14 70h72v5H14z" fill="white"/><rect x="4" y="115" width="92" height="7" rx="2" fill="white-"/>
       <rect x="108" y="22" width="184" height="92" rx="3" fill="wood"/><path d="M292 24v88a2 2 0 0 1-2 2H110l6-6h170V22h4a2 2 0 0 1 2 2z" fill="wood-"/><rect x="115" y="29" width="170" height="78" fill="k"/>
       <g any="chalk"><g fill="none" stroke="white" stroke-width="2.200" stroke-linejoin="round"><path d="M134 90V64l20-16 20 16v26zM148 90V76h12v14z"/><path d="M196 90V72M196 58m-14 0a14 14 0 1 0 28 0 14 14 0 1 0-28 0"/></g><g fill="none" stroke="white" stroke-width="2.200" stroke-linejoin="round"><path d="M128 70q16-18 38 0 8 6 14-6v14q-6-14-14-6-22 18-38-2z"/><path d="M188 84q8-10 16 0t16 0M192 58q6-8 12 0t12 0"/><circle cx="140" cy="67" r="1.500"/></g><g fill="none" stroke="white" stroke-width="2.200" stroke-linejoin="round"><path d="M136 90l22-44 22 44zM194 52h30v30h-30z"/></g></g>
       <g part="chalksun"><circle cx="258" cy="50" r="8" fill="yellow"/><path d="M258 36v-3M258 67v-3M244 50h-3M275 50h-3M248 40l-2-2M268 40l2-2M248 60l-2 2M268 60l2 2" stroke="yellow" stroke-width="2"/></g><g part="chalkflower"><path d="M258 102V88" stroke="lime" stroke-width="2.200"/><g fill="pink"><circle cx="258" cy="77" r="4"/><circle cx="252" cy="81" r="4"/><circle cx="254.500" cy="87" r="4"/><circle cx="261.500" cy="87" r="4"/><circle cx="264" cy="81" r="4"/></g></g>
       <rect x="112" y="112" width="176" height="6" rx="1.500" fill="wood--"/><g part="duster"><rect x="130" y="105" width="22" height="8" rx="1.500" fill="amber"/><path d="M130 110h22v3h-22z" fill="ink"/></g><g each="chalks"><rect x="216" y="109" width="14" height="4" rx="1" fill="pink"/><rect x="236" y="109" width="14" height="4" rx="1" fill="sky"/><rect x="256" y="109" width="14" height="4" rx="1" fill="yellow"/></g>`,
      { on: 'wall', of: 'school office', spots: [[346, 40], [346, 100]], wide: 66, tall: 54 },
      { on: 'ceiling', of: 'school office', spots: [[100, 0], [304, 0]], wide: 80, tall: 74, scale: 0.8 },
      { on: 'floor', line: [2, 122, 222], gap: 3 },
      { on: 'floor', line: [278, 398, 222], gap: 3 },
      `<path d="M134 176h132v46H134z" fill="wood-"/><path d="M142 182h116v34H142z" fill="wood"/><g part="deskstar"><path d="M200 186l4 8 8.600 1.200-6.300 6 1.500 8.600-7.800-4-7.800 4 1.500-8.600-6.300-6 8.600-1.200z" fill="d"/></g><rect x="126" y="170" width="148" height="8" rx="2" fill="wood"/><path d="M126 175h148v1a2 2 0 0 1-2 2H128a2 2 0 0 1-2-2z" fill="wood--"/>`,
      { on: 'top', of: 'school office', line: [128, 272, 170], tall: 52 },
      `<path d="M20 250l-4 44M120 250l4 44M150 250l-4 44M250 250l4 44M280 250l-4 44M380 250l4 44" stroke="slate" stroke-width="4.500" stroke-linecap="round"/><g fill="d-"><path d="M16 248h108v13H16zM146 248h108v13H146zM276 248h108v13H276z"/></g><g each="trays" fill="slate"><rect x="54" y="252" width="32" height="6" rx="2"/><rect x="184" y="252" width="32" height="6" rx="2"/><rect x="314" y="252" width="32" height="6" rx="2"/></g><g fill="d"><rect x="8" y="242" width="124" height="8" rx="3"/><rect x="138" y="242" width="124" height="8" rx="3"/><rect x="268" y="242" width="124" height="8" rx="3"/></g>`,
      { on: 'top', of: 'school office', line: [10, 130, 243], tall: 50 },
      { on: 'top', of: 'school office', line: [140, 260, 243], tall: 50 },
      { on: 'top', of: 'school office', line: [270, 390, 243], tall: 50 },
      { on: 'floor', line: [4, 396, 298], tall: 60, many: 6, gap: 8, scale: 0.88 },
    ],
  },
};
