// ONURB-SYS // gerador de SVGs do perfil (estilo terminal corporativo cyberpunk)
//
// Uso:
//   node scripts/generate.mjs static  assets   -> peças fixas (header, stack, projetos, botões, footer)
//   node scripts/generate.mjs dynamic dist     -> peças com dados do GitHub (status, linguagens, atividade)
//
// Variáveis de ambiente:
//   GITHUB_TOKEN    token para a API GraphQL (no Actions: secrets.GITHUB_TOKEN já basta)
//   FALLBACK_TOKEN  token reserva, usado se o primeiro falhar
//   GH_USER       usuário (padrão: OnurbGo)
//   MOCK_FILE     JSON com a resposta da GraphQL, para testar sem rede

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const USER = process.env.GH_USER || "OnurbGo";

// ───────────────────────── CONFIG (edite à vontade) ─────────────────────────
const PROFILE = {
  name: "BRUNO GOTARDO BALTIERI",
  kana: "ブルーノ・ゴタルド",
  handle: "ONURB",
  role: "SOFTWARE ENGINEER",
  spec: "FULL STACK // ARCHITECTURE",
  node: "BOA ESPERANÇA-PR // BR",
};

// [nome, classe do módulo] — o ícone vem de ICONS[nome]
const STACK = [
  ["JAVA", "LANG"], ["TYPESCRIPT", "LANG"], ["JAVASCRIPT", "LANG"], ["PHP", "LANG"],
  ["REACT", "FRAMEWORK"], ["HTML5", "MARKUP"], ["CSS3", "STYLE"], ["SASS", "STYLE"],
  ["TAILWIND", "STYLE"], ["BOOTSTRAP", "STYLE"], ["JEST", "TEST"], ["GIT", "VCS"],
];

