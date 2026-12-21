const groves = [
  [8, 334, 1.55],
  [99, 332, 1.3],
  [166, 345, 1.85],
  [254, 334, 1.12],
  [313, 339, 1.49],
  [393, 335, 0.92],
  [457, 329, 1.2],
  [513, 330, 0.8],
  [1080, 333, 0.84],
  [1156, 335, 1.38],
  [1234, 334, 0.98],
  [1300, 340, 1.7],
  [1390, 339, 1.22],
  [1480, 337, 1.98],
  [1570, 350, 1.4],
] as const
const foliage = ['#488d76', '#7ca969', '#286f66', '#dfa84c', '#4b9370']
const windows = [0, 1, 2, 3, 4, 5, 6]

function Wing({ right = false }: { right?: boolean }) {
  return (
    <g transform={right ? 'translate(1600 0) scale(-1 1)' : undefined}>
      <path fill="#fff1ce" d="M504 206H763V320H504Z" />
      <path fill="#dbad78" d="M503 209H760V218H503ZM498 309H764V324H498Z" />
      <path fill="#c96a42" d="M520 175H749L770 205H490Z" />
      <path fill="#f49559" d="M520 175H750V181H515Z" />
      <path stroke="#863f2f" strokeWidth="5" d="M489 206H760" />
      {[226, 271].map((y) => (
        <g key={y}>
          {windows.map((i) => (
            <use key={i} href="#school-window" x={520 + i * 33} y={y} />
          ))}
          <path fill="#d99462" d={`M500 ${y + 30}h256v4H500Z`} />
        </g>
      ))}
      <path fill="#ecbb82" d="M698 210h45v113h-45z" />
      <path fill="#fff5da" d="M695 213h4v96h-4z" />
      <path
        fill="#28695e"
        d="M475 324q3-16 18-12 8-23 28-13 22-8 30 10 31-10 43 6 11-25 31-14 13-20 35-1 25-12 31 10 30-5 35 15Z"
      />
      <path
        fill="#68a362"
        d="M505 324q6-18 25-8 21-16 33 0 14-10 22 0 19-3 19 8M637 324q7-11 21-10 15-8 24 2 20-6 24 8"
      />
    </g>
  )
}

