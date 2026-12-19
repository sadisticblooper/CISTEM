import { phenotypeOf } from './genetics.js';

export function dragon({ genotype: g, mutation: m, mask = 1 }) {
  const p = phenotypeOf(g, m);
  const [skin, shade, ink, light] =
    g.color === 'bb'
      ? ['#73da95', '#29ad83', '#164644', '#c6ffac']
      : g.color === 'BB'
        ? ['#529ce9', '#3969b8', '#1c356c', '#dceaff']
        : ['#63ccff', '#388bdf', '#193666', '#c8f7ff'];

  const tones = ['#ff8641', '#72ede0', '#b2ec65', '#f7c2de', '#bcabff', '#ffbd62'];
  const palette = tones.filter((_, i) => mask & (1 << i));
  const accent = palette[0];
  const trim = palette[palette.length - 1];
  const crest = [
    'M134 63Q120 43 141 17Q141 37 155 37L168 12Q190 36 177 65Z',
    'M134 61Q109 27 134 34Q149 32 146 14Q178 29 181 60Z',
    'M142 60Q110 45 125 27Q150 29 152 47Q154 18 183 15Q190 41 163 56Z',
    'M124 60Q107 36 132 37Q125 13 153 29Q176 9 179 36Q202 44 180 63Z',
    'M135 61L127 24L150 40L166 11L180 51L187 63Z',
    'M131 64L118 38L134 25L150 36L163 18L181 29L185 64Z',
  ][Math.floor(Math.log2(mask))];
  const eye = (x, y, r = 1) => `<g transform="translate(${x} ${y}) scale(${r})"><g class="blink">
    <ellipse rx="13" ry="17" fill="white"/><ellipse cx="3" cy="1" rx="10" ry="14" fill="#17283f" stroke="none"/>
    <path d="M-4 7Q3 12 10 6Q4 19-4 7" stroke="none" fill="${accent}"/><circle cx="0" cy="-5" r="4" fill="white" stroke="none"/>
    <circle cx="7" cy="2" r="2" fill="white" stroke="none"/></g></g>`;
  const spots = [
    [117, 92],
    [130, 81],
    [111, 106],
    [155, 77],
    [179, 77],
    [102, 172],
    [94, 188],
    [83, 180],
  ];
  const scale = { LL: 1, Ll: 0.93, ll: 0.82 }[g.size];
  return `<svg class="dragon" viewBox="0 0 290 255" role="img" aria-label="${Object.keys(g)
    .map((k) => p[k])
    .join(', ')}${m ? ', rare variant' : ''}">
    <ellipse cx="134" cy="233" rx="98" ry="10" fill="#25493b" opacity=".19"/>
    <g transform="translate(140 233) scale(${scale}) translate(-140 -233)" stroke="${ink}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="${skin}">
    <path d="M109 189Q44 237 22 157Q-1 248 126 226Z" fill="${shade}"/>
    ${p.dominant.tail ? `<path fill="${accent}" d="M18 178L7 144L23 151L32 132L37 163Z M45 192L51 172L63 196Z${g.tail === 'TT' ? ' M65 196L73 175L82 194Z' : ''}"/>` : ''}
    ${
      p.dominant.wings
        ? `<g class="wing"><g transform="translate(111 173) scale(${g.wings === 'WW' ? 1 : 0.76}) translate(-111 -173)">
      <path fill="${accent}" d="M119 175Q93 79 9 78Q42 101 18 127Q55 115 49 153Q76 138 84 177Z"/>
      <path d="M18 127Q42 93 105 157Q61 117 49 153M9 78Q71 85 111 168" fill="none" stroke-width="2.5"/></g></g>`
        : ''
    }
    <path d="M124 121C88 149 63 211 105 225Q203 249 195 191Q193 144 171 131Z"/>
    <path fill="#fff0be" d="M163 145Q121 163 141 224Q191 236 193 201Q193 167 174 147Z"/>
    <path d="M144 176Q166 186 187 178M138 194Q168 206 192 196M140 212Q167 221 189 212" fill="none" stroke="#e6ba80" stroke-width="2"/>
    <path d="M178 187Q208 188 208 222Q205 236 168 230Q158 226 167 211" fill="${shade}"/>
    <path d="M123 168Q150 209 161 188Q165 178 149 165M113 196Q144 198 140 227Q138 237 96 232Q73 230 90 202"/>
    <path stroke-width="2.5" d="M115 232q-2-8 4-10M129 232q-1-8 3-9M194 231q-2-8 3-10"/>
    ${
      palette.length > 1
        ? `<path d="M109 148Q163 172 194 149L198 161Q163 184 105 159Z" fill="${trim}"/>
    ${palette.map((tone, i) => `<circle cx="${155 + (i - (palette.length - 1) / 2) * 12}" cy="167" r="6" stroke-width="2" fill="${tone}"/>`).join('')}`
        : ''
    }
    ${m?.id === 'gold' ? '<path fill="#ffcb38" d="M96 181l8-9 8 9-8 9Z M110 197l8-9 8 9-8 9Z M95 209l6-7 6 7-6 7Z"/>' : ''}
    <g class="head">
    <path d="M190 86Q213 49 234 54Q229 94 199 102" fill="${shade}"/>
    ${p.dominant.horns ? `<g fill="#ffe092"><path d="M114 78Q90 70 91 ${g.horns === 'HH' ? 20 : 39}Q104 52 137 57Z"/><path d="M187 61Q214 48 215 ${g.horns === 'HH' ? 17 : 36}Q224 69 204 83Z"/></g>` : ''}
    ${m?.id === 'crown' ? '' : `<path fill="${trim}" d="${crest}"/>`}
    <path d="M105 82C120 42 204 40 221 88Q226 99 224 110C253 114 243 155 205 159C188 164 121 165 103 136Q86 117 105 82Z"/>
    <path fill="${shade}" stroke="none" d="M98 106Q111 157 218 153C149 177 88 146 98 106"/>
    <path d="M108 89Q81 63 60 71Q63 97 94 109L81 116Q96 126 113 109"/>
    <path d="M74 81Q92 85 101 101Q81 95 74 81" fill="${accent}" stroke="none"/>
    <path d="M133 72Q149 62 165 63" fill="none" stroke="${light}" stroke-width="6"/>
    ${eye(151, 106)}${eye(206, 101, 0.86)}${m?.id === 'eyes' ? eye(178, 78, 0.64) : ''}
    <path fill="#fff0be" d="M171 132Q179 110 219 112C254 112 246 153 205 159Q166 163 153 140"/>
    <path d="M174 137Q187 144 196 135Q214 142 234 132M208 122l2 2M227 121l2 2" fill="none"/>
    <path fill="white" stroke-width="2" d="M179 139l5 8 4-7Z"/>
    <ellipse cx="137" cy="130" rx="12" ry="5" fill="#ff9788" stroke="none"/>
    ${m?.id === 'crown' ? `<path fill="#ffd14b" d="M135 58L127 24L149 37L161 12L176 36L194 22L189 56Z"/><path fill="#fa5c56" d="M155 45l6-8 6 8-6 8Z"/>` : ''}
    <g class="puff" stroke-width="2.5">${
      p.dominant.breath
        ? `<path fill="#ff7138" stroke="#a93e26" d="M248 138Q246 126 258 122L257 129Q269 125 276 108Q291 151 251 145Z"/><path fill="#ffe374" stroke="none" d="M250 141L271 129Q266 145 250 141"/>`
        : `<g fill="#cafaff" stroke="#288ab4"><circle cx="253" cy="138" r="5"/><circle cx="270" cy="118" r="10"/><circle cx="254" cy="101" r="4"/><circle cx="267" cy="115" r="3" fill="white" stroke="none"/></g>`
    }</g></g>
    ${!p.dominant.spots ? '' : spots.map(([x, y], i) => (g.spots === 'Ss' && [1, 4, 7].includes(i) ? '' : `<circle cx="${x}" cy="${y}" r="${i % 2 ? 4 : 6}" fill="${ink}" opacity=".43" stroke="none"/>`)).join('')}
    ${m?.id === 'stars' ? '<path d="M173 183L176 190L184 191L178 197L180 205L173 201L166 205L168 197L162 191L170 190Z" fill="#ffed65" stroke-width="1.5"/>' : ''}
    </g></svg>`;
}