// Ícones: Simple Icons (CC0) — https://simpleicons.org — viewBox 24x24
// (entrada em array = [path, tamanho do viewBox] quando não for 24)
const ICONS = {
  JAVA: ["M47.617 98.12c-19.192 5.362 11.677 16.439 36.115 5.969-4.003-1.556-6.874-3.351-6.874-3.351-10.897 2.06-15.952 2.222-25.844 1.092-8.164-.935-3.397-3.71-3.397-3.71zm33.189-10.46c-14.444 2.779-22.787 2.69-33.354 1.6-8.171-.845-2.822-4.805-2.822-4.805-21.137 7.016 11.767 14.977 41.309 6.336-3.14-1.106-5.133-3.131-5.133-3.131zm11.319-60.575c.001 0-42.731 10.669-22.323 34.187 6.024 6.935-1.58 13.17-1.58 13.17s15.289-7.891 8.269-17.777c-6.559-9.215-11.587-13.793 15.634-29.58zm9.998 81.144s3.529 2.91-3.888 5.159c-14.102 4.272-58.706 5.56-71.095.171-4.45-1.938 3.899-4.625 6.526-5.192 2.739-.593 4.303-.485 4.303-.485-4.952-3.487-32.013 6.85-13.742 9.815 49.821 8.076 90.817-3.637 77.896-9.468zM85 77.896c2.395-1.634 5.703-3.053 5.703-3.053s-9.424 1.685-18.813 2.474c-11.494.964-23.823 1.154-30.012.326-14.652-1.959 8.033-7.348 8.033-7.348s-8.812-.596-19.644 4.644C17.455 81.134 61.958 83.958 85 77.896zm5.609 15.145c-.108.29-.468.616-.468.616 31.273-8.221 19.775-28.979 4.822-23.725-1.312.464-2 1.543-2 1.543s.829-.334 2.678-.72c7.559-1.575 18.389 10.119-5.032 22.286zM64.181 70.069c-4.614-10.429-20.26-19.553.007-35.559C89.459 14.563 76.492 1.587 76.492 1.587c5.23 20.608-18.451 26.833-26.999 39.667-5.821 8.745 2.857 18.142 14.688 28.815zm27.274 51.748c-19.187 3.612-42.854 3.191-56.887.874 0 0 2.874 2.38 17.646 3.331 22.476 1.437 57-.8 57.816-11.436.001 0-1.57 4.032-18.575 7.231z", 128], // Devicon (MIT) — a xícara clássica; o Simple Icons não tem mais o logo do Java
  TYPESCRIPT: "M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z",
  JAVASCRIPT: "M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z",
  REACT: "M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z",
  PHP: "M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.242-.314.272-.21.455-.559.55-1.049.092-.47.05-.802-.124-.995-.175-.193-.523-.29-1.047-.29zM12 5.688C5.373 5.688 0 8.514 0 12s5.373 6.313 12 6.313S24 15.486 24 12c0-3.486-5.373-6.312-12-6.312zm-3.26 7.451c-.261.25-.575.438-.917.551-.336.108-.765.164-1.285.164H5.357l-.327 1.681H3.652l1.23-6.326h2.65c.797 0 1.378.209 1.744.628.366.418.476 1.002.33 1.752a2.836 2.836 0 0 1-.305.847c-.143.255-.33.49-.561.703zm4.024.715l.543-2.799c.063-.318.039-.536-.068-.651-.107-.116-.336-.174-.687-.174H11.46l-.704 3.625H9.388l1.23-6.327h1.367l-.327 1.682h1.218c.767 0 1.295.134 1.586.401s.378.7.263 1.299l-.572 2.944h-1.389zm7.597-2.265a2.782 2.782 0 0 1-.305.847c-.143.255-.33.49-.561.703a2.44 2.44 0 0 1-.917.551c-.336.108-.765.164-1.286.164h-1.18l-.327 1.682h-1.378l1.23-6.326h2.649c.797 0 1.378.209 1.744.628.366.417.477 1.001.331 1.751zM17.766 10.207h-.943l-.516 2.648h.838c.557 0 .971-.105 1.242-.314.272-.21.455-.559.551-1.049.092-.47.049-.802-.125-.995s-.524-.29-1.047-.29z",
  HTML5: "M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z",
  CSS3: "M0 0v20.16A3.84 3.84 0 0 0 3.84 24h16.32A3.84 3.84 0 0 0 24 20.16V3.84A3.84 3.84 0 0 0 20.16 0Zm14.256 13.08c1.56 0 2.28 1.08 2.304 2.64h-1.608c.024-.288-.048-.6-.144-.84-.096-.192-.288-.264-.552-.264-.456 0-.696.264-.696.84-.024.576.288.888.768 1.08.72.288 1.608.744 1.92 1.296q.432.648.432 1.656c0 1.608-.912 2.592-2.496 2.592-1.656 0-2.4-1.032-2.424-2.688h1.68c0 .792.264 1.176.792 1.176.264 0 .456-.072.552-.24.192-.312.24-1.176-.048-1.512-.312-.408-.912-.6-1.32-.816q-.828-.396-1.224-.936c-.24-.36-.36-.888-.36-1.536 0-1.44.936-2.472 2.424-2.448m5.4 0c1.584 0 2.304 1.08 2.328 2.64h-1.608c0-.288-.048-.6-.168-.84-.096-.192-.264-.264-.528-.264-.48 0-.72.264-.72.84s.288.888.792 1.08c.696.288 1.608.744 1.92 1.296.264.432.408.984.408 1.656.024 1.608-.888 2.592-2.472 2.592-1.68 0-2.424-1.056-2.448-2.688h1.68c0 .744.264 1.176.792 1.176.264 0 .456-.072.552-.24.216-.312.264-1.176-.048-1.512-.288-.408-.888-.6-1.32-.816-.552-.264-.96-.576-1.2-.936s-.36-.888-.36-1.536c-.024-1.44.912-2.472 2.4-2.448m-11.031.018c.711-.006 1.419.198 1.839.63.432.432.672 1.128.648 1.992H9.336c.024-.456-.096-.792-.432-.96-.312-.144-.768-.048-.888.24-.12.264-.192.576-.168.864v3.504c0 .744.264 1.128.768 1.128a.65.65 0 0 0 .552-.264c.168-.24.192-.552.168-.84h1.776c.096 1.632-.984 2.712-2.568 2.688-1.536 0-2.496-.864-2.472-2.472v-4.032c0-.816.24-1.44.696-1.848.432-.408 1.146-.624 1.857-.63",
  SASS: "M12 0c6.627 0 12 5.373 12 12s-5.373 12-12 12S0 18.627 0 12 5.373 0 12 0zM9.615 15.998c.175.645.156 1.248-.024 1.792l-.065.18c-.024.061-.052.12-.078.176-.14.29-.326.56-.555.81-.698.759-1.672 1.047-2.09.805-.45-.262-.226-1.335.584-2.19.871-.918 2.12-1.509 2.12-1.509v-.003l.108-.061zm9.911-10.861c-.542-2.133-4.077-2.834-7.422-1.645-1.989.707-4.144 1.818-5.693 3.267C4.568 8.48 4.275 9.98 4.396 10.607c.427 2.211 3.457 3.657 4.703 4.73v.006c-.367.18-3.056 1.529-3.686 2.925-.675 1.47.105 2.521.615 2.655 1.575.436 3.195-.36 4.065-1.649.84-1.261.766-2.881.404-3.676.496-.135 1.08-.195 1.83-.104 2.101.24 2.521 1.56 2.43 2.1-.09.539-.523.854-.674.944-.15.091-.195.12-.181.181.015.09.091.09.21.075.165-.03 1.096-.45 1.141-1.471.045-1.29-1.186-2.729-3.375-2.7-.9.016-1.471.091-1.875.256-.03-.045-.061-.075-.105-.105-1.35-1.455-3.855-2.475-3.75-4.41.03-.705.285-2.564 4.8-4.814 3.705-1.846 6.661-1.335 7.171-.21.733 1.604-1.576 4.59-5.431 5.024-1.47.165-2.235-.404-2.431-.615-.209-.225-.239-.24-.314-.194-.12.06-.045.255 0 .375.12.3.585.825 1.396 1.095.704.225 2.43.359 4.5-.45 2.324-.899 4.139-3.405 3.614-5.505l.073.067z",
  TAILWIND: "M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z",
  BOOTSTRAP: "M11.77 11.24H9.956V8.202h2.152c1.17 0 1.834.522 1.834 1.466 0 1.008-.773 1.572-2.174 1.572zm.324 1.206H9.957v3.348h2.231c1.459 0 2.232-.585 2.232-1.685s-.795-1.663-2.326-1.663zM24 11.39v1.218c-1.128.108-1.817.944-2.226 2.268-.407 1.319-.463 2.937-.42 4.186.045 1.3-.968 2.5-2.337 2.5H4.985c-1.37 0-2.383-1.2-2.337-2.5.043-1.249-.013-2.867-.42-4.186-.41-1.324-1.1-2.16-2.228-2.268V11.39c1.128-.108 1.819-.944 2.227-2.268.408-1.319.464-2.937.42-4.186-.045-1.3.968-2.5 2.338-2.5h14.032c1.37 0 2.382 1.2 2.337 2.5-.043 1.249.013 2.867.42 4.186.409 1.324 1.098 2.16 2.226 2.268zm-7.927 2.817c0-1.354-.953-2.333-2.368-2.488v-.057c1.04-.169 1.856-1.135 1.856-2.213 0-1.537-1.213-2.538-3.062-2.538h-4.16v10.172h4.181c2.218 0 3.553-1.086 3.553-2.876z",
  JEST: "M22.251 11.82a3.117 3.117 0 0 0-2.328-3.01L22.911 0H8.104L11.1 8.838a3.116 3.116 0 0 0-2.244 2.988c0 1.043.52 1.967 1.313 2.536a8.279 8.279 0 0 1-1.084 1.244 8.14 8.14 0 0 1-2.55 1.647c-.834-.563-1.195-1.556-.869-2.446a3.11 3.11 0 0 0-.91-6.08 3.117 3.117 0 0 0-3.113 3.113c0 .848.347 1.626.903 2.182-.048.097-.097.195-.146.299-.465.959-.993 2.043-1.195 3.259-.403 2.432.257 4.384 1.849 5.489A5.093 5.093 0 0 0 5.999 24c1.827 0 3.682-.917 5.475-1.807 1.279-.632 2.599-1.292 3.898-1.612.48-.118.98-.187 1.508-.264 1.07-.153 2.175-.312 3.168-.89a4.482 4.482 0 0 0 2.182-3.091c.174-.994 0-1.994-.444-2.87.298-.48.465-1.042.465-1.647zm-1.355 0c0 .965-.785 1.75-1.75 1.75a1.753 1.753 0 0 1-1.085-3.126l.007-.007c.056-.042.118-.084.18-.125 0 0 .008 0 .008-.007.028-.014.055-.035.083-.05.007 0 .014-.006.021-.006.028-.014.063-.028.097-.042.035-.014.07-.027.098-.041.007 0 .013-.007.02-.007.028-.007.056-.021.084-.028.007 0 .02-.007.028-.007.034-.007.062-.014.097-.02h.007l.104-.022c.007 0 .02 0 .028-.007.028 0 .055-.007.083-.007h.035c.035 0 .07-.007.111-.007h.09c.028 0 .05 0 .077.007h.014c.055.007.111.014.167.028a1.766 1.766 0 0 1 1.396 1.723zM10.043 1.39h10.93l-2.509 7.4c-.104.02-.208.055-.312.09l-2.64-5.385-2.648 5.35c-.104-.034-.216-.055-.327-.076l-2.494-7.38zm4.968 9.825a3.083 3.083 0 0 0-.938-1.668l1.438-2.904 1.452 2.967c-.43.43-.743.98-.868 1.605H15.01zm-3.481-1.098c.034-.007.062-.014.097-.02h.02c.029-.008.056-.008.084-.015h.028c.028 0 .049-.007.076-.007h.271c.028 0 .049.007.07.007.014 0 .02 0 .035.007.027.007.048.007.076.014.007 0 .014 0 .028.007l.097.02h.007c.028.008.056.015.083.029.007 0 .014.007.028.007.021.007.049.014.07.027.007 0 .014.007.02.007.028.014.056.021.084.035h.007a.374.374 0 0 1 .09.049h.007c.028.014.056.034.084.048.007 0 .007.007.013.007.028.014.05.035.077.049l.007.007c.083.062.16.132.236.201l.007.007a1.747 1.747 0 0 1 .48 1.209 1.752 1.752 0 0 1-3.502 0 1.742 1.742 0 0 1 1.32-1.695zm-6.838-.049c.966 0 1.751.786 1.751 1.751s-.785 1.751-1.75 1.751-1.752-.785-1.752-1.75.786-1.752 1.751-1.752zm16.163 6.025a3.07 3.07 0 0 1-1.508 2.133c-.758.438-1.689.577-2.669.716a17.29 17.29 0 0 0-1.64.291c-1.445.355-2.834 1.05-4.182 1.717-1.724.854-3.35 1.66-4.857 1.66a3.645 3.645 0 0 1-2.154-.688c-1.529-1.056-1.453-3.036-1.272-4.12.167-1.015.632-1.966 1.077-2.877.028-.055.049-.104.077-.16.152.056.312.098.479.126-.264 1.473.486 2.994 1.946 3.745l.264.139.284-.104c1.216-.431 2.342-1.133 3.336-2.071a9.334 9.334 0 0 0 1.445-1.716c.16.027.32.034.48.034a3.117 3.117 0 0 0 3.008-2.327h1.167a3.109 3.109 0 0 0 3.01 2.327c.576 0 1.11-.16 1.57-.43.18.52.236 1.063.139 1.605z",
  GIT: "M13.09 23.549a1.54 1.54 0 0 1-2.18 0L.451 13.089a1.54 1.54 0 0 1 0-2.179l7.191-7.19 2.733 2.733a1.85 1.85 0 0 0 .964 2.326v6.66a1.849 1.849 0 1 0 1.54 0V8.957l2.508 2.508a1.85 1.85 0 1 0 1.09-1.09l-2.634-2.634a1.85 1.85 0 0 0-2.378-2.377L8.73 2.63 10.91.451a1.54 1.54 0 0 1 2.179 0l10.459 10.46a1.54 1.54 0 0 1 0 2.179z",
};

