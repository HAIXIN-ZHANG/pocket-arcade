// Symbols share a 10x10 grid and a limited ink palette.
const colors: Record<string, string> = {
  k: '#101936',
  r: '#ff4259',
  g: '#42cc77',
  b: '#47ceff',
  v: '#b98bfc',
  y: '#ffd122',
  o: '#ff873b',
  w: '#fffbe9',
}
const pixels: Record<string, string> = {
  Cherries:
    '....kkk.../...kgggk../..k.kkkk../..k..k..../.kkk..k.../kwrrk.kkk./krrrkkwrrk/krrrkkrrrk/.kkk.krrrk/......kkk.',
  Star: '....kk..../...kyyk.../...kyyk.../kkkyyyykkk/kywyyyyyyk/.kyyyyyyk./..kyyyyk../.kyykkyyk./.kyk..kyk./.kk....kk.',
  Heart:
    '........../.kkk..kkk./krrrkkrrrk/kwrrrrrrrk/krrrrrrrrk/.krrrrrrk./..krrrrk../...krrk.../....kk....',
  Apple:
    '....k.kk../....kkgk../.kkkkkkk../kwrrrrrrk./kwrrrrrrrk/krrrrrrrrk/krrrrrrrrk/.krrrrrrk./..kk..kk..',
  Moon: '...kkkk.../..kyyk..../.kyyk...../kyyyk...../kyyyk...../kyyyyk..../kyyyyykkk./.kyyyyyyyk/..kkyyykk./....kkk...',
  Leaf: '.......kkk/....kkkggk/..kkgggggk/.kggggkwgk/.kgggkwggk/kgggkgggk./kggkgggk../.kkggkk.../.k.kk...../k.........',
  Flower:
    '...kkkk.../...kvvk.../.kkkvvkkk./kvvkyykvvk/kvvkyykvvk/.kkkvvkkk./...kvvk.../...kkkk.../....kgkggk/....kkkkk.',
  Mushroom:
    '...kkkk.../.kkrwwrkk./krwrwwrwrk/krwrrrrwrk/krrrwwrrrk/kkkkkkkkkk/..kwwwwk../..kwkkwk../..kwwwwk../...kkkk...',
  Diamond:
    '....kk..../...kbbk.../..kbwbbk../.kbwbbbbk./kbbbbbbbbk/.kbbbbbbk./..kbbbbk../...kbbk.../....kk....',
  Sun: '....kk..../.k..kk..k./...kkkk.../..kyyyyk../kkkyyyykkk/kkkyyyykkk/..kyyyyk../...kkkk.../.k..kk..k./....kk....',
  Fish: '........../..kkkk...k/.kbbbbk.kk/kbwkbbbkbk/kbbbbbbbbk/kbbbbbbkbk/.kbbbbk.kk/..kkkk...k',
  Cloud: '........../...kkkk.../..kwwwwk../.kkwwwwkk./kwwwwwwwwk/kwwwwwwwwk/kbbbbbbbbk/.kkkkkkkk.',
  Gem: '........../..kkkkkk../.kvwvvvvk./kvwvvvvvvk/kkkkkkkkkk/.kvvvvvvk./..kvvvvk../...kvvk.../....kk....',
  Crown:
    '....kk..../k..kyyk..k/kk.kyyk.kk/kykyyyykyk/kyyyyyyyyk/kyybyybyyk/kyyyyyyyyk/.kkkkkkkk./.kyyyyyyk./.kkkkkkkk.',
  Pear: '.....k..../....kkggk./...kggkk../...kggk.../..kwgggk../.kwgggggk./kggggggggk/kggggggggk/.kggggggk./..kkkkkk..',
  Carrot:
    '......kk../......kgkk/....kkgggk/...kookkk./..koooook./.koookok../.kookkk.../kookk...../kok......./kk........',
  Orange:
    '....kkgkk./.....kk.../...kkkk.../.kkooookk./.kwoooook./.kooooook./.kooooook./.kkooookk./...kkkk...',
  Music:
    '......kkkk/..kkkkvvvk/..kvvvvkkk/..kkkkk..k/..k......k/..k....kkk/.kkk..kvvk/kvvk..kkkk/kkkk......',
}
export function Pixel({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 10 10" aria-hidden="true" shapeRendering="crispEdges">
      {pixels[name]
        .split('/')
        .map((line, y) =>
          [...line].map(
            (c, x) =>
              c !== '.' && <rect key={x} x={x} y={y} width="1" height="1" fill={colors[c]} />,
          ),
        )}
    </svg>
  )
}
