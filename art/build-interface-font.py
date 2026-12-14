"""Generate the interface font from an original grid of pixel glyphs."""
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
import unicodedata

# Each hexadecimal number is one five-pixel row, top to bottom.
alphabet = {
    'A':'0e11111f111111', 'B':'1e11111e11111e', 'C':'0f10101010100f',
    'D':'1e11111111111e', 'E':'1f10101e10101f', 'F':'1f10101e101010',
    'G':'0f10101711110f', 'H':'1111111f111111', 'I':'0e04040404040e',
    'J':'0702020212120c', 'K':'11121418141211', 'L':'1010101010101f',
    'M':'111b1515111111', 'N':'11191513111111', 'O':'0e11111111110e',
    'P':'1e11111e101010', 'Q':'0e11111115120d', 'R':'1e11111e141211',
    'S':'0f10100e01011e', 'T':'1f040404040404', 'U':'1111111111110e',
    'V':'11111111110a04', 'W':'11111115151b11', 'X':'11110a040a1111',
    'Y':'11110a04040404', 'Z':'1f01020408101f',
    '0':'0e11131519110e', '1':'040c040404040e', '2':'0e11010204081f',
    '3':'1e01010601011e', '4':'02060a121f0202', '5':'1f10101e01011e',
    '6':'0e10101e11110e', '7':'1f010204080808', '8':'0e11110e11110e',
    '9':'0e11110f01010e',
    '&':'0c12140815120d', '!':'04040404040004', '?':'0e110102040004',
    '.':'00000000000004', ',':'00000000000408', ':':'00000400040000',
    '-':'0000001f000000', '/':'01010204081010', '+':'0004041f040400',
    '%':'19190204081313', "'":'04040800000000', '’':'04040800000000',
    '•':'00000e0e0e0000', '◆':'00040e1f0e0400', '×':'00110a040a1100',
    '(':'02040808080402', ')':'08040202020408', '[':'0e08080808080e',
    ']':'0e02020202020e', ' ':'00000000000000',
    'a':'00000e010f110f', 'b':'10101e1111111e', 'c':'00000e1110100f',
    'd':'01010f1111110f', 'e':'00000e111f100f', 'f':'0609081c080808',
    'g':'00000f1111110f010e', 'h':'10101e11111111', 'i':'04000c0404040e',
    'j':'02000602020202120c', 'k':'101011121c1211', 'l':'0c04040404040e',
    'm':'00001a15151515', 'n':'00001e11111111', 'o':'00000e1111110e',
    'p':'00001e1111111e1010', 'q':'00000f1111110f0101', 'r':'00001619101010',
    's':'00000f100e011e', 't':'00081e08080906', 'u':'0000111111110f',
    'v':'00001111110a04', 'w':'0000111115150a', 'x':'0000110a040a11',
    'y':'0000111111110f010e', 'z':'00001f0204081f',
    '—':'0000001f000000', '–':'0000000e000000', '…':'00000000000015',
    '→':'0004021f020400', '←':'0004081f080400', '↑':'040e1504040400',
    '↓':'00040404150e04', '₡':'0a1f14101f140b', '★':'0404150e0e1500',
    '✓':'000103160c0800', '·':'00000004000000', '↵':'00000101091f0800',
    '“':'0a141400000000', '”':'0a0a1400000000', '„':'000000000a0a14',
    '_':'0000000000001f', '=':'00001f001f0000', '#':'0a0a1f0a1f0a0a',
    '°':'040a0400000000', '⁄':'01010204081010',
    '−':'0000001f000000', '›':'00080402040800', '‹':'00020408040200',
    '✚':'04040e1f0e0404', 'ϟ':'0604081e040810', '☾':'06081010110806',
    '●':'000e1f1f1f0e00', '◎':'0e11111511110e', '◉':'0e11151f15110e',
    '◈':'00040a150a0400', '▲':'04040e0e1f1f00', '▼':'001f1f0e0e0404',
    '▶':'10181c1e1c1810', '◀':'0103070f070301', '♫':'060507050d0c00',
    '⚠':'040e0e15111f00', '⚑':'101e121e101010',
    '☆':'0404150a0a1500', '▰':'00070f1f1e1c00', '▱':'00070d11161c00',
    '▟':'01010107071f1f', '↕':'040e1504150e04', '↟':'040e15040e1504',
    '↗':'0f030509100000', '↖':'1e181412010000',
    '↘':'0000100905030f', '↙':'0000011214181e',
    '⇄':'02011f001f1008', '»':'00120a050a1200', '«':'00090a140a0900',
    ';':'00000400000408', '"':'0a0a1400000000', '$':'040f140e051e04',
    '@':'0e11171717100f', '^':'040a1100000000', '*':'0004150e150400',
    '~':'0000000d160000', '|':'04040404040404', '<':'02040810080402',
    '>':'08040201020408', '\\':'10100804020101',


}
accents = {'\u0301':[2,4], '\u0307':[4], '\u0308':[10], '\u0328':[2,1]}
characters = alphabet.keys() | set('ĄĆĘŁŃÓŚŹŻąćęłńóśźżÄÖÜäöü')
glyphs, metrics, mapping = {}, {}, {}
for character in sorted(characters):
    base, *marks = unicodedata.normalize('NFD', character)
    if base in 'Łł':
        base = 'L' if base == 'Ł' else 'l'
    rows = bytes.fromhex(alphabet[base])
    pixels = [(x,6-y) for y,row in enumerate(rows) for x in range(5) if row & (16>>x)]
    for mark in marks:
        rows = accents[mark]
        start = -1 if mark == '\u0328' else 7+len(rows)
        pixels.extend((x,start-y) for y,row in enumerate(rows)
                      for x in range(5) if row & (16>>x))
    if character in 'Łł':
        pixels.extend([(1,3),(2,4)])
    if character in 'iljI!.,:’' or character == "'":
        left_edge = min(x for x,y in pixels)
        pixels = [(x-left_edge,y) for x,y in pixels]
    pen = TTGlyphPen(None)
    for x,y in set(pixels):
        left, bottom = x*128,y*128
        pen.moveTo((left,bottom))
        pen.lineTo((left,bottom+128))
        pen.lineTo((left+128,bottom+128))
        pen.lineTo((left+128,bottom))
        pen.closePath()
    name = f'u{ord(character):04X}'
    glyphs[name] = pen.glyph()
    left_edge = min((x for x,y in pixels), default=0)
    width = max((x for x,y in pixels), default=1) + 2
    metrics[name] = (width*128, left_edge*128)
    mapping[ord(character)] = name
glyphs['.notdef'] = TTGlyphPen(None).glyph()
metrics['.notdef'] = (768,0)
font = FontBuilder(1024,isTTF=True)
font.setupGlyphOrder(['.notdef', *sorted(set(glyphs)-{'.notdef'})])
font.setupCharacterMap(mapping)
font.setupGlyf(glyphs)
font.setupHorizontalMetrics(metrics)
font.setupHorizontalHeader(ascent=1280,descent=-256)
font.setupNameTable({'familyName':'Kowloon Pixel','styleName':'Regular',
                     'uniqueFontIdentifier':'Kowloon Pixel Regular',
                     'fullName':'Kowloon Pixel','psName':'KowloonPixel'})
font.setupOS2(sTypoAscender=1024,sTypoDescender=-256,usWinAscent=1280,usWinDescent=256)
font.setupPost()
font.font.flavor = 'woff2'
font.save(Path(__file__).with_name('kowloon-pixel.woff2'))