const PROJECTS = [
  { id: "dicehub", name: "DICEHUB", desc: "Projeto de TCC do curso de ADS.", tag: "TCC", url: "https://github.com/OnurbGo/Dicehub" },
  { id: "arte-da-guerra", name: "ARTE DA GUERRA", desc: "Cursos de artes marciais: professores compartilham técnicas e filosofias.", tag: "WEB", url: "https://github.com/OnurbGo/Curso_Arte_Da_Guerra" },
  { id: "meialua", name: "MEIALUA STORE", desc: "Biblioteca de jogos online gratuita, para facilitar acesso e compartilhamento.", tag: "WEB", url: "https://github.com/OnurbGo/Project-MeiaLuaStore" },
];

// ───────────────────────── VISUAL ─────────────────────────
const C = {
  bg: "#070405",
  panel: "#0c0507",
  red: "#ff1f3d",
  red2: "#c4102b",
  dim: "#5c0a16",
  dark: "#1c0508",
  text: "#ff4d63",
  soft: "#e07884",
  faint: "#d65a68",
  cyan: "#2de2e6",
};

const MONO = "'ShareTech','Share Tech Mono','Consolas','Courier New',monospace";
const HEAD = "'RajdhaniX','Rajdhani','Bahnschrift','Arial Narrow',sans-serif";
const JP = "'Noto Sans JP','Noto Sans CJK JP','Yu Gothic','Hiragino Sans','Meiryo',sans-serif";

function font(pkg, file) {
  const candidates = [
    join(HERE, "node_modules", "@fontsource", pkg, "files", file),
    join(process.cwd(), "node_modules", "@fontsource", pkg, "files", file),
    process.env.FONT_DIR ? join(process.env.FONT_DIR, "node_modules", "@fontsource", pkg, "files", file) : "",
  ].filter(Boolean);
  const p = candidates.find((c) => existsSync(c));
  return p ? readFileSync(p).toString("base64") : null;
}

