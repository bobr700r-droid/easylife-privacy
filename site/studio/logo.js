/* Animace log – ukázka studia EasyForLife. Skutečná loga EasyForLife a Lukáš Ochrana (luksafoto.cz),
   pět animací (kresba tahů, sestavení, světelný přeliv, clona, částice), vše se kreslí v prohlížeči bez knihoven. */
(function () {
  'use strict';
  if (window.EFLLogo) { window.EFLLogo.init(); return; }
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var FAM = "'Bricolage Grotesque', system-ui, -apple-system, 'Segoe UI', sans-serif";
  // logo Lukáš Ochrana – fotograf & kameraman: značka + nápis rozdělený po písmenech (z luksafoto-logo.svg)
  var LF = {"vb":[523.6,100],"mt":[4,5,0.9],"mark":[{"d":"M8.5 6.5L19.5 6.5L19.5 82.5L59.5 82.5L59.5 93.5L8.5 93.5Z","c":"#2a2724"},{"d":"M44.5 6.5L93.5 6.5L93.5 55.5L82.5 55.5L82.5 17.5L44.5 17.5Z","c":"#2a2724"},{"d":"M33.59 51a17.41 17.41 0 1 0 34.82 0a17.41 17.41 0 1 0 -34.82 0ZM40.41 51a10.59 10.59 0 1 0 21.18 0a10.59 10.59 0 1 0 -21.18 0Z","c":"#2a2724"},{"d":"M25 28a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z","c":"#d8432c"}],"word":[{"d":"M117.32 61V20.08H126.91V61ZM119.09 61V52.87H143.18V61Z","b":[117.32,20.08,143.18,61.0]},{"d":"M155.03 61.86Q149.5 61.86 146.78 58.04Q144.06 54.22 144.06 46.36V28.34H153.67V45.77Q153.67 49.97 154.88 51.82Q156.08 53.68 158.48 53.68Q160.02 53.68 161.24 52.89Q162.46 52.11 163.34 50.58Q164.23 49.05 164.69 46.81Q165.15 44.57 165.16 41.62V28.34H174.75V46.77L174.75 61H166.76L166.77 49.27H166.01Q165.41 53.68 164.06 56.46Q162.71 59.25 160.49 60.55Q158.27 61.86 155.03 61.86Z","b":[144.06,28.34,174.75,61.86]},{"d":"M178.92 61V17.2H188.3V40.9Q190.35 39.73 191.97 38.26Q193.6 36.79 194.84 35.14Q196.08 33.48 196.96 31.76Q197.83 30.03 198.4 28.33H209.38Q208.64 30.76 207.28 33.1Q205.93 35.44 203.97 37.46Q202.01 39.48 199.41 41.02Q196.82 42.56 193.63 43.38V44.11Q197.7 43.44 200.31 44.07Q202.92 44.71 204.49 46.23Q206.05 47.76 206.92 49.91Q207.78 52.05 208.33 54.42L209.75 61H199.36L198.66 56.56Q198.2 54.1 197.53 52.14Q196.86 50.19 195.41 49.04Q193.96 47.89 191.11 47.88L188.3 47.88V61Z","b":[178.92,17.2,209.75,61.0]},{"d":"M219.9 61.86Q217.32 61.86 215.14 60.91Q212.96 59.95 211.65 57.95Q210.33 55.95 210.33 52.8Q210.33 49.9 211.45 48.04Q212.57 46.18 214.57 45.06Q216.58 43.93 219.17 43.28Q221.77 42.64 224.68 42.16Q227.36 41.66 228.82 41.33Q230.29 40.99 230.89 40.44Q231.49 39.89 231.49 38.87Q231.49 37.07 230.18 36Q228.88 34.93 226.49 34.93Q224.95 34.93 223.52 35.49Q222.08 36.05 221.13 37.32Q220.17 38.58 220 40.71L211.49 39.29Q211.77 35.97 213.12 33.7Q214.47 31.43 216.61 30.06Q218.76 28.69 221.38 28.08Q224 27.47 226.79 27.47Q231.6 27.47 234.71 29.16Q237.82 30.86 239.34 34.19Q240.86 37.52 240.86 42.48V48.08Q240.86 50.21 240.9 52.38Q240.94 54.55 241.01 56.7Q241.07 58.85 241.17 61H232.79Q232.7 59.04 232.61 56.85Q232.53 54.66 232.49 52.27H231.77Q231.26 54.92 229.65 57.1Q228.04 59.29 225.57 60.58Q223.09 61.86 219.9 61.86ZM223.93 54.91Q225.07 54.91 226.3 54.48Q227.53 54.05 228.64 53.16Q229.76 52.27 230.54 50.83Q231.33 49.38 231.56 47.38L231.51 44.44L233.05 44.43Q232.27 45.23 230.98 45.71Q229.69 46.18 228.19 46.45Q226.7 46.72 225.21 47.01Q223.72 47.29 222.49 47.77Q221.26 48.24 220.52 49.04Q219.78 49.85 219.78 51.26Q219.78 52.98 220.96 53.94Q222.14 54.91 223.93 54.91ZM230.08 24.92H222.08L226.19 15.95H236.36Z","b":[210.33,15.95,241.17,61.86]},{"d":"M258.47 61.86Q255.19 61.86 252.45 61.23Q249.71 60.6 247.69 59.29Q245.68 57.98 244.54 55.93Q243.4 53.87 243.33 51.05L251.22 49.35Q251.43 51.09 252.37 52.37Q253.31 53.65 254.94 54.31Q256.58 54.97 258.91 54.97Q261.23 54.97 262.69 54.23Q264.14 53.5 264.14 51.96Q264.14 50.99 263.47 50.4Q262.8 49.8 261.33 49.33Q259.85 48.85 257.4 48.31Q254.63 47.65 252.16 46.92Q249.69 46.19 247.78 45.07Q245.87 43.96 244.79 42.23Q243.71 40.49 243.71 37.88Q243.71 34.66 245.44 32.34Q247.16 30.02 250.33 28.75Q253.51 27.47 257.82 27.47Q261.71 27.47 264.89 28.6Q268.07 29.74 270.01 32.11Q271.94 34.47 271.99 38.18L263.99 39.75Q263.99 38.07 263.17 36.87Q262.35 35.67 260.93 35.05Q259.5 34.44 257.54 34.44Q255.21 34.44 253.92 35.25Q252.64 36.06 252.64 37.36Q252.64 38.4 253.46 39.08Q254.28 39.77 255.91 40.23Q257.53 40.69 259.91 41.22Q262.17 41.67 264.49 42.33Q266.81 42.99 268.77 44.1Q270.73 45.21 271.92 47.02Q273.11 48.83 273.11 51.64Q273.11 54.77 271.41 57.08Q269.7 59.39 266.45 60.62Q263.19 61.86 258.47 61.86ZM247.67 14.25 257.62 18.58 267.56 14.25V21.13L257.62 25.47L247.67 21.13Z","b":[243.33,14.25,273.11,61.86]},{"d":"M305.2 61.86Q300.81 61.86 297.3 60.49Q293.8 59.11 291.33 56.44Q288.87 53.76 287.57 49.81Q286.26 45.86 286.26 40.73Q286.26 33.43 288.72 28.68Q291.18 23.94 295.55 21.58Q299.92 19.22 305.55 19.22Q309.89 19.22 313.38 20.57Q316.86 21.92 319.33 24.6Q321.8 27.27 323.12 31.27Q324.43 35.27 324.43 40.51Q324.43 45.81 323.07 49.82Q321.71 53.82 319.17 56.5Q316.64 59.17 313.09 60.52Q309.54 61.86 305.2 61.86ZM305.52 54.11Q308.53 54.11 310.54 52.62Q312.55 51.13 313.56 48.21Q314.58 45.28 314.58 40.97Q314.58 36.42 313.51 33.34Q312.44 30.26 310.38 28.67Q308.31 27.08 305.26 27.08Q302.33 27.08 300.29 28.61Q298.25 30.13 297.2 33.13Q296.15 36.13 296.15 40.53Q296.15 43.86 296.75 46.41Q297.35 48.96 298.53 50.67Q299.71 52.37 301.47 53.24Q303.22 54.11 305.52 54.11Z","b":[286.26,19.22,324.43,61.86]},{"d":"M343.22 61.86Q338.93 61.86 335.77 60.59Q332.61 59.32 330.56 57.03Q328.51 54.74 327.5 51.68Q326.49 48.62 326.49 45.05Q326.49 41.38 327.5 38.22Q328.51 35.06 330.55 32.62Q332.59 30.18 335.7 28.83Q338.81 27.47 343 27.47Q347.7 27.47 350.77 29.14Q353.85 30.82 355.38 33.58Q356.9 36.34 356.89 39.71L348.35 41.33Q348.34 39.17 347.62 37.75Q346.91 36.32 345.64 35.63Q344.37 34.94 342.7 34.94Q341.14 34.94 339.93 35.54Q338.72 36.14 337.88 37.35Q337.05 38.57 336.6 40.37Q336.16 42.17 336.16 44.6Q336.16 47.86 336.96 50.13Q337.77 52.4 339.37 53.57Q340.97 54.74 343.34 54.74Q345.72 54.74 347.03 53.67Q348.34 52.6 348.86 50.97Q349.37 49.35 349.29 47.7L357.93 48.73Q358.03 51.31 357.24 53.68Q356.44 56.05 354.64 57.9Q352.84 59.75 350.02 60.81Q347.19 61.86 343.22 61.86Z","b":[326.49,27.47,358.03,61.86]},{"d":"M360.08 61V42.5L360.07 17.22H369.67V26.25Q369.67 27.52 369.54 29.32Q369.41 31.12 369.16 33.11Q368.91 35.1 368.66 37Q368.41 38.89 368.17 40.39H369.09Q369.77 36.06 371.13 33.19Q372.48 30.32 374.75 28.9Q377.02 27.47 380.33 27.47Q385.81 27.47 388.48 31.34Q391.16 35.21 391.16 43.11V61H381.55V44Q381.55 39.74 380.36 37.71Q379.17 35.68 376.63 35.68Q374.48 35.68 372.93 37.14Q371.39 38.6 370.53 41.44Q369.68 44.28 369.66 48.42V61Z","b":[360.07,17.22,391.16,61.0]},{"d":"M394.92 61V44.35L394.91 28.34H403.04L403.03 40.66H403.85Q404.26 35.85 405.39 32.99Q406.53 30.13 408.43 28.86Q410.33 27.59 412.94 27.59Q413.8 27.59 414.75 27.79Q415.7 27.98 416.73 28.43L416.29 38.87Q415.1 38.23 413.89 37.94Q412.68 37.65 411.65 37.65Q409.46 37.65 407.91 38.76Q406.35 39.87 405.49 42.04Q404.63 44.21 404.49 47.37V61Z","b":[394.91,27.59,416.73,61.0]},{"d":"M426.09 61.86Q423.51 61.86 421.34 60.91Q419.16 59.95 417.84 57.95Q416.53 55.95 416.53 52.8Q416.53 49.9 417.65 48.04Q418.77 46.18 420.77 45.06Q422.78 43.93 425.37 43.28Q427.96 42.64 430.87 42.16Q433.56 41.66 435.02 41.33Q436.48 40.99 437.08 40.44Q437.68 39.89 437.68 38.87Q437.68 37.07 436.38 36Q435.07 34.93 432.69 34.93Q431.14 34.93 429.71 35.49Q428.28 36.05 427.33 37.32Q426.37 38.58 426.2 40.71L417.69 39.29Q417.97 35.97 419.32 33.7Q420.67 31.43 422.81 30.06Q424.95 28.69 427.58 28.08Q430.2 27.47 432.99 27.47Q437.8 27.47 440.91 29.16Q444.02 30.86 445.54 34.19Q447.06 37.52 447.06 42.48V48.08Q447.06 50.21 447.1 52.38Q447.14 54.55 447.2 56.7Q447.27 58.85 447.37 61H438.98Q438.9 59.04 438.81 56.85Q438.72 54.66 438.69 52.27H437.97Q437.46 54.92 435.85 57.1Q434.24 59.29 431.76 60.58Q429.29 61.86 426.09 61.86ZM430.13 54.91Q431.27 54.91 432.5 54.48Q433.73 54.05 434.84 53.16Q435.95 52.27 436.74 50.83Q437.53 49.38 437.76 47.38L437.71 44.44L439.25 44.43Q438.47 45.23 437.18 45.71Q435.89 46.18 434.39 46.45Q432.9 46.72 431.41 47.01Q429.92 47.29 428.69 47.77Q427.46 48.24 426.72 49.04Q425.97 49.85 425.97 51.26Q425.97 52.98 427.16 53.94Q428.34 54.91 430.13 54.91Z","b":[416.53,27.47,447.37,61.86]},{"d":"M450.9 61V42.17L450.9 28.34H458.88L458.85 40.26H459.66Q460.21 35.93 461.56 33.1Q462.91 30.27 465.21 28.87Q467.51 27.47 470.87 27.47Q476.37 27.47 479.17 31.22Q481.98 34.97 481.98 42.74V61H472.37V43.87Q472.37 39.65 471.13 37.64Q469.89 35.64 467.32 35.64Q465.17 35.64 463.64 37.05Q462.11 38.46 461.3 41.25Q460.49 44.03 460.48 48.22V61Z","b":[450.9,27.47,481.98,61.0]},{"d":"M493.98 61.86Q491.4 61.86 489.22 60.91Q487.05 59.95 485.73 57.95Q484.41 55.95 484.41 52.8Q484.41 49.9 485.53 48.04Q486.66 46.18 488.66 45.06Q490.66 43.93 493.26 43.28Q495.85 42.64 498.76 42.16Q501.44 41.66 502.91 41.33Q504.37 40.99 504.97 40.44Q505.57 39.89 505.57 38.87Q505.57 37.07 504.27 36Q502.96 34.93 500.58 34.93Q499.03 34.93 497.6 35.49Q496.17 36.05 495.21 37.32Q494.26 38.58 494.08 40.71L485.57 39.29Q485.86 35.97 487.2 33.7Q488.55 31.43 490.7 30.06Q492.84 28.69 495.46 28.08Q498.09 27.47 500.87 27.47Q505.69 27.47 508.8 29.16Q511.91 30.86 513.43 34.19Q514.94 37.52 514.94 42.48V48.08Q514.95 50.21 514.99 52.38Q515.02 54.55 515.09 56.7Q515.15 58.85 515.25 61H506.87Q506.78 59.04 506.7 56.85Q506.61 54.66 506.57 52.27H505.86Q505.35 54.92 503.74 57.1Q502.13 59.29 499.65 60.58Q497.17 61.86 493.98 61.86ZM498.01 54.91Q499.15 54.91 500.38 54.48Q501.62 54.05 502.73 53.16Q503.84 52.27 504.63 50.83Q505.42 49.38 505.64 47.38L505.6 44.44L507.13 44.43Q506.36 45.23 505.06 45.71Q503.77 46.18 502.28 46.45Q500.79 46.72 499.3 47.01Q497.81 47.29 496.58 47.77Q495.35 48.24 494.6 49.04Q493.86 49.85 493.86 51.26Q493.86 52.98 495.04 53.94Q496.23 54.91 498.01 54.91Z","b":[484.41,27.47,515.25,61.86]}],"wc":"#2a2724","sub":[{"d":"M117.86 86V77.95H122.86V78.89H119.01V81.5H122.23V82.42H119.01V86Z","b":[117.86,77.95,122.86,86.0]},{"d":"M131.06 86.14Q129.92 86.14 129.06 85.61Q128.19 85.09 127.7 84.15Q127.22 83.21 127.22 81.97Q127.22 80.74 127.7 79.81Q128.19 78.87 129.06 78.34Q129.92 77.81 131.06 77.81Q132.21 77.81 133.08 78.34Q133.94 78.87 134.42 79.81Q134.9 80.74 134.9 81.97Q134.9 83.21 134.42 84.15Q133.94 85.09 133.08 85.61Q132.21 86.14 131.06 86.14ZM131.06 85.12Q131.86 85.12 132.46 84.74Q133.06 84.36 133.39 83.66Q133.72 82.95 133.72 81.97Q133.72 80.99 133.39 80.29Q133.06 79.59 132.46 79.22Q131.86 78.84 131.06 78.84Q130.26 78.84 129.66 79.22Q129.06 79.59 128.73 80.29Q128.39 80.99 128.39 81.97Q128.39 82.95 128.73 83.66Q129.06 84.36 129.66 84.74Q130.26 85.12 131.06 85.12Z","b":[127.22,77.81,134.9,86.14]},{"d":"M141.21 86V78.89H138.83V77.95H144.75V78.89H142.36V86Z","b":[138.83,77.95,144.75,86.0]},{"d":"M152.51 86.14Q151.37 86.14 150.51 85.61Q149.64 85.09 149.16 84.15Q148.67 83.21 148.67 81.97Q148.67 80.74 149.16 79.81Q149.64 78.87 150.51 78.34Q151.37 77.81 152.51 77.81Q153.66 77.81 154.53 78.34Q155.39 78.87 155.87 79.81Q156.35 80.74 156.35 81.97Q156.35 83.21 155.87 84.15Q155.39 85.09 154.53 85.61Q153.66 86.14 152.51 86.14ZM152.51 85.12Q153.31 85.12 153.91 84.74Q154.51 84.36 154.84 83.66Q155.17 82.95 155.17 81.97Q155.17 80.99 154.84 80.29Q154.51 79.59 153.91 79.22Q153.31 78.84 152.51 78.84Q151.71 78.84 151.11 79.22Q150.51 79.59 150.18 80.29Q149.84 80.99 149.84 81.97Q149.84 82.95 150.18 83.66Q150.51 84.36 151.11 84.74Q151.71 85.12 152.51 85.12Z","b":[148.67,77.81,156.35,86.14]},{"d":"M164.63 86.14Q163.5 86.14 162.65 85.62Q161.8 85.1 161.33 84.17Q160.85 83.24 160.85 82Q160.85 80.77 161.34 79.82Q161.82 78.88 162.7 78.34Q163.59 77.81 164.81 77.81Q166.19 77.81 167.1 78.47Q168.02 79.13 168.28 80.31H166.97Q166.81 79.64 166.25 79.26Q165.69 78.87 164.81 78.87Q163.95 78.87 163.33 79.25Q162.7 79.63 162.36 80.33Q162.03 81.03 162.03 82Q162.03 82.98 162.36 83.68Q162.7 84.38 163.31 84.75Q163.91 85.11 164.71 85.11Q165.92 85.11 166.54 84.41Q167.16 83.71 167.26 82.54H165.05V81.65H168.43V86H167.37L167.28 84.77Q167 85.21 166.64 85.52Q166.28 85.83 165.79 85.98Q165.3 86.14 164.63 86.14Z","b":[160.85,77.81,168.43,86.14]},{"d":"M173.38 86V77.95H176.11Q177.06 77.95 177.67 78.27Q178.28 78.59 178.58 79.13Q178.87 79.67 178.87 80.34Q178.87 80.99 178.57 81.53Q178.28 82.08 177.66 82.4Q177.04 82.73 176.07 82.73H174.53V86ZM174.53 81.86H176.03Q176.88 81.86 177.28 81.44Q177.69 81.02 177.69 80.37Q177.69 79.7 177.29 79.31Q176.9 78.92 176.02 78.92H174.53ZM177.61 86 175.88 82.42H177.15L178.95 86Z","b":[173.38,77.95,178.95,86.0]},{"d":"M183.24 86 186.2 77.95H187.46L190.41 86H189.18L186.82 79.34L184.45 86ZM184.58 84.01 184.9 83.09H188.69L189 84.01Z","b":[183.24,77.95,190.41,86.0]},{"d":"M194.98 86V77.95H199.99V78.89H196.13V81.5H199.36V82.42H196.13V86Z","b":[194.98,77.95,199.99,86.0]},{"d":"M213.39 86.14Q212.57 86.14 211.96 85.83Q211.35 85.53 211.02 84.97Q210.68 84.41 210.68 83.67Q210.68 83.09 210.91 82.61Q211.15 82.12 211.61 81.75Q212.07 81.38 212.75 81.15L213.15 81.02L213.71 81.76L213.28 81.9Q212.54 82.16 212.18 82.59Q211.82 83.02 211.82 83.61Q211.82 84.05 212.02 84.41Q212.22 84.76 212.59 84.96Q212.96 85.16 213.46 85.16Q214.1 85.16 214.59 84.88Q215.09 84.6 215.58 83.96Q215.8 83.67 216.04 83.28Q216.27 82.9 216.53 82.43L216.85 81.83H218.05L217.56 82.75Q217.27 83.31 216.98 83.77Q216.69 84.24 216.39 84.61Q215.75 85.4 215.03 85.77Q214.31 86.14 213.39 86.14ZM216.94 86 212.68 81.64Q212.15 81.1 211.93 80.65Q211.7 80.21 211.7 79.7Q211.7 79.17 211.96 78.74Q212.23 78.31 212.73 78.06Q213.23 77.81 213.93 77.81Q214.63 77.81 215.11 78.06Q215.6 78.31 215.86 78.74Q216.12 79.17 216.13 79.72H215Q214.99 79.23 214.68 78.97Q214.37 78.72 213.93 78.72Q213.4 78.72 213.11 79Q212.82 79.28 212.82 79.69Q212.82 80.03 213.01 80.37Q213.2 80.72 213.59 81.13L218.36 86Z","b":[210.68,77.81,218.36,86.14]},{"d":"M229.42 86V77.95H230.57V81.45L233.79 77.95H235.23L232.24 81.15L235.28 86H233.88L231.42 82.04L230.57 82.95V86Z","b":[229.42,77.95,235.28,86.0]},{"d":"M239.31 86 242.26 77.95H243.52L246.47 86H245.24L242.88 79.34L240.51 86ZM240.64 84.01 240.96 83.09H244.75L245.06 84.01Z","b":[239.31,77.95,246.47,86.0]},{"d":"M251.04 86V77.95H252.4L255.07 83.41L257.72 77.95H259.08V86H257.93V79.97L255.51 84.91H254.62L252.19 80V86Z","b":[251.04,77.95,259.08,86.0]},{"d":"M264.2 86V77.95H269.27V78.89H265.35V81.47H268.93V82.39H265.35V85.06H269.27V86Z","b":[264.2,77.95,269.27,86.0]},{"d":"M274.18 86V77.95H276.91Q277.86 77.95 278.47 78.27Q279.08 78.59 279.38 79.13Q279.67 79.67 279.67 80.34Q279.67 80.99 279.38 81.53Q279.08 82.08 278.46 82.4Q277.84 82.73 276.88 82.73H275.33V86ZM275.33 81.86H276.84Q277.69 81.86 278.09 81.44Q278.49 81.02 278.49 80.37Q278.49 79.7 278.1 79.31Q277.71 78.92 276.83 78.92H275.33ZM278.41 86 276.68 82.42H277.95L279.75 86Z","b":[274.18,77.95,279.75,86.0]},{"d":"M284.05 86 287.01 77.95H288.26L291.21 86H289.98L287.63 79.34L285.25 86ZM285.39 84.01 285.7 83.09H289.49L289.81 84.01Z","b":[284.05,77.95,291.21,86.0]},{"d":"M295.79 86V77.95H297.14L299.81 83.41L302.46 77.95H303.83V86H302.68V79.97L300.25 84.91H299.37L296.94 80V86Z","b":[295.79,77.95,303.83,86.0]},{"d":"M308.41 86 311.37 77.95H312.62L315.57 86H314.35L311.99 79.34L309.61 86ZM309.75 84.01 310.06 83.09H313.85L314.17 84.01Z","b":[308.41,77.95,315.57,86.0]},{"d":"M320.15 86V77.95H321.3L325.4 84.13V77.95H326.55V86H325.4L321.3 79.83V86Z","b":[320.15,77.95,326.55,86.0]}],"sc":"#6e6962"};
  var EF = [[2, 2, 13, 13, 4, '#2563eb'], [17, 2, 13, 13, 4, '#e8731c'], [2, 17, 13, 13, 4, '#0f9a62'], [17, 17, 13, 13, 6.5, '#8b46d9']];
  var FX = { kresba: 'Kresba tahů', sestaveni: 'Sestavení z dílů', preliv: 'Světelný přeliv', clona: 'Clona', castice: 'Z částic' };
  var DUR = { kresba: 2.7, sestaveni: 2.5, preliv: 2.6, clona: 2.5, castice: 2.8 }, HOLD = 1.7, OUT = .55, GAP = .3;
  var BG = { light: ['#f6f2ea', '#e9e2d4'], dark: ['#17150f', '#0b0a08'] };

  var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var eo = function (t) { t = cl(t); return 1 - Math.pow(1 - t, 3); };
  var eo5 = function (t) { t = cl(t); return 1 - Math.pow(1 - t, 5); };
  var eio = function (t) { t = cl(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var ex = function (t) { t = cl(t); return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); };
  var eb = function (t) { t = cl(t); var u = t - 1, s = 2.2; return 1 + (s + 1) * u * u * u + s * u * u; };
  var spr = function (t, z, w) { return t <= 0 ? 0 : 1 - Math.exp(-z * t) * Math.cos(w * t); };
  var rnd = function (i, k) { var s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

  // délka cesty přes SVG (kvůli kresbě tahů)
  var meas = null;
  function plen(d) {
    try {
      if (!meas) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('width', '0'); s.setAttribute('height', '0'); s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; meas = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.appendChild(meas); document.body.appendChild(s); }
      meas.setAttribute('d', d); return meas.getTotalLength() || 400;
    } catch (e) { return 400; }
  }
  function rr(x, y, w, h, r) {
    return 'M' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w) + ' ' + (y + r) + 'V' + (y + h - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w - r) + ' ' + (y + h) +
      'H' + (x + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + x + ' ' + (y + h - r) + 'V' + (y + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + y + 'Z';
  }

  // ---------- logo → díly v jednotkách loga ----------
  function build(id, dark, x) {
    var P = [], ink = dark ? '#f1ece3' : '#1b1916';
    if (id === 'lf') {
      var t = LF.mt, mk = function (b) { return [t[0] + b[0] * t[2], t[1] + b[1] * t[2], t[0] + b[2] * t[2], t[1] + b[3] * t[2]]; };
      var mb = [[8.5, 6.5, 59.5, 93.5], [44.5, 6.5, 93.5, 55.5], [33.59, 33.59, 68.41, 68.41], [25, 22, 37, 34]];
      LF.mark.forEach(function (m, i) {
        P.push({ d: m.d, p: new Path2D(m.d), len: plen(m.d) * t[2], tf: t, bb: mk(mb[i]), c: m.c === '#2a2724' ? ink : m.c, g: 'mark', k: i, rule: i === 2 ? 'evenodd' : 'nonzero' });
      });
      LF.word.forEach(function (w, i) { P.push({ d: w.d, p: new Path2D(w.d), len: plen(w.d), bb: w.b, c: ink, g: 'word', k: i, rule: 'nonzero' }); });
      LF.sub.forEach(function (w, i) { P.push({ d: w.d, p: new Path2D(w.d), len: plen(w.d), bb: w.b, c: dark ? '#a9a296' : LF.sc, g: 'sub', k: i, rule: 'nonzero' }); });
      return { P: P, w: 523.6, h: 100, sw: 1.4 };
    }
    var u = 100 / 32;
    EF.forEach(function (q, i) {
      var d = rr(q[0] * u, q[1] * u, q[2] * u, q[3] * u, q[4] * u);
      P.push({ d: d, p: new Path2D(d), len: plen(d), bb: [q[0] * u, q[1] * u, (q[0] + q[2]) * u, (q[1] + q[3]) * u], c: q[5], g: 'mark', k: i, rule: 'nonzero' });
    });
    var txt = 'EasyForLife', fs = 66, x0 = 128, base = 73;
    x.save(); x.font = '800 ' + fs + 'px ' + FAM;
    var ls = -.03 * fs, pos = 0;
    for (var i = 0; i < txt.length; i++) {
      var ch = txt[i], cw = x.measureText(ch).width, kern = i ? x.measureText(txt.slice(0, i + 1)).width - x.measureText(txt.slice(0, i)).width - cw : 0;
      pos += kern;
      P.push({ ch: ch, fs: fs, x: x0 + pos, y: base, w: cw, bb: [x0 + pos, base - fs * .74, x0 + pos + cw, base + fs * .2], c: ink, g: 'word', k: i });
      pos += cw + ls;
    }
    x.restore();
    return { P: P, w: x0 + pos - ls, h: 100, sw: 1.6 };
  }
  function ctr(p) { return [(p.bb[0] + p.bb[2]) / 2, (p.bb[1] + p.bb[3]) / 2]; }

  function setup(root) {
    if (root.dataset.on) return;
    var $ = function (s) { return root.querySelector(s); };
    var c = $('#lg-c'), gLogo = $('#lg-logo'), gFx = $('#lg-fx'), gBg = $('#lg-bg'), msg = $('#lg-msg'), bRec = $('#lg-rec'), prog = $('.an-prog i');
    if (!c || !gLogo || !gFx) return;
    root.dataset.on = '1';
    var S = { logo: 'ef', fx: 'sestaveni', bg: 'light' };
    var W = 960, H = 540, ES = 2, dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1)), PX = dpr, x = c.getContext('2d');
    var L = null, key = '', parts = null, pkey = '', off = null, t0 = 0, raf = 0, vis = true, run = false, rec = null, recStart = 0;

    function say(t) { if (msg) msg.textContent = t; }
    function press(g, v) { if (g) [].forEach.call(g.querySelectorAll('button[data-v]'), function (b) { b.setAttribute('aria-pressed', b.dataset.v === v ? 'true' : 'false'); }); }
    function label() { c.setAttribute('aria-label', 'Animace loga ' + (S.logo === 'lf' ? 'Lukáš Ochrana – fotograf a kameraman' : 'EasyForLife') + ', ' + FX[S.fx]); }
    function size(scale) { PX = scale || dpr; c.width = Math.round(W * PX); c.height = Math.round(H * PX); }
    function logo() {
      var k = S.logo + S.bg;
      if (k !== key || !L) { L = build(S.logo, S.bg === 'dark', x); key = k; parts = null; pkey = ''; }
      var s = Math.min(W * .78 / L.w, H * .36 / L.h);
      L.s = s; L.ox = (W - L.w * s) / 2; L.oy = (H - L.h * s) / 2;
      return L;
    }

    // ---------- kreslení dílu ----------
    function part(g, p, st, mode) {
      var cc = ctr(p);
      g.save();
      g.translate(cc[0] + (st.x || 0), cc[1] + (st.y || 0));
      if (st.r) g.rotate(st.r);
      var sc = st.s == null ? 1 : st.s; if (sc !== 1) g.scale(sc, sc);
      g.translate(-cc[0], -cc[1]);
      g.globalAlpha *= cl(st.a == null ? 1 : st.a);
      if (p.ch) {
        g.font = '800 ' + p.fs + 'px ' + FAM;
        if (mode === 'stroke') { g.strokeStyle = st.sc || p.c; g.lineWidth = st.lw; g.lineJoin = 'round'; g.strokeText(p.ch, p.x, p.y); }
        else { g.fillStyle = st.fc || p.c; g.fillText(p.ch, p.x, p.y); }
      } else {
        if (p.tf) { g.translate(p.tf[0], p.tf[1]); g.scale(p.tf[2], p.tf[2]); }
        if (mode === 'stroke') {
          var len = p.len / (p.tf ? p.tf[2] : 1), k = st.dash == null ? 1 : st.dash;
          g.strokeStyle = st.sc || p.c; g.lineWidth = st.lw / (p.tf ? p.tf[2] : 1); g.lineJoin = 'round'; g.lineCap = 'round';
          if (k < 1) { g.setLineDash([len * k + .01, len * 1.1]); g.lineDashOffset = 0; }
          g.stroke(p.p);
        } else { g.fillStyle = st.fc || p.c; g.fill(p.p, p.rule || 'nonzero'); }
      }
      g.restore();
    }
    function all(g, L, f) { L.P.forEach(function (p) { part(g, p, f ? f(p) : {}, 'fill'); }); }
    function order(p, L) { var m = L.P.filter(function (q) { return q.g === 'mark'; }).length, w = L.P.filter(function (q) { return q.g === 'word'; }).length; return p.g === 'mark' ? p.k : p.g === 'word' ? m + p.k : m + w + p.k; }

    // ---------- pozadí ----------
    function back(g) {
      var b = BG[S.bg], gr = g.createRadialGradient(W / 2, H * .42, 10, W / 2, H / 2, W * .75);
      gr.addColorStop(0, b[0]); gr.addColorStop(1, b[1]);
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    function offc() { if (!off) off = document.createElement('canvas'); if (off.width !== c.width || off.height !== c.height) { off.width = c.width; off.height = c.height; } return off; }

    // ---------- efekty: t = čas od začátku (s), vrací se kreslí do g v jednotkách loga ----------
    var FXD = {
      kresba: function (g, L, t) {
        var lw = L.sw * 1.15;
        L.P.forEach(function (p) {
          var o = order(p, L), st = p.g === 'mark' ? o * .14 : p.g === 'word' ? .45 + p.k * .07 : 1.35 + p.k * .025, k = eio((t - st) / (p.g === 'sub' ? .5 : .95)), f = eo((t - st - .62) / .55);
          if (k <= 0) return;
          var acc = S.logo === 'lf' ? '#d8432c' : '#e8731c';
          if (p.ch) {
            var cc = ctr(p);
            g.save(); g.beginPath(); g.rect(p.bb[0] - 4, p.bb[1] - 30, (p.bb[2] - p.bb[0] + 8) * k, 140); g.clip();
            part(g, p, { lw: lw, a: 1 - f * .85, sc: f > 0 ? p.c : acc }, 'stroke'); g.restore();
            if (k < 1) { g.save(); g.fillStyle = acc; g.globalAlpha = .9; g.beginPath(); g.arc(p.bb[0] + (p.bb[2] - p.bb[0]) * k, cc[1] + Math.sin(k * 9) * 12, 2.6, 0, 7); g.fill(); g.restore(); }
          } else part(g, p, { lw: lw, dash: k, a: 1 - f * .85, sc: k < 1 ? acc : p.c }, 'stroke');
          if (f > 0) part(g, p, { a: f }, 'fill');
        });
      },
      sestaveni: function (g, L, t) {
        var lcx = L.w / 2, lcy = L.h / 2, marks = L.P.filter(function (p) { return p.g === 'mark'; }), last = marks[marks.length - 1];
        L.P.forEach(function (p) {
          var cc = ctr(p), st, s, k, a;
          if (p.g === 'mark') {
            var isLast = p === last;
            st = isLast ? .62 : p.k * .12;
            if (S.logo === 'lf' && p.k === 2) { // objektiv: zatočí se a zvětší
              k = spr(t - st, 5, 10); a = eo((t - st) / .25);
              part(g, p, { s: k, r: (1 - eo((t - st) / 1)) * -2.4, a: a }, 'fill'); return;
            }
            if (isLast) { k = eb((t - st) / .45); part(g, p, { s: Math.max(0, k), a: eo((t - st) / .15) }, 'fill'); return; }
            var dx = cc[0] - lcx * (S.logo === 'lf' ? .18 : .12), dy = cc[1] - lcy, dl = Math.hypot(dx, dy) || 1;
            if (S.logo === 'ef') { dx = 0; dy = -1; dl = 1; }
            k = spr(t - st, 5.2, 10.5); a = eo((t - st) / .3);
            var dist = L.h * (S.logo === 'ef' ? 1.6 : 1.3);
            part(g, p, { x: dx / dl * dist * (1 - k), y: dy / dl * dist * (1 - k), r: (p.k % 2 ? 1 : -1) * .8 * (1 - k), s: .55 + .45 * k, a: a }, 'fill');
            return;
          }
          if (p.g === 'word') { st = .55 + p.k * .055; k = spr(t - st, 5.5, 12); a = eo((t - st) / .28); part(g, p, { y: (1 - k) * L.h * .55, r: (p.k % 2 ? .22 : -.22) * (1 - k), a: a }, 'fill'); return; }
          st = 1.25 + p.k * .02; k = eo5((t - st) / .6); part(g, p, { y: (1 - k) * 10, a: k }, 'fill');
        });
        // záblesk / vlna, když dopadne poslední díl
        var lt = t - (last ? .62 + .22 : 1);
        if (last && lt > 0 && lt < .7) {
          var cc2 = ctr(last), q = lt / .7;
          g.save(); g.globalAlpha = (1 - q) * .9; g.strokeStyle = last.c; g.lineWidth = 2.2 * (1 - q) + .4;
          g.beginPath(); g.arc(cc2[0], cc2[1], 6 + q * 70, 0, 7); g.stroke();
          if (S.logo === 'lf') { var fl = g.createRadialGradient(cc2[0], cc2[1], 0, cc2[0], cc2[1], 120); fl.addColorStop(0, 'rgba(255,255,255,' + (.85 * (1 - q)) + ')'); fl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = fl; g.globalAlpha = 1; g.fillRect(cc2[0] - 130, cc2[1] - 130, 260, 260); }
          g.restore();
        }
      },
      preliv: function (g, L, t) {
        var lcx = L.w / 2, tr = 1 - eo5(t / 1.5);
        L.P.forEach(function (p) { var cc = ctr(p); part(g, p, { x: (cc[0] - lcx) * .35 * tr, s: 1 + .08 * tr, a: eo((t - (p.g === 'sub' ? .5 : 0)) / .9) }, 'fill'); });
      },
      clona: function (g, L, t) { all(g, L); },
      castice: function () {}
    };

    // přeliv světla přes hotové logo (jen na plochu loga)
    function sweep(g, k, strong) {
      if (k <= 0 || k >= 1) return;
      var o = offc(), og = o.getContext('2d');
      og.setTransform(1, 0, 0, 1, 0, 0); og.clearRect(0, 0, o.width, o.height);
      og.setTransform(PX * L.s, 0, 0, PX * L.s, PX * L.ox, PX * L.oy);
      all(og, L, function () { return { fc: '#fff' }; });
      og.setTransform(PX, 0, 0, PX, 0, 0);
      og.globalCompositeOperation = 'source-in';
      var x0 = L.ox - 200 + (L.w * L.s + 400) * k, gr = og.createLinearGradient(x0 - 120, 0, x0 + 120, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,' + (strong || .85) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      og.save(); og.translate(x0, H / 2); og.transform(1, 0, -.45, 1, 0, 0); og.translate(-x0, -H / 2); og.fillStyle = gr; og.fillRect(x0 - 160, 0, 320, H); og.restore();
      og.globalCompositeOperation = 'source-over';
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = S.bg === 'dark' ? 'lighter' : 'source-over'; g.globalAlpha = S.bg === 'dark' ? .75 : .7; g.drawImage(o, 0, 0); g.restore();
    }
    function glint(g, x0, y0, k) {
      if (k <= 0 || k >= 1) return;
      var s = Math.sin(k * Math.PI) * 26, r = k * 2.2;
      g.save(); g.translate(x0, y0); g.rotate(r); g.fillStyle = S.bg === 'dark' ? '#fff' : '#fffaf0';
      g.shadowColor = S.logo === 'lf' ? '#ffb09f' : '#ffd29a'; g.shadowBlur = 18;
      g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(0, 0, s, 0); g.quadraticCurveTo(0, 0, 0, s); g.quadraticCurveTo(0, 0, -s, 0); g.quadraticCurveTo(0, 0, 0, -s); g.fill();
      g.restore();
    }
    // clona: šestiúhelníkový otvor se zatočenými lamelami
    function iris(g, k) {
      if (k >= 1) return;
      var R = Math.hypot(W, H) * .62 * eio(k), rot = (1 - k) * 1.4, n = 7, cx = W / 2, cy = H / 2, dark = S.bg === 'dark';
      g.save();
      g.fillStyle = dark ? '#060504' : '#1c1a17'; g.globalAlpha = k > .82 ? 1 - (k - .82) / .18 : 1;
      g.beginPath(); g.rect(0, 0, W, H);
      var pts = [];
      for (var i = 0; i < n; i++) { var a = rot + i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); }
      pts.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.closePath();
      g.fill('evenodd');
      g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1.4;
      pts.forEach(function (p, i) { var q = pts[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + dx / l * 1400, p[1] + dy / l * 1400); g.stroke(); });
      var ring = g.createRadialGradient(cx, cy, R * .9, cx, cy, R * 1.25); ring.addColorStop(0, 'rgba(255,255,255,.07)'); ring.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = ring; g.beginPath(); g.rect(0, 0, W, H); pts.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.closePath(); g.fill('evenodd');
      g.restore();
    }
    // částice: body z hotového loga
    function particles() {
      var k = key + W + 'x' + H;
      if (parts && pkey === k) return parts;
      var o = document.createElement('canvas'), sc = 1; o.width = W; o.height = H;
      var og = o.getContext('2d'); og.setTransform(L.s, 0, 0, L.s, L.ox, L.oy); all(og, L);
      var d = og.getImageData(0, 0, W, H).data, step = Math.max(3, Math.round(Math.sqrt(L.w * L.s * L.h * L.s / 3800))), out = [];
      for (var y = 0; y < H; y += step) for (var xx = 0; xx < W; xx += step) {
        var i = (y * W + xx) * 4; if (d[i + 3] < 140) continue;
        var n = out.length, a = rnd(n, 1) * Math.PI * 2, r = (.45 + rnd(n, 2) * .7) * W * .62;
        out.push({ x: xx, y: y, c: 'rgb(' + d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ')', sx: W / 2 + Math.cos(a) * r, sy: H / 2 + Math.sin(a) * r * .8, dl: (xx - L.ox) / (L.w * L.s) * .55 + rnd(n, 3) * .3, sw: (rnd(n, 4) - .5) * 2 });
      }
      parts = { p: out, st: step * sc }; pkey = k; return parts;
    }

    // ---------- snímek ----------
    function draw(t, g, scale) {
      g = g || x; scale = scale || PX;
      var D = DUR[S.fx], L = logo();
      g.setTransform(scale, 0, 0, scale, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      back(g);
      var outK = cl((t - D - HOLD) / OUT); if (t > D + HOLD + OUT) return;
      g.save();
      if (outK > 0) { g.globalAlpha = 1 - eio(outK); g.translate(W / 2, H / 2); g.scale(1 - .035 * outK, 1 - .035 * outK); g.translate(-W / 2, -H / 2); }
      var lt = function () { g.save(); g.translate(L.ox, L.oy); g.scale(L.s, L.s); };
      if (S.fx === 'castice') {
        var P = particles(), cr = eo((t - 2.05) / .55);
        if (cr < 1) {
          var a0 = g.globalAlpha; g.globalAlpha = a0 * (1 - cr);
          P.p.forEach(function (q) {
            var k = ex((t - q.dl) / 1.45), sw = Math.sin(k * Math.PI) * (1 - k) * 90 * q.sw, dx = q.x - q.sx, dy = q.y - q.sy, l = Math.hypot(dx, dy) || 1;
            var px = q.sx + dx * k - dy / l * sw, py = q.sy + dy * k + dx / l * sw, s = P.st * (.55 + .4 * k);
            g.fillStyle = q.c; g.fillRect(px - s / 2, py - s / 2, s, s);
          });
          g.globalAlpha = a0;
        }
        if (cr > 0) { var a1 = g.globalAlpha; g.globalAlpha = a1 * cr; lt(); all(g, L); g.restore(); g.globalAlpha = a1; }
        if (t > 2.2) { sweepAt(g, t - 2.3, .45); }
      } else if (S.fx === 'clona') {
        var z = 1 + .14 * (1 - eo((t - .15) / 2.2));
        g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2); lt(); all(g, L); g.restore(); g.restore();
        iris(g, cl((t - .15) / 1.75));
        if (t > 1.9) sweepAt(g, t - 1.95, .5);
      } else {
        lt(); FXD[S.fx](g, L, t); g.restore();
        if (S.fx === 'preliv') { sweepAt(g, t - 1.05, .95); var gx = L.ox + (S.logo === 'lf' ? 96 : 96) * L.s, gy = L.oy + (S.logo === 'lf' ? 8 : 4) * L.s; glint(g, gx, gy, (t - 1.9) / .7); }
        if (S.fx === 'kresba' && t > 2.1) sweepAt(g, t - 2.15, .4);
      }
      g.restore();
      function sweepAt(g2, tt, str) { var k = eio(tt / 1.05); if (k > 0 && k < 1) { var sv = g2.getTransform ? g2.getTransform() : null; sweep(g2, k, str); if (sv) g2.setTransform(sv); } }
    }

    // ---------- smyčka ----------
    function loopLen() { return DUR[S.fx] + HOLD + OUT + GAP; }
    function frame(now) {
      raf = 0;
      if (rec) {
        var tr = (now - recStart) / 1000, Lr = DUR[S.fx] + HOLD + OUT;
        draw(Math.min(tr, Lr)); if (prog) prog.style.transform = 'scaleX(' + cl(tr / Lr) + ')';
        if (tr >= Lr + .15) { try { rec.stop(); } catch (e) {} return; }
        raf = requestAnimationFrame(frame); return;
      }
      if (!t0) t0 = now;
      var t = ((now - t0) / 1000) % loopLen();
      draw(t);
      if (run && vis && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf && (rec || (run && vis))) raf = requestAnimationFrame(frame); }
    function start() {
      t0 = 0; label();
      if (RM && !rec) { run = false; draw(DUR[S.fx] + .2); return; }
      run = true; kick();
    }

    function pick(g, k) { g.addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (!b || rec) return; S[k] = b.dataset.v; press(g, S[k]); start(); }); }
    pick(gLogo, 'logo'); pick(gFx, 'fx'); if (gBg) pick(gBg, 'bg');
    c.addEventListener('click', function () { if (!rec) start(); });
    var bPlay = $('#lg-play'); if (bPlay) bPlay.addEventListener('click', function () { if (!rec) start(); });

    function save(blob, name) { var a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 8000); }
    if (bRec) bRec.addEventListener('click', function () {
      if (rec) return;
      if (!c.captureStream || !window.MediaRecorder) return say('Tento prohlížeč neumí nahrávat video z animace. Zkuste Chrome, Edge nebo Firefox.');
      var types = ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'], mt = '';
      for (var i = 0; i < types.length; i++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(types[i])) { mt = types[i]; break; }
      size(ES); parts = null; draw(0);
      var chunks = [], r;
      try { r = new MediaRecorder(c.captureStream(60), mt ? { mimeType: mt, videoBitsPerSecond: 16e6 } : { videoBitsPerSecond: 16e6 }); }
      catch (e) { size(); start(); return say('Nahrávání videa se nepodařilo spustit: ' + e.message); }
      rec = r; bRec.disabled = true; root.classList.add('an-rec');
      r.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      r.onstop = function () {
        rec = null; bRec.disabled = false; root.classList.remove('an-rec'); if (prog) prog.style.transform = '';
        var type = (r.mimeType || mt || 'video/webm').split(';')[0], ext = type.indexOf('mp4') >= 0 ? 'mp4' : 'webm';
        size(); parts = null; start();
        if (!chunks.length) return say('Video se nepodařilo nahrát.');
        save(new Blob(chunks, { type: type }), (S.logo === 'lf' ? 'lukas-ochrana' : 'easyforlife') + '-' + S.fx + '.' + ext);
        say('Video je stažené (' + ext.toUpperCase() + ', 1920 × 1080, 60 snímků/s).');
      };
      r.onstart = function () { recStart = performance.now(); if (raf) { cancelAnimationFrame(raf); raf = 0; } kick(); };
      say('Nahrávám animaci v plném rozlišení…');
      r.start(200);
    });

    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; kick(); }).observe(c);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) kick(); });
    size(); start();
    if (document.fonts && document.fonts.load) document.fonts.load('800 66px "Bricolage Grotesque"').then(function () { L = null; key = ''; start(); }, function () {});
    root._logo = { draw: draw, S: S, fx: FX, stop: function () { run = false; if (raf) { cancelAnimationFrame(raf); raf = 0; } }, set: function (k, v) { S[k] = v; press(k === 'logo' ? gLogo : k === 'fx' ? gFx : gBg, v); start(); } };
  }
  window.EFLLogo = { init: function (r) { [].forEach.call((r || document).querySelectorAll('.t-logo'), setup); } };
  window.EFLLogo.init();
})();