export function Landscape() {
  return (
    <div className="campus-land" aria-hidden="true">
      <svg
        viewBox="0 0 1600 440"
        preserveAspectRatio="xMidYMax slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <g id="school-window">
            <path fill="#386570" d="M0 0h18v25H0Z" />
            <path fill="#669797" d="M0 22 18 6v19H0Z" />

            <path stroke="#ffefcb" strokeWidth="2" d="M9 0v25M0 8h18" />
            <path fill="#f9d5a2" d="M-2 25h22v3H-2Z" />
          </g>
          <g id="school-tree">
            <path
              fill="currentColor"
              d="M-3-18C-52-12-64-52-49-77C-57-102-38-109-32-125C-23-162 9-158 21-136C47-129 38-111 50-94C68-77 51-61 57-49Q56-12-3-18"
            />
            <path
              fill="#134b47"
              opacity=".27"
              d="M-4-18Q-50-12-54-54Q-37-32-22-56Q-4-47 4-71Q29-63 31-108Q54-106 50-94Q66-80 55-62Q66-20-4-18"
            />
            <path
              d="M-2 1L1-110M1-61L-23-91M0-42L34-80"
              fill="none"
              stroke="#214b45"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              fill="none"
              stroke="#ffebae"
              strokeWidth="3"
              opacity=".42"
              strokeLinecap="round"
              d="m-24-119 5 5m-11 3 4 4m34-24 3 6m5 3 3 5m-54 38 3 5m6 3 4 4"
            />
          </g>
          <g id="campus-cloud" fill="#fffef7">
            <path d="M0 42Q14 22 40 29Q58-13 93 11Q107-5 132 12L146 29Q177 19 200 42Z" />
          </g>
          <g id="daisy">
            <path stroke="#678a43" strokeWidth="2" d="M0 14V1m0 9 7-5" />
            <path fill="#fff9dd" d="M0-3Q5-8 5-2Q12-1 5 3Q6 9 0 5Q-6 9-4 2Q-11-2-4-3Q-6-9 0-3" />
            <circle r="2.6" fill="#ffc553" />
          </g>
          <pattern id="field" width="87" height="49" patternUnits="userSpaceOnUse">
            <path
              stroke="#f4df88"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity=".68"
              d="M9 31l-3-4m8 4 2-5m45-13 2-3m3 3 3-3"
            />
          </pattern>
        </defs>

        <circle cx="997" cy="106" r="63" fill="#f8c05a" className="day" />
        <g className="night" fill="#fff2bc">
          <path d="M1000 46A60 60 0 1 0 1052 129A65 65 0 0 1 1000 46" />
          {[230, 430, 630, 742, 897, 1107, 1217, 1332].map((x) => (
            <path
              key={x}
              transform={`translate(${x} ${((x * 9) % 120) + 8})`}
              d="M0-7 2-1 6 0 1 2 0 7-1 1-6 0-2-1Z"
            />
          ))}
        </g>
        <g className="daylight">
          <g opacity=".9">
            <use href="#campus-cloud" x="192" y="51" />
            <use href="#campus-cloud" transform="translate(1145 16) scale(1.3)" />
            <use href="#campus-cloud" transform="translate(875 104) scale(.72)" />
            <use href="#campus-cloud" transform="translate(456 103) scale(.54)" />
          </g>
          <path
            fill="#c1dcd1"
            d="M0 181Q155 103 281 162Q399 88 624 182Q701 127 866 187Q1044 87 1146 145Q1200 82 1306 123Q1444 73 1600 147V330H0Z"
          />
          <path
            fill="#93c4b1"
            d="M0 133Q100 108 274 206Q396 140 622 239L976 258Q1110 151 1255 187Q1470 92 1600 163V348H0Z"
          />
          <path
            fill="#72ad91"
            d="M0 173Q202 140 491 276Q808 178 1074 259Q1440 113 1600 195V331H0Z"
          />
          <path fill="#9fc367" d="M0 295Q852 335 1600 293V440H0Z" />
          <path fill="#c7d979" d="M155 336Q650 302 1465 352L1560 413H115Z" />
          <Wing />
          <Wing right />
          <path fill="#a8563b" d="M687 208 800 139 913 208Z" />
          <path fill="#fff1cf" d="M704 210 800 147 896 210V324H704Z" />
          <path fill="#e6b883" d="M706 208H894V221H706ZM742 217H858V324H742Z" />
          <path fill="#b96842" d="M695 206H905V214H695Z" />
          {[714, 866].map((x) => (
            <g key={x}>
              <use href="#school-window" x={x} y="232" />
              <use href="#school-window" x={x} y="272" />
            </g>
          ))}
          <path fill="#ffeac3" d="M751 121h98v202h-98Z" />
          <path fill="#e6ac74" d="M751 123h98v12h-98ZM838 129h11v191h-11Z" />
          <path fill="#df7645" d="M740 121 800 70 860 121Z" />
          <path fill="#a34732" d="M800 70 860 121H827Z" />
          <path stroke="#8f4935" strokeWidth="6" d="M738 122H862" />
          <path stroke="#426264" strokeWidth="3" d="M800 72V20" />
          <path fill="#ed7640" d="M801 20Q820 12 847 29L823 34Q816 28 801 35Z" />
          <circle fill="#fff9e3" stroke="#c78552" strokeWidth="5" cx="800" cy="171" r="28" />
          <path
            stroke="#234e4a"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            d="M788 161 800 171 813 157"
          />
          <path stroke="#234e4a" strokeWidth="3" d="M800 147v5m0 38v5m-24-24h5m38 0h5" />
          <path fill="#b15939" d="M739 211H861L871 227H729Z" />
          <path fill="#c98755" d="M739 227H861V236H739Z" />
          <path fill="#27565a" d="M770 321V274a30 30 0 0 1 60 0v47Z" />
          <path fill="#43747b" d="M777 317V275h46v42Z" />
          <path stroke="#f9d297" strokeWidth="3" d="M800 245v72m-30-42h60" />
          <path stroke="#fff2cb" strokeWidth="12" d="M748 228v94m104 0v-94" />
          <path stroke="#b38b68" strokeWidth="7" d="M734 318h132m-140 8h148" />
          <path fill="#ffdda0" d="M726 329H874L1082 440H518Z" />
          <path fill="#fff0c4" d="M740 329H842L944 440H589Z" />
          <path
            fill="#dcac78"
            d="M722 345H882L881 347H715ZM673 382H952L960 385H666ZM583 427H1028L1039 430H577Z"
          />
          {groves.map(([x, y, s], i) => (
            <g key={x}>
              <ellipse cx={x} cy={y} rx={s * 69} ry="6" fill="#508755" opacity=".55" />
              <use
                href="#school-tree"
                transform={`translate(${x} ${y}) scale(${s})`}
                color={foliage[i % 5]}
              />
            </g>
          ))}
          <path
            fill="#689e59"
            d="M0 325Q310 312 667 348Q568 395 473 440H0ZM1600 331Q1357 308 927 358L1100 440H1600Z"
          />
          <path
            fill="#94b854"
            d="M0 370Q321 302 638 363L455 440H0ZM1600 328Q1344 322 977 382L1127 440H1600Z"
          />
          {[0, 1].map((i) => (
            <g key={i} transform={i ? 'translate(1600 0) scale(-1 1)' : undefined}>
              <path
                fill="#296653"
                d="M0 248Q84 209 108 315Q178 272 215 333Q300 309 315 369Q365 328 410 396Q476 348 550 440H0Z"
              />
              <path
                fill="#477f50"
                d="M0 325Q83 277 110 370Q180 338 230 397Q290 369 327 419Q395 391 411 440H0Z"
              />
              <path fill="url(#field)" d="M0 307 620 375 488 440H0Z" />
              {[80, 115, 143, 298, 322, 368, 456, 472, 504, 550, 583, 622].map((x) => (
                <use key={x} href="#daisy" x={x} y={370 + ((x * 13) % 54)} />
              ))}
              <path
                stroke="#264e47"
                strokeWidth="14"
                fill="none"
                d="M11 438Q15 213 24 154L94 84M20 230 86 186 133 115"
              />
              <path
                fill="#155b50"
                d="M0 19Q64 1 91 29Q195 10 218 90Q181 128 136 116Q114 160 35 138Q31 179 0 187Z"
              />
              <path
                fill="#38836a"
                d="M0 19Q52 1 91 29Q183 8 218 90Q175 73 149 88Q114 60 82 103Q54 77 0 108Z"
              />
            </g>
          ))}
        </g>
        <g className="night" fill="#ffdc8d">
          {[226, 271].flatMap((y) =>
            [553, 586, 619, 652, 714, 866, 930, 963, 996, 1029].map((x) => (
              <path
                key={x + '-' + y}
                d={`M${x} ${y}h8v7h-8z m10 0h8v7h-8z m0 9h8v16h-8z m-10 0h8v16h-8z`}
              />
            )),
          )}
        </g>
        <g fill="none" stroke="var(--foreground)" strokeWidth="3" strokeLinecap="round">
          <path d="M1084 77q12-4 16 6q0-11 13-15m-1-23q7-5 11 1q0-7 8-12m-181-4q8-2 11 6q1-9 11-11" />
        </g>
        <path
          stroke="var(--primary)"
          strokeWidth="2.2"
          strokeDasharray="6 8"
          strokeLinecap="round"
          opacity=".63"
          fill="none"
          d="M307 132C396 40 519 197 571 98C600 43 512 54 542 95Q580 131 656 57"
        />
        <g className="campus-flight">
          <path fill="#1d8b81" d="M625 44 713 18 675 79 659 56Z" />
          <path fill="#134e57" d="M652 56 652 77 668 61 713 18Z" />
          <path fill="#5cba9d" d="M625 44 713 18 652 56Z" />
          <path fill="#ffe7b7" d="M652 56 713 18 660 59 652 77Z" />
        </g>
      </svg>
    </div>
  )
}