let FONT_CSS = null;
function fontCSS() {
  if (FONT_CSS !== null) return FONT_CSS;
  const mono = font("share-tech-mono", "share-tech-mono-latin-400-normal.woff2");
  const h7 = font("rajdhani", "rajdhani-latin-700-normal.woff2");
  let css = "";
  if (mono) css += `@font-face{font-family:'ShareTech';src:url(data:font/woff2;base64,${mono}) format('woff2');}`;
  if (h7) css += `@font-face{font-family:'RajdhaniX';font-weight:700;src:url(data:font/woff2;base64,${h7}) format('woff2');}`;
  if (!css) console.warn("! fontes não encontradas — usando fallback do sistema");
  FONT_CSS = css;
  return css;
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function svg(w, h, body, extraCss = "", title = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"${title ? ` aria-label="${esc(title)}"` : ""}>
<style>${fontCSS()}
.m{font-family:${MONO};}
.h{font-family:${HEAD};font-weight:700;}
.h6{font-family:${HEAD};font-weight:600;}
.jp{font-family:${JP};font-weight:700;}
.blink{animation:blink 1.1s steps(1) infinite;}
@keyframes blink{50%{opacity:0;}}
.flicker{animation:flicker 7s infinite;}
@keyframes flicker{0%,100%{opacity:1}41%{opacity:1}42%{opacity:.55}43%{opacity:1}44%{opacity:.8}45%{opacity:1}88%{opacity:1}89%{opacity:.7}90%{opacity:1}}
${extraCss}
</style>
<defs>
  <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" opacity=".35"/></pattern>
  <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="${C.red}" stroke-opacity=".07" stroke-width="1"/></pattern>
  <pattern id="stripes" width="8" height="7" patternUnits="userSpaceOnUse"><rect width="8" height="4" fill="${C.red2}"/></pattern>
  <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="6" fill="${C.red}" opacity=".35"/></pattern>
  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
${body}
</svg>`;
}

// moldura com canto cortado + marcadores nos cantos
function frame(x, y, w, h, cut = 18) {
  const p = `${x + cut},${y} ${x + w},${y} ${x + w},${y + h - cut} ${x + w - cut},${y + h} ${x},${y + h} ${x},${y + cut}`;
  const t = 12;
  return `<polygon points="${p}" fill="${C.panel}" stroke="${C.red2}" stroke-width="1.5"/>
  <path d="M${x + w - t - 6} ${y - 4}H${x + w + 4}V${y + t + 6}" fill="none" stroke="${C.red}" stroke-width="2"/>
  <path d="M${x - 4} ${y + h - t - 6}V${y + h + 4}H${x + t + 6}" fill="none" stroke="${C.red}" stroke-width="2"/>`;
}

// revela o texto como se estivesse sendo digitado (SMIL funciona dentro de <img> no GitHub)
let clipN = 0;
function typed(x, y, width, delay, content, dur = 0.6) {
  const id = `t${clipN++}`;
  return `<clipPath id="${id}"><rect x="${x - 2}" y="${y - 20}" height="28" width="${width}">
    <animate attributeName="width" from="0" to="${width}" begin="${delay}s" dur="${dur}s" fill="freeze"/>
    <set attributeName="width" to="0" begin="0s"/></rect></clipPath>
  <g clip-path="url(#${id})">${content}</g>`;
}

const CW = 0.5; // largura média do caractere da Share Tech Mono (em)
function leader(x1, x2, y, label, value, size, opts = {}) {
  const cw = size * CW;
  const a = x1 + label.length * cw + 8;
  const b = x2 - String(value).length * cw - 8;
  return `<text x="${x1}" y="${y}" class="m" font-size="${size}" fill="${opts.labelColor || C.soft}">${esc(label)}</text>
  ${b > a ? `<line x1="${a}" y1="${y - 3}" x2="${b}" y2="${y - 3}" stroke="${C.dim}" stroke-width="1.5" stroke-dasharray="2 4"/>` : ""}
  <text x="${x2}" y="${y}" class="m" font-size="${size}" text-anchor="end" fill="${opts.valueColor || C.red}">${esc(value)}</text>`;
}

// ───────────────────────── PEÇAS FIXAS ─────────────────────────
function header() {
  const W = 1000, H = 340;
  const kana = [...PROFILE.kana];
  const lines = [
    ["UID", USER],
    ["IDENT", PROFILE.name],
    ["CLASS", PROFILE.role],
    ["SPEC", PROFILE.spec],
    ["NODE", PROFILE.node],
  ];
  const px = 560, py = 128, pw = 410, ph = 192;
  let term = "";
  lines.forEach(([k, v], i) => {
    const y = py + 72 + i * 22;
    term += typed(px + 18, y, pw - 30, 0.6 + i * 0.45,
      `<text x="${px + 18}" y="${y}" class="m" font-size="13.5" fill="${C.soft}" xml:space="preserve">${esc(k.padEnd(7, " "))}<tspan fill="${C.faint}">::</tspan> <tspan fill="${C.text}">${esc(v)}</tspan></text>`);
  });
  const accY = py + 72 + lines.length * 22 + 4;
  term += typed(px + 18, accY, pw - 30, 0.6 + lines.length * 0.45,
    `<text x="${px + 18}" y="${accY}" class="m" font-size="13.5" fill="${C.soft}" xml:space="preserve">ACCESS <tspan fill="${C.faint}">::</tspan> <tspan fill="${C.cyan}">GRANTED</tspan><tspan class="blink" fill="${C.red}"> █</tspan></text>`);

  const glitch = `
  .g1{animation:g1 4.5s infinite;} .g2{animation:g2 4.5s infinite;}
  @keyframes g1{0%,90%,100%{transform:translate(0,0);opacity:0}91%{transform:translate(-5px,2px);opacity:.9}93%{transform:translate(4px,-2px);opacity:.9}95%{transform:translate(0,0);opacity:0}}
  @keyframes g2{0%,90%,100%{transform:translate(0,0);opacity:0}92%{transform:translate(6px,1px);opacity:.8}94%{transform:translate(-3px,-1px);opacity:.8}96%{opacity:0}}`;

  const body = `
<rect width="${W}" height="${H}" fill="${C.bg}"/>
<rect width="${W}" height="${H}" fill="url(#grid)"/>
<g class="flicker">
  <!-- coluna lateral com faixas + nome em katakana -->
  <rect x="0" y="0" width="92" height="${H}" fill="url(#stripes)"/>
  <rect x="92" y="0" width="12" height="${H}" fill="#000"/>
  ${kana.map((ch, i) => { const y = 52 + i * 33; const rot = "ーｰ-—".includes(ch) ? ` transform="rotate(90 46 ${y - 10})"` : ""; return `<text x="46" y="${y}" class="jp" font-size="28" fill="#000" text-anchor="middle"${rot}>${esc(ch)}</text>`; }).join("\n  ")}

  <!-- cunha listrada superior -->
  <polygon points="104,0 ${W},0 104,104" fill="url(#stripes)" opacity=".85"/>
  <polygon points="104,104 ${W},0 ${W},6 104,112" fill="#000"/>

  <!-- título com glitch -->
  <g transform="translate(128 196)">
    <text class="h g1" font-size="96" fill="${C.cyan}" letter-spacing="6">${PROFILE.handle}</text>
    <text class="h g2" font-size="96" fill="#fff" opacity=".0" letter-spacing="6">${PROFILE.handle}</text>
    <text class="h" font-size="96" fill="${C.red}" letter-spacing="6" filter="url(#glow)">${PROFILE.handle}</text>
  </g>
  <text x="132" y="222" class="h6" font-size="20" fill="${C.text}" letter-spacing="3">NETRUNNER OPERATIONS</text>
  <text x="132" y="248" class="m" font-size="13" fill="${C.red}" letter-spacing="1">//////////</text>
  <line x1="222" y1="244" x2="520" y2="244" stroke="${C.soft}" stroke-width="1"/>
  <text x="132" y="268" class="m" font-size="12" fill="${C.soft}" letter-spacing="1">CURR_NETWORK: <tspan fill="${C.red}">GITHUB.COM/${USER.toUpperCase()}</tspan></text>
  <text x="132" y="285" class="m" font-size="12" fill="${C.soft}" letter-spacing="1">NL_PORT_STATUS: <tspan fill="${C.cyan}">OPEN</tspan></text>
  <text x="130" y="326" class="m" font-size="34" fill="${C.red}" letter-spacing="3" filter="url(#glow)">127.0.0.1</text>

  <!-- terminal -->
  <polygon points="${px},${py + 40} ${px + 110},${py} ${px + pw},${py} ${px + pw},${py + ph} ${px},${py + ph}" fill="#000" fill-opacity=".75" stroke="${C.red2}" stroke-width="2"/>
  <text x="${px + pw / 2 + 40}" y="${py + 28}" class="m" font-size="14" fill="${C.red}" text-anchor="middle" letter-spacing="2">SECURITY LOGIN</text>
  <line x1="${px + 18}" y1="${py + 46}" x2="${px + pw - 18}" y2="${py + 46}" stroke="${C.dim}" stroke-dasharray="4 3"/>
  ${term}

  <text x="${W - 16}" y="${H - 8}" class="m" font-size="11" fill="${C.faint}" text-anchor="end" letter-spacing="1">ONURB-SYS v2.0.77 // BUILD ${new Date().getFullYear()}</text>
</g>
<rect width="${W}" height="${H}" fill="url(#scan)" pointer-events="none"/>`;
  return svg(W, H, body, glitch, `${PROFILE.name} — ${PROFILE.role}`);
}

function sectionTitle(text, w, sub = "") {
  return svg(w, 44, `
<rect width="${w}" height="44" fill="none"/>
<rect x="0" y="10" width="6" height="24" fill="${C.red}"/>
<text x="18" y="31" class="h" font-size="24" fill="${C.red}" letter-spacing="3">${esc(text)}</text>
${sub ? `<text x="${w}" y="31" class="m" font-size="12" fill="${C.soft}" text-anchor="end" letter-spacing="1">${esc(sub)}</text>` : ""}
<line x1="18" y1="40" x2="${w}" y2="40" stroke="${C.dim}" stroke-width="1"/>`, "", text);
}

function stack() {
  const cols = 4, gap = 12, W = 1000;
  const cw = (W - 8 - (cols - 1) * gap) / cols, ch = 68, cut = 12;
  const rows = Math.ceil(STACK.length / cols);
  const H = rows * ch + (rows - 1) * gap + 8;
  let body = `<rect width="${W}" height="${H}" fill="none"/>`;
  STACK.forEach(([name, kind], i) => {
    const x = 4 + (i % cols) * (cw + gap), y = 4 + Math.floor(i / cols) * (ch + gap);
    const sx = x + 12, sy = y + 12, ss = 44, sc = 6; // soquete do ícone
    const [icon, vb = 24] = [].concat(ICONS[name] || []);
    const delay = (0.15 + i * 0.08).toFixed(2);
    body += `<g><set attributeName="opacity" to="0" begin="0s"/><animate attributeName="opacity" from="0" to="1" begin="${delay}s" dur=".3s" fill="freeze"/>
  <polygon points="${x + cut},${y} ${x + cw},${y} ${x + cw},${y + ch - cut} ${x + cw - cut},${y + ch} ${x},${y + ch} ${x},${y + cut}" fill="${C.panel}" stroke="${C.red2}" stroke-width="1.2"/>
  <polygon points="${sx + sc},${sy} ${sx + ss},${sy} ${sx + ss},${sy + ss - sc} ${sx + ss - sc},${sy + ss} ${sx},${sy + ss} ${sx},${sy + sc}" fill="${C.dark}" stroke="${C.dim}" stroke-width="1"/>
  <rect x="${sx}" y="${sy}" width="${ss}" height="${ss}" fill="url(#hatch)" opacity=".25"/>
  ${icon ? `<g transform="translate(${sx + 9} ${sy + 9}) scale(${26 / vb})" filter="url(#glow)"><path d="${icon}" fill="${C.red}"/></g>` : ""}
  <rect x="${x + cw - 24}" y="${y + 10}" width="12" height="4" fill="${C.red}" class="blink" style="animation-delay:${(i * 0.17).toFixed(2)}s"/>
  <text x="${sx + ss + 14}" y="${y + 27}" class="m" font-size="11" fill="${C.faint}" letter-spacing="1">MOD_${String(i + 1).padStart(2, "0")} <tspan fill="${C.dim}">//</tspan> ${esc(kind)}</text>
  <text x="${sx + ss + 14}" y="${y + 50}" class="h6" font-size="20" fill="${C.text}" letter-spacing="1.5">${esc(name)}</text>
  <line x1="${sx + ss + 14}" y1="${y + 58}" x2="${x + cw - 18}" y2="${y + 58}" stroke="${C.dim}" stroke-width="1" stroke-dasharray="2 4"/>
</g>`;
  });
  return svg(W, H, body, "", "Stack");
}

function wrap(text, max) {
  const out = []; let line = "";
  for (const w of text.split(" ")) {
    if ((line + " " + w).trim().length > max) { out.push(line.trim()); line = w; } else line += " " + w;
  }
  if (line.trim()) out.push(line.trim());
  return out;
}

function projectCard(p, i) {
  const W = 320, H = 150;
  const desc = wrap(p.desc, 40).slice(0, 3);
  const body = `
${frame(4, 4, W - 8, H - 8, 16)}
<rect x="4" y="4" width="${W - 8}" height="${H - 8}" fill="url(#grid)"/>
<text x="20" y="28" class="m" font-size="11" fill="${C.faint}" letter-spacing="1">// SHARD_${String(i + 1).padStart(2, "0")}</text>
<rect x="${W - 64}" y="16" width="44" height="17" fill="${C.red}"/>
<text x="${W - 42}" y="29" class="m" font-size="11" fill="#000" text-anchor="middle">${esc(p.tag)}</text>
<text x="20" y="58" class="h" font-size="24" fill="${C.red}" letter-spacing="2">${esc(p.name)}</text>
${desc.map((l, k) => `<text x="20" y="${82 + k * 16}" class="m" font-size="12" fill="${C.soft}">${esc(l)}</text>`).join("\n")}
<text x="${W - 22}" y="${H - 18}" class="m" font-size="12" fill="${C.cyan}" text-anchor="end" letter-spacing="1">ACCESS &gt;&gt;<tspan class="blink">_</tspan></text>
<rect width="${W}" height="${H}" fill="url(#scan)"/>`;
  return svg(W, H, body, "", p.name);
}

function button(label, sub) {
  const W = 220, H = 48;
  const body = `
<polygon points="12,1 ${W - 1},1 ${W - 1},${H - 13} ${W - 13},${H - 1} 1,${H - 1} 1,12" fill="${C.panel}" stroke="${C.red}" stroke-width="1.5"/>
<rect x="1" y="1" width="6" height="${H - 2}" fill="${C.red}"/>
<text x="22" y="22" class="m" font-size="11" fill="${C.faint}" letter-spacing="1">${esc(sub)}</text>
<text x="22" y="38" class="h" font-size="18" fill="${C.text}" letter-spacing="2">${esc(label)}</text>
<text x="${W - 16}" y="38" class="m" font-size="14" fill="${C.red}" text-anchor="end">&gt;<tspan class="blink">_</tspan></text>`;
  return svg(W, H, body, "", label);
}

function footer() {
  const W = 1000, H = 64;
  const body = `
<rect width="${W}" height="${H}" fill="${C.bg}"/>
<rect y="0" width="${W}" height="18" fill="url(#stripes)"/>
<rect y="18" width="${W}" height="4" fill="#000"/>
<text x="16" y="50" class="m" font-size="13" fill="${C.soft}" letter-spacing="2">END OF TRANSMISSION <tspan fill="${C.faint}">//</tspan> ONURB-SYS <tspan fill="${C.faint}">//</tspan> <tspan fill="${C.red}">CONNECTION CLOSED</tspan><tspan class="blink" fill="${C.red}"> █</tspan></text>
<text x="${W - 16}" y="52" class="jp" font-size="18" fill="${C.red}" text-anchor="end">${esc(PROFILE.kana)}</text>
<rect width="${W}" height="${H}" fill="url(#scan)"/>`;
  return svg(W, H, body, "", "footer");
}

// ───────────────────────── DADOS ─────────────────────────
const QUERY = `query($login:String!){
  user(login:$login){
    followers{totalCount}
    repositories(ownerAffiliations:OWNER,isFork:false,first:100,orderBy:{field:PUSHED_AT,direction:DESC}){
      totalCount
      nodes{ stargazerCount languages(first:10,orderBy:{field:SIZE,direction:DESC}){ edges{ size node{ name } } } }
    }
    contributionsCollection{
      totalCommitContributions totalPullRequestContributions totalIssueContributions restrictedContributionsCount
      contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } }
    }
  }
}`;

async function fetchData() {
  if (process.env.MOCK_FILE) return JSON.parse(readFileSync(process.env.MOCK_FILE, "utf8")).data.user;
  const tokens = [...new Set([process.env.GITHUB_TOKEN, process.env.FALLBACK_TOKEN].filter(Boolean))];
  if (!tokens.length) throw new Error("GITHUB_TOKEN não definido");
  for (let attempt = 1; attempt <= 4; attempt++) {
    const token = tokens[(attempt - 1) % tokens.length]; // se o PAT expirar, cai pro token padrão do Actions
    try {
      const r = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "onurb-sys" },
        body: JSON.stringify({ query: QUERY, variables: { login: USER } }),
      });
      const j = await r.json();
      if (!r.ok || j.errors) throw new Error(JSON.stringify(j.errors || j));
      return j.data.user;
    } catch (e) {
      console.warn(`tentativa ${attempt} falhou: ${e.message}`);
      if (attempt === 4) throw e;
      await new Promise((res) => setTimeout(res, attempt * 5000));
    }
  }
}

function crunch(u) {
  const cc = u.contributionsCollection;
  const days = cc.contributionCalendar.weeks.flatMap((w) => w.contributionDays).sort((a, b) => a.date.localeCompare(b.date));
  let i = days.length - 1;
  if (i >= 0 && days[i].contributionCount === 0) i--; // o dia de hoje ainda pode estar zerado
  let current = 0;
  while (i >= 0 && days[i].contributionCount > 0) { current++; i--; }
  let longest = 0, run = 0;
  for (const d of days) { run = d.contributionCount > 0 ? run + 1 : 0; longest = Math.max(longest, run); }

  const langs = {};
  let stars = 0;
  for (const r of u.repositories.nodes) {
    stars += r.stargazerCount;
    for (const e of r.languages.edges) langs[e.node.name] = (langs[e.node.name] || 0) + e.size;
  }
  const total = Object.values(langs).reduce((a, b) => a + b, 0) || 1;
  const topLangs = Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, size]) => ({ name, pct: (size / total) * 100 }));
  const last7 = days.slice(-7).reduce((a, d) => a + d.contributionCount, 0);

  return {
    days, current, longest, stars, topLangs, last7,
    repos: u.repositories.totalCount,
    followers: u.followers.totalCount,
    contrib: cc.contributionCalendar.totalContributions,
    commits: cc.totalCommitContributions + cc.restrictedContributionsCount,
    prs: cc.totalPullRequestContributions,
    issues: cc.totalIssueContributions,
  };
}

function syncStamp() {
  const d = new Date();
  const s = d.toLocaleString("sv-SE", { timeZone: "America/Sao_Paulo", hour12: false }).slice(0, 16);
  return `LAST SYNC ${s} BRT`;
}

// ───────────────────────── PEÇAS DINÂMICAS ─────────────────────────
function status(s) {
  const W = 490, H = 340, x1 = 28, x2 = W - 28;
  const state = s.last7 > 0 ? ["OPTIMAL", C.cyan] : ["IDLE", C.red];
  const rows = [
    ["SERVICE STATUS", "RUNNING"],
    ["CONTRIBUTIONS [1Y]", s.contrib],
    ["COMMITS [1Y]", s.commits],
    ["PULL REQUESTS [1Y]", s.prs],
    ["PUBLIC REPOS", s.repos],
    ["STARS EARNED", s.stars],
    ["CURRENT STREAK", `${s.current} DAYS`],
    ["LONGEST STREAK", `${s.longest} DAYS`],
  ];
  let body = `
