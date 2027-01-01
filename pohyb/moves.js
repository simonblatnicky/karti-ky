// Coordinates are in millimetres, for the subject's right side. The left side is mirrored.
export const areas=['Krk a hlava','Břicho a záda','Rameno a lopatka','Kyčel a pánev','Předloktí a bérec']
export const moves=[]
let area=0
function add(id,parts,view,from,to,actions,tip){
 moves.push({id:id.length>3&&!id.startsWith('mm-')?'m-'+id:id,parts:[parts].flat(),area,view,from,to,actions,tip})
}
add('sternocleidomastoideus',604,-22,[-21,1395,66],[-52,1568,-9],{scm:'Rotace a úklon',neckOpp:'Jen rotace',tilt:'Jen úklon',chin:'Oboustranně · předklon'},'Sleduj nos a ucho. Nos míří na opačnou stranu, ucho se přibližuje k rameni na straně aktivního svalu.')
add('splenius-capitis',603,-145,[-7,1418,-61],[-52,1565,-16],{neckSame:'Rotace na stejnou stranu',tilt:'Úklon',headBack:'Oboustranně · záklon'},'Obličej se otáčí ke straně aktivního svalu. Porovnej směr s SCM.')
add('semispinalis-capitis',400,160,[-35,1462,-31],[-21,1567,-61],{neckOpp:'Rotace na opačnou stranu',headBack:'Oboustranně · záklon'},'Sval leží hluboko vzadu. Při jednostranné kontrakci míří obličej od aktivní strany.')
add('obliquus-capitis-inferior',379,155,[-4,1517,-40],[-40,1548,-10],{aa:'AA · rotace atlasu'},'Atlas se s hlavou otáčí kolem zubu čepovce. Tento sval se neupíná na lebku.')
add('rectus-capitis-posterior-minor',393,153,[-4,1548,-38],[-20,1566,-59],{ao:'AO · záklon'},'Sleduj pohyb lebky vůči atlasu. Porovnej s rotací v AA kloubu.')
add('rectus-capitis-posterior-major',392,160,[-4,1517,-40],[-34,1562,-52],{aa:'Rotace na stejnou stranu',ao:'Záklon hlavy'},'Spojuje čepovec s týlní kostí. Zobrazené složky pohybu si zkus zvlášť.')
add('obliquus-capitis-superior',380,-140,[-40,1547,-9],[-33,1568,-55],{ao:'AO · záklon',aoTilt:'AO · úklon'},'Při úklonu se ucho přibližuje k rameni na stejné straně.')
area=1
add('oe',567,-30,[-116,1224,52],[-26,917,83],{opp:'Rotace na opačnou stranu',lean:'Úklon',bend:'Oboustranně · flexe'},'Pánev stojí. Pravý zevní šikmý sval otáčí hrudník doleva spolu s levým vnitřním šikmým svalem.')
add('oi',371,-34,[-106,993,4],[-82,1200,92],{same:'Rotace na stejnou stranu',lean:'Úklon',bend:'Oboustranně · flexe'},'Při fixované pánvi se hrudník otáčí ke straně aktivního svalu.')
add('mm-multifidi',[376,377,378],165,[-32,1052,-37],[-5,1137,-52],{multi:'Rotace na opačnou stranu',straight:'Oboustranně · extenze'},'Krátké snopce propojují obratle. Ukázka sčítá malé pohyby více segmentů, body označují jeden příklad.')
add('quadratus-lumborum',391,-151,[-62,968,-35],[-64,1140,-27],{lean:'Fixovaná pánev · úklon',hike:'Fixovaný hrudník · zdvih pánve'},'Sleduj vzdálenost mezi 12. žebrem a hřebenem kyčelní kosti. Přibližuje se pohyblivý konec.')
add('ra',595,-65,[-14,868,53],[-31,1248,123],{bend:'Fixovaná pánev · flexe',retro:'Fixovaný hrudník · retroverze'},'Při retroverzi se stydká kost zvedá směrem k hrudníku. Při flexi se hrudník sklání k pánvi.')
area=2
add('supraspinatus',411,-158,[-89,1397,-52],[-185,1400,4],{abd15:'Zahájení abdukce'},'Sleduj začátek upažení. Rotační účinek se mění s polohou paže, pro zevní rotaci zvol infraspinatus.')
add('infraspinatus',581,-145,[-85,1348,-75],[-186,1390,-12],{er:'Zevní rotace'},'Loket zůstává u boku, předloktí míří ven. Otáčí se humerus v rameni.')
add('teres-minor',611,-142,[-113,1316,-61],[-186,1380,-21],{er:'Zevní rotace',add:'Addukce'},'Sleduj tah zezadu na velký hrbolek. Porovnej s m. teres major.')
add('subscapularis',408,-26,[-83,1336,-53],[-159,1387,19],{ir:'Vnitřní rotace',add:'Addukce'},'Sval leží mezi lopatkou a žebry. Při vnitřní rotaci míří předloktí k břichu.')
add('teres-major',610,-147,[-93,1277,-70],[-168,1348,0],{ir:'Vnitřní rotace',add:'Addukce',extArm:'Extenze'},'Úpon leží vpředu na humeru. Porovnej opačnou rotaci u m. teres minor.')
add('pmj',[444,627,432],-25,[-34,1296,121],[-181,1346,13],{ir:'Vnitřní rotace',add:'Addukce',armFlex:'Klíčková část · flexe'},'Při flexi se zvýrazní klíčková část. Při addukci se paže vrací k trupu.')
add('sa',601,-92,[-121,1229,43],[-80,1281,-65],{pro:'Protrakce',up:'Vzestupná rotace'},'Lopatka klouže kolem hrudníku. Při vzestupné rotaci se dolní úhel posouvá zevně.')
add('trapezius',[446,629,440],180,[-3,1404,-76],[-138,1412,-30],{elev:'Horní část · elevace',retract:'Střední část · retrakce',depress:'Dolní část · deprese',up:'Souhra · vzestupná rotace'},'Horní a dolní snopce pomáhají natáčet jamku vzhůru. Střední část přitahuje lopatku k páteři.')
for(const [part,i,y] of [['major',394,1338],['minor',395,1396]])add('rhomboideus-'+part,i,164,[-4,y+60,-65],[-65,y,-70],{retract:'Retrakce',elev:'Elevace'},'Sleduj vnitřní okraj lopatky vůči páteři. Porovnej s protrakcí u m. serratus anterior.')
area=3
for(const [name,i,start] of [['iliacus',366,[-111,982,12]],['psoas-major',389,[-28,1107,11]]])add(name,i,-28,start,[-91,821,-15],{hipER:'Zevní rotace',hipFlex:'Fixovaná pánev · flexe',pelvis:'Fixovaný femur · předklon pánve',hipAdd:'Pomocná addukce'},'Při zevní rotaci sleduj čéšku. Ve flexi se stehno přibližuje k trupu. Při fixaci femuru se naopak naklání pánev.')
add('gluteus-maximus',577,-138,[-45,968,-78],[-122,776,-42],{hipExt:'Extenze',hipER:'Zevní rotace',hipAbd:'Horní snopce · abdukce',hipAdd:'Dolní snopce · addukce'},'Při extenzi se stehno pohybuje dozadu. Model ukazuje celý sval i při ukázce funkce jednotlivých snopců.')
add('gluteus-medius',578,-106,[-103,994,-31],[-137,868,-13],{hipAbd:'Abdukce',hipIR:'Přední snopce · vnitřní rotace',hipER:'Zadní snopce · zevní rotace'},'Sleduj směr čéšky. Přední a zadní snopce mohou mít opačný rotační účinek. Zvýrazněný je celý sval.')
add('gluteus-minimus',365,-62,[-106,965,-8],[-135,882,13],{hipIR:'Vnitřní rotace',hipAbd:'Abdukce'},'Při vnitřní rotaci se čéška stáčí ke střední rovině.')
add('piriformis',385,-142,[-38,930,-34],[-127,891,-10],{hipER:'Zevní rotace v neutrálu',pir:'Abdukce při flexi'},'Změň výchozí polohu kyčle. Při ohnuté kyčli se koleno vzdaluje od střední roviny.')
add('tensor-fasciae-latae',609,-56,[-132,984,32],[-145,844,26],{hipIR:'Vnitřní rotace',hipAbd:'Abdukce',hipFlex:'Flexe'},'Sval přechází do tractus iliotibialis. Zkus oddělit otočení stehna od unožení.')
add('adductor-magnus',548,-7,[-53,836,-18],[-88,480,-4],{hipAdd:'Addukce',hipExt:'Zadní část · extenze'},'Při addukci se stehno vrací ke střední rovině. Zadní část pomáhá s extenzí.')
area=4
add('pronator-teres',[454,633],-14,[-190,1124,-6],[-253,1003,12],{pron:'Pronace'},'Radius se kříží s ulnou. Sleduj palec, pažní kost zůstává na místě.')
add('supinator',410,-15,[-239,1120,-12],[-244,1040,-4],{sup:'Supinace'},'Začínáš v pronaci. Radius a ulna se vracejí do téměř rovnoběžné polohy.')
for(const [name,i,x,act,title] of [['radialis',571,-278,'rad','Radiální dukce'],['ulnaris',[453,632],-236,'uln','Ulnární dukce']])add('flexor-carpi-'+name,i,-29,[-193,1120,0],[x,871,51],{[act]:title+' a flexe',wrist:'Oba flexory · čistá flexe'},'Při vyváženém tahu obou flexorů se boční složky vyruší a palmární flexe se sčítá.')
add('tibialis-anterior',613,-35,[-99,394,27],[-69,44,55],{ta:'Inverze a dorzální flexe'},'Vnitřní hrana se zvedá a nárt se přibližuje k bérci.')
add('tibialis-posterior',412,132,[-80,381,-12],[-52,51,39],{tp:'Inverze a plantární flexe'},'Vnitřní hrana se zvedá, špička míří dolů. Porovnej s m. tibialis anterior.')
add('fibularis-longus',569,-68,[-111,407,-15],[-76,24,52],{fl:'Everze a plantární flexe'},'Zvedá se zevní hrana. Šlacha míří pod chodidlem k prvnímu metatarzu.')