<rect width="${W}" height="${H}" fill="${C.bg}"/>
${frame(6, 6, W - 12, H - 12, 22)}
<rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="url(#grid)"/>
<text x="${W / 2}" y="40" class="m" font-size="15" fill="${C.red}" text-anchor="middle" letter-spacing="3">SYSTEM STATUS</text>
<line x1="${x1}" y1="52" x2="${x2}" y2="52" stroke="${C.red2}" stroke-dasharray="6 3"/>`;
  rows.forEach(([k, v], i) => {
    const y = 82 + i * 25;
    body += typed(x1, y, x2 - x1 + 4, 0.2 + i * 0.18, leader(x1, x2, y, k, v, 14, i === 0 ? { valueColor: C.cyan } : {}), 0.35);
  });
  const yb = 82 + rows.length * 25 + 4;
  body += `
<line x1="${x1}" y1="${yb - 8}" x2="${x2}" y2="${yb - 8}" stroke="${C.dim}"/>
<text x="${x1}" y="${yb + 14}" class="m" font-size="14" fill="${C.text}" letter-spacing="1">OVERALL SYSTEM STATUS: <tspan fill="${state[1]}" class="blink">${state[0]}</tspan></text>
<text x="${x2}" y="${H - 20}" class="m" font-size="11" fill="${C.faint}" text-anchor="end" letter-spacing="1">${syncStamp()}</text>
<rect width="${W}" height="${H}" fill="url(#scan)"/>`;
  return svg(W, H, body, "", "System status");
}

function languages(s) {
  const W = 490, H = 340, x1 = 28, x2 = W - 28, blocks = 24;
  let body = `
<rect width="${W}" height="${H}" fill="${C.bg}"/>
${frame(6, 6, W - 12, H - 12, 22)}
<rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="url(#grid)"/>
<text x="${W / 2}" y="40" class="m" font-size="15" fill="${C.red}" text-anchor="middle" letter-spacing="3">LANGUAGE MATRIX</text>
<line x1="${x1}" y1="52" x2="${x2}" y2="52" stroke="${C.red2}" stroke-dasharray="6 3"/>`;
  const list = s.topLangs.length ? s.topLangs : [{ name: "NO DATA", pct: 0 }];
  list.forEach((l, i) => {
    const y = 84 + i * 38;
    const filled = Math.max(l.pct > 0 ? 1 : 0, Math.round((l.pct / 100) * blocks));
    const bw = (x2 - x1 - (blocks - 1) * 3) / blocks;
    let bars = "";
    for (let b = 0; b < blocks; b++) {
      const on = b < filled;
      bars += `<rect x="${(x1 + b * (bw + 3)).toFixed(1)}" y="${y + 8}" width="${bw.toFixed(1)}" height="9" fill="${on ? C.red : C.dark}"${on ? "" : ` stroke="${C.dim}" stroke-width=".6"`}>${on ? `<set attributeName="opacity" to="0" begin="0s"/><animate attributeName="opacity" from="0" to="1" begin="${(0.3 + i * 0.15 + b * 0.025).toFixed(2)}s" dur=".15s" fill="freeze"/>` : ""}</rect>`;
    }
    body += `
<text x="${x1}" y="${y}" class="m" font-size="14" fill="${C.text}" letter-spacing="1">${esc(l.name.toUpperCase())}</text>
<text x="${x2}" y="${y}" class="m" font-size="14" fill="${C.red}" text-anchor="end">${l.pct.toFixed(1)}%</text>
${bars}`;
  });
  body += `
<text x="${x2}" y="${H - 20}" class="m" font-size="11" fill="${C.faint}" text-anchor="end" letter-spacing="1">BY BYTES // PUBLIC REPOS</text>
<rect width="${W}" height="${H}" fill="url(#scan)"/>`;
  return svg(W, H, body, "", "Languages");
}

function activity(s) {
  const W = 1000, H = 300, N = 31;
  const days = s.days.slice(-N);
  const L = 64, R = W - 34, T = 74, B = H - 66;
  const max = Math.max(4, ...days.map((d) => d.contributionCount));
  const step = Math.ceil(max / 4);
  const top = step * 4;
  const X = (i) => L + (i * (R - L)) / Math.max(1, days.length - 1);
  const Y = (v) => B - (v / top) * (B - T);
  const pts = days.map((d, i) => [X(i), Y(d.contributionCount)]);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const area = `${line} L${X(days.length - 1).toFixed(1)} ${B} L${L} ${B} Z`;
  const total = days.reduce((a, d) => a + d.contributionCount, 0);
  const len = pts.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);

  let grid = "";
  for (let k = 0; k <= 4; k++) {
    const v = k * step, y = Y(v);
    grid += `<line x1="${L}" y1="${y}" x2="${R}" y2="${y}" stroke="${C.dim}" stroke-opacity=".6" stroke-dasharray="${k ? "3 5" : "0"}"/>
<text x="${L - 12}" y="${y + 4}" class="m" font-size="11" fill="${C.soft}" text-anchor="end">${v}</text>`;
  }
  let xl = "";
  days.forEach((d, i) => {
    if (i % 5 === 0 || i === days.length - 1) {
      const [, mm, dd] = d.date.split("-");
      xl += `<text x="${X(i)}" y="${B + 21}" class="m" font-size="11" fill="${C.soft}" text-anchor="middle">${dd}/${mm}</text>
<line x1="${X(i)}" y1="${B}" x2="${X(i)}" y2="${B + 6}" stroke="${C.soft}"/>`;
    }
  });
  const dots = pts.map((p, i) => `<rect x="${(p[0] - 3).toFixed(1)}" y="${(p[1] - 3).toFixed(1)}" width="6" height="6" fill="${days[i].contributionCount ? C.red : C.bg}" stroke="${C.red}" stroke-width="1.2"><set attributeName="opacity" to="0" begin="0s"/><animate attributeName="opacity" from="0" to="1" begin="${(0.2 + (i / pts.length) * 1.8).toFixed(2)}s" dur=".2s" fill="freeze"/></rect>`).join("");

  const body = `
<rect width="${W}" height="${H}" fill="${C.bg}"/>
<defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.red}" stop-opacity=".45"/><stop offset="1" stop-color="${C.red}" stop-opacity="0"/></linearGradient></defs>
${frame(6, 6, W - 12, H - 12, 24)}
<rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="url(#grid)"/>
<text x="30" y="42" class="h" font-size="22" fill="${C.red}" letter-spacing="3">NEURAL ACTIVITY <tspan class="m" font-size="13" fill="${C.soft}" letter-spacing="1">// CONTRIBUTIONS, LAST ${days.length} DAYS</tspan></text>
<text x="${W - 30}" y="42" class="m" font-size="13" fill="${C.red}" text-anchor="end" letter-spacing="1">TOTAL ${total} // PEAK ${Math.max(0, ...days.map((d) => d.contributionCount))} // STREAK ${s.current}D</text>
${grid}
<path d="${area}" fill="url(#ag)"><set attributeName="opacity" to="0" begin="0s"/><animate attributeName="opacity" from="0" to="1" begin="1.2s" dur="1s" fill="freeze"/></path>
<path d="${line}" fill="none" stroke="${C.red}" stroke-width="2.4" stroke-linejoin="round" filter="url(#glow)" stroke-dasharray="${len.toFixed(0)}" stroke-dashoffset="0"><animate attributeName="stroke-dashoffset" from="${len.toFixed(0)}" to="0" dur="2s" fill="freeze"/></path>
${dots}
${xl}
<text x="30" y="${H - 18}" class="m" font-size="11" fill="${C.faint}" letter-spacing="1">${syncStamp()}</text>
<rect width="${W}" height="${H}" fill="url(#scan)"/>`;
  return svg(W, H, body, "", "Activity graph");
}

// ───────────────────────── MAIN ─────────────────────────
const [mode = "dynamic", out = mode === "static" ? "assets" : "dist"] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const write = (name, content) => { writeFileSync(join(out, name), content); console.log(`✓ ${join(out, name)} (${(content.length / 1024).toFixed(1)} KB)`); };

if (mode === "static" || mode === "all") {
  write("header.svg", header());
  write("stack.svg", stack());
  PROJECTS.forEach((p, i) => write(`project-${p.id}.svg`, projectCard(p, i)));
  write("btn-linkedin.svg", button("LINKEDIN", "UPLINK_01"));
  write("btn-mail.svg", button("GMAIL", "UPLINK_02"));
  write("btn-portfolio.svg", button("PORTFOLIO", "UPLINK_03"));
  write("footer.svg", footer());
  write("title-stack.svg", sectionTitle("INSTALLED CYBERWARE", 1000, "STACK // LOADOUT"));
  write("title-data.svg", sectionTitle("SYSTEM DIAGNOSTICS", 1000, "AUTO-SYNC // 2x DAY"));
  write("title-projects.svg", sectionTitle("DATA SHARDS", 1000, "PROJECTS // CLICK TO ACCESS"));
  write("title-contact.svg", sectionTitle("OPEN UPLINK", 1000, "CONTACT"));
}
if (mode === "dynamic" || mode === "all") {
  const s = crunch(await fetchData());
  write("status.svg", status(s));
  write("languages.svg", languages(s));
  write("activity.svg", activity(s));
}
