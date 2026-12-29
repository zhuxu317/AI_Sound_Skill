// Shared by the standalone games and comparison player. No network at runtime.
const UI=(()=>{
 const languages={en:'English','zh-CN':'简体中文','zh-TW':'繁體中文',ja:'日本語',ko:'한국어',de:'Deutsch',fr:'Français',es:'Español','pt-BR':'Português',it:'Italiano'};
 const strings=Object.fromEntries(Object.keys(languages).map(k=>[k,{}]));
 function add(keys,rows){
   const ids=keys.split(' ');
   Object.keys(languages).forEach((lang,i)=>{
     const values=rows[i].split('|');
     if(values.length!==ids.length)throw Error('Incomplete translation '+lang+' '+ids[0]+': '+values.length+'/'+ids.length);
     ids.forEach((key,n)=>strings[lang][key]=values[n]);
   });
 }
 add('sports duel synth skill volume normal heavy compare all stop space replay score good retry repeat ready pause noSound listen done preview stopped pads credits select intensity sample clip nc',[
 'Five sports|Moon Duel|Synth|Skill|Volume|Normal|Power|Compare|Play all four|Stop|Space|Replay other mix|Hits|Nice shot!|Try again|Replay|Tap in the bright zone|Tap to resume sound|Audio unavailable|Listen for contact|Replay complete|Preview · no points|Stopped|Listen by action|Credits and licenses|Choose a sport|Power|Recording|Clip|Noncommercial',
 '五项挑战|月下拼刀|合成声|Skill 实录|音量|普通|强击|对比|连听四项|停止试听|空格|换轨重听|命中|好球！|差一点，再试一次|重听|指针进入亮区时出手|点击球场恢复声音|当前浏览器无法开启声音|跟着球听每次接触|重听完成|单项试听 · 不计分|已停止试听|单独听一个动作|录音来源与许可|选择项目|击球力度|录音|片段|非商用',
 '五項挑戰|月下交鋒|合成音|Skill 實錄|音量|普通|強擊|比較|連聽四項|停止試聽|空白鍵|換軌重播|命中|好球！|差一點，再試一次|重播|指針進入亮區時出手|點擊球場恢復聲音|目前無法開啟聲音|聽聽每次觸球聲|重播結束|單項試聽 · 不計分|已停止試聽|試聽單一動作|錄音來源與授權|選擇項目|擊球力道|錄音|片段|非商用',
 'スポーツ5種|月夜の決闘|合成音|Skill 実録|音量|通常|強打|比較|4種を聴く|停止|スペース|別の音で再生|成功|ナイス！|もう一度|リプレイ|光る範囲でタップ|タップして音を再開|音声を再生できません|打音に注目|再生終了|試聴・得点なし|停止しました|動作別に聴く|録音元とライセンス|競技を選択|強さ|録音|音源|非商用',
 '스포츠 5종|달빛 결투|합성음|Skill 녹음|음량|보통|강타|비교|4종 연속 재생|정지|스페이스|다른 음향으로 재생|성공|좋아요!|다시 도전|다시 보기|밝은 구간에서 탭하세요|탭하여 소리 재개|오디오를 재생할 수 없습니다|타격음에 집중하세요|재생 완료|미리 듣기 · 점수 없음|정지됨|동작별로 듣기|녹음 출처와 라이선스|종목 선택|강도|녹음|클립|비상업용',
 'Fünf Sportarten|Mondduell|Synthese|Skill|Lautstärke|Normal|Kraftvoll|Vergleich|Alle vier anhören|Stopp|Leertaste|Andere Tonspur|Treffer|Treffer!|Noch einmal|Wiederholung|Im hellen Bereich tippen|Für Ton tippen|Kein Ton verfügbar|Auf den Aufprall achten|Wiederholung beendet|Vorschau · ohne Punkte|Gestoppt|Einzelne Aktionen|Quellen und Lizenzen|Sportart wählen|Stärke|Aufnahme|Clip|Nicht kommerziell',
 'Cinq sports|Duel au clair de lune|Synthèse|Skill|Volume|Normal|Puissant|Comparer|Écouter les quatre|Arrêter|Espace|Rejouer avec l’autre piste|Points|Bravo !|Réessaie|Reprise|Touche la zone claire au bon moment|Toucher pour rétablir le son|Audio indisponible|Écoute chaque impact|Reprise terminée|Écoute sans points|Arrêté|Écouter chaque geste|Sources et licences|Choisir un sport|Puissance|Prise de son|Extrait|Non commercial',
 'Cinco deportes|Duelo lunar|Síntesis|Skill|Volumen|Normal|Fuerte|Comparar|Oír los cuatro|Detener|Espacio|Repetir con la otra pista|Aciertos|¡Bien!|Inténtalo otra vez|Repetición|Pulsa en la zona clara|Pulsa para reanudar el audio|Audio no disponible|Escucha cada impacto|Fin de la repetición|Prueba sin puntos|Detenido|Escuchar cada acción|Fuentes y licencias|Elige un deporte|Fuerza|Grabación|Clip|No comercial',
 'Cinco esportes|Duelo ao luar|Síntese|Skill|Volume|Normal|Forte|Comparar|Ouvir os quatro|Parar|Espaço|Repetir com outro som|Acertos|Boa!|Tente de novo|Replay|Toque na zona clara|Toque para ativar o som|Áudio indisponível|Ouça cada impacto|Fim do replay|Prévia sem pontos|Parado|Ouvir por ação|Fontes e licenças|Escolha um esporte|Força|Gravação|Trecho|Não comercial',
 'Cinque sport|Duello al chiaro di luna|Sintesi|Skill|Volume|Normale|Potente|Confronta|Ascolta tutti e quattro|Stop|Spazio|Riascolta con altra traccia|Punti|Bravo!|Riprova|Replay|Tocca nella zona chiara|Tocca per riattivare il suono|Audio non disponibile|Ascolta ogni impatto|Replay finito|Anteprima senza punti|Fermato|Ascolta per azione|Fonti e licenze|Scegli lo sport|Forza|Registrazione|Clip|Non commerciale'
 ]);
 add('s0 s1 s2 s3 s4 a0 a1 a2 a3 a4 p0 p1 p2 p3',[
 'Basketball|Football|Tennis|Table tennis|Golf|Jump shot|Kick|Return|Rally|Swing|Drive & shoot|Power kick|Sweet spot|Smash',
 '篮球|足球|网球|乒乓球|高尔夫|跳投|射门|回球|对拉|挥杆|重运跳投|大力抽射|甜区重击|正手扣杀',
 '籃球|足球|網球|桌球|高爾夫|跳投|射門|回球|對拉|揮桿|重運跳投|大力抽射|甜區強擊|正手扣殺',
 'バスケ|サッカー|テニス|卓球|ゴルフ|シュート|キック|リターン|ラリー|スイング|ドリブルシュート|強烈なキック|芯で強打|スマッシュ',
 '농구|축구|테니스|탁구|골프|점프슛|슈팅|리턴|랠리|스윙|드리블 슛|강슛|정타|스매시',
 'Basketball|Fußball|Tennis|Tischtennis|Golf|Sprungwurf|Schuss|Rückschlag|Ballwechsel|Schwung|Dribbling & Wurf|Kraftschuss|Volltreffer|Schmetterball',
 'Basket|Football|Tennis|Tennis de table|Golf|Tir en suspension|Tir|Retour|Échange|Swing|Dribble et tir|Frappe puissante|Frappe centrée|Smash',
 'Baloncesto|Fútbol|Tenis|Tenis de mesa|Golf|Tiro en salto|Disparo|Devolución|Peloteo|Swing|Bote y tiro|Disparo potente|Golpe centrado|Remate',
 'Basquete|Futebol|Tênis|Tênis de mesa|Golfe|Arremesso|Chute|Devolução|Troca|Swing|Drible e arremesso|Chute forte|Golpe central|Cortada',
 'Basket|Calcio|Tennis|Tennis tavolo|Golf|Tiro in salto|Tiro|Risposta|Scambio|Swing|Palleggio e tiro|Tiro potente|Colpo centrato|Schiacciata'
 ]);
 add('how source',[
 '1 / 2 changes the sound. Q / E changes the sport. T switches power. Press R to hear the same play with the other mix. Replays and sound previews do not change your score.|CC0 recordings from BigSoundBank and Freesound, trimmed, leveled and faded for the game. The reference uses synthesized sound.',
 '按 1 / 2 换音效，Q / E 换项目，T 切换力度。按 R 用另一种音效重听上一球，分数不变。下方按钮可单独试听录音。|常规版使用 BigSoundBank 和 Freesound 的 CC0 素材，经截取、调节电平和淡出处理。基础合成声为本项目制作。',
 '按 1 / 2 換音效，Q / E 換項目，T 切換力道。按 R 用另一種音效重播上一球，不重複計分。|一般版使用 BigSoundBank 與 Freesound 的 CC0 素材，經剪輯、音量調整與淡出處理。對照組使用合成音。',
 '1 / 2 で音、Q / E で競技、T で強さを変更。R で直前のプレーを別の音で再生。得点は変わりません。|通常版は BigSoundBank と Freesound の CC0 録音を編集し、音量とフェードを調整。比較用に合成音を使用。',
 '1 / 2 음향 변경, Q / E 종목 변경, T 강도 변경. R로 직전 플레이를 다른 음향으로 다시 들으세요. 점수는 그대로입니다.|기본판은 BigSoundBank와 Freesound의 CC0 녹음을 잘라 음량과 페이드를 조정했습니다. 비교용은 합성음입니다.',
 '1 / 2 wechselt die Tonspur, Q / E die Sportart und T die Stärke. Mit R hörst du den letzten Spielzug mit der anderen Spur. Der Punktestand bleibt gleich.|Für die Standardversion wurden CC0-Aufnahmen von BigSoundBank und Freesound gekürzt, gepegelt und ausgeblendet. Die Vergleichsspur ist synthetisch.',
 '1 / 2 change la piste, Q / E le sport et T la puissance. R rejoue la dernière action avec l’autre piste, sans modifier le score.|En version standard, les sons CC0 de BigSoundBank et Freesound sont coupés et ajustés avec un fondu final. La piste de référence est synthétique.',
 '1 / 2 cambia la pista, Q / E el deporte y T la fuerza. R repite la última jugada con la otra pista sin cambiar el marcador.|La versión estándar usa grabaciones CC0 de BigSoundBank y Freesound con recortes, ajustes de nivel y fundidos. La referencia es sintética.',
 '1 / 2 troca o som, Q / E o esporte e T a força. R repete a jogada com o outro som, sem alterar a pontuação.|A versão padrão usa gravações CC0 do BigSoundBank e Freesound com cortes, ajuste de volume e fade. A referência é sintetizada.',
 '1 / 2 cambia traccia, Q / E cambia sport e T regola la forza. R ripete l’ultima azione con l’altra traccia senza modificare il punteggio.|La versione standard usa registrazioni CC0 di BigSoundBank e Freesound con tagli, regolazioni di volume e dissolvenze. La traccia di confronto è sintetica.'
 ]);
 add('basket_bounce basket_net shoe_squeak basket_run soccer_kick soccer_net tennis_hit tennis_bounce ping_hit ping_soft ping_hard ping_table ping_rally golf_swing golf_hit golf_cup badminton pool_break pool_click bowling baseball basket_pound soccer_drive tennis_sweet ping_smash',[
 'Court bounce|Swish|Shoe squeak|Dribble run|Instep kick|Goal net|Strings|Court bounce|Paddle hit|Soft rubber|Hard wood|Table bounce|Rally|Club swing|Ball strike|Cup drop|Badminton|Pool break|Pool balls|Bowling pins|Baseball|Hard dribble|Power kick|Sweet spot|Forehand smash',
 '硬地运球|空心入网|球鞋急停|连续运球|脚背击球|球网振动|拍线击球|落地弹跳|球拍触球|厚胶拍|硬木拍|球台反弹|连续对打|木杆挥击|杆面击球|球落洞杯|羽毛球击球|台球开球|台球碰撞|保龄球击瓶|棒球击球|大力运球|大力抽射|甜区重击|正手扣杀',
 '硬地運球|空心入網|球鞋急停|連續運球|腳背擊球|球網振動|拍線擊球|落地彈跳|球拍觸球|厚膠拍|硬木拍|球桌反彈|連續對打|木桿揮擊|桿面擊球|球落洞杯|羽球擊球|撞球開球|撞球碰撞|保齡球擊瓶|棒球擊球|大力運球|大力抽射|甜區強擊|正手扣殺',
 'バウンド|ネットを通る音|シューズの摩擦音|連続ドリブル|インステップ|ゴールネット|打球音|バウンド|ラケット|厚いラバー|硬い木材|台で弾む音|ラリー|スイング|インパクト|カップイン|バドミントン|ブレイクショット|ビリヤード|ボウリング|野球|強いドリブル|強烈なシュート|芯で強打|スマッシュ',
 '바운드|골망 통과|신발 마찰음|연속 드리블|발등 킥|골망|스트링|코트 바운드|라켓|부드러운 러버|단단한 목재|탁구대|랠리|스윙|임팩트|홀인|배드민턴|브레이크 샷|당구공|볼링 핀|야구|강한 드리블|강슛|정타|포핸드 스매시',
 'Aufprall|Korbnetz|Schuhquietschen|Dribbling|Spannstoß|Tornetz|Saiten|Aufsprung|Schläger|Weicher Belag|Hartholz|Tisch|Ballwechsel|Schwung|Treffer|Einlochen|Badminton|Billard-Anstoß|Billardkugeln|Bowlingpins|Baseball|Hartes Dribbling|Kraftschuss|Volltreffer|Vorhand-Schmetterball',
 'Rebond|Panier|Semelle|Dribbles|Coup de pied|Filet|Cordage|Rebond|Raquette|Caoutchouc souple|Bois dur|Rebond sur table|Échange|Swing|Frappe|Dans le trou|Badminton|Casse au billard|Billes de billard|Quilles|Baseball|Dribble appuyé|Tir puissant|Frappe centrée|Smash en coup droit',
 'Bote|Canasta|Zapatillas|Botes seguidos|Empeine|Red|Cordaje|Rebote|Pala|Goma blanda|Madera dura|Bote en mesa|Peloteo|Swing|Impacto|Hoyo|Bádminton|Saque de billar|Bolas de billar|Bolos|Béisbol|Bote fuerte|Disparo potente|Golpe centrado|Remate de derecha',
 'Quique|Cesta|Tênis no piso|Dribles|Peito do pé|Rede|Cordas|Quique|Raquete|Borracha macia|Madeira dura|Quique na mesa|Troca de bolas|Swing|Tacada|Buraco|Badminton|Saída no bilhar|Bolas de bilhar|Pinos de boliche|Beisebol|Drible forte|Chute forte|Golpe central|Cortada de direita',
 'Rimbalzo|Canestro|Scarpe sul campo|Palleggi|Calcio di collo|Rete|Corde|Rimbalzo|Racchetta|Gomma morbida|Legno duro|Rimbalzo sul tavolo|Scambio|Swing|Impatto|In buca|Badminton|Spaccata a biliardo|Biglie|Birilli|Baseball|Palleggio forte|Tiro potente|Colpo centrato|Schiacciata di dritto'
 ]);
 add('you rival block counter draw perfect wound finish missed win lose wait start restart swordHint swordHelp next play link watch',[
 'You|Rival|Block|Counter|Draw|Perfect|Hit|Finish|Miss|Victory|Defeat|Wait|Tap or press Space to start|Tap to play again|Wait for gold|Tap to block when the ring turns gold, then tap to counter. Or use Space and J. Land five counters before taking three hits.|Next|Play|Sound library|Compare sounds',
 '我方|对手|格挡|反击|拔刀|完美格挡|受击|终结|挥空|胜利|惜败|蓄势|点击或按空格开局|点击再来一局|等光圈变金色|金圈亮起时点击格挡，再点一次反击。也可以按空格格挡、J 反击。反击五次获胜，漏挡三次落败。|下一项|开始游戏|音效库|音效对比',
 '我方|對手|格擋|反擊|拔刀|完美格擋|受擊|終結|揮空|勝利|惜敗|蓄勢|點擊或按空白鍵開始|點擊再玩一局|等待金色光圈|金圈亮起時點擊格擋，再點一次反擊。也可以按空白鍵格擋、J 反擊。反擊五次獲勝，漏擋三次落敗。|下一項|開始遊戲|音效庫|音效比較',
 '自分|相手|防御|反撃|抜刀|完璧|被弾|決着|空振り|勝利|敗北|構え|タップまたはスペースで開始|タップでもう一度|金色を待つ|輪が金色になったらタップして防御し、もう一度タップして反撃。スペースと J でも操作できます。反撃5回で勝利、被弾3回で敗北。|次へ|遊ぶ|音源集|音の比較',
 '나|상대|방어|반격|발도|완벽한 방어|피격|마무리|빗나감|승리|패배|대기|탭하거나 스페이스로 시작|탭해서 다시 시작|금빛을 기다리세요|원이 금색일 때 탭해서 막고 다시 탭해서 반격하세요. 스페이스와 J도 가능합니다. 반격 5회 시 승리, 피격 3회 시 패배합니다.|다음|플레이|효과음 모음|음향 비교',
 'Du|Gegner|Block|Konter|Ziehen|Perfekt|Getroffen|Finale|Vorbei|Sieg|Verloren|Warten|Tippen oder Leertaste drücken|Erneut spielen|Auf Gold warten|Bei Gold tippen und zum Kontern erneut tippen. Alternativ Leertaste und J. Fünf Konter gewinnen, drei Treffer bedeuten eine Niederlage.|Weiter|Spielen|Klangarchiv|Klangvergleich',
 'Vous|Adversaire|Parade|Riposte|En garde|Parfait|Touché|Finale|Raté|Victoire|Défaite|Attente|Toucher ou appuyer sur Espace|Toucher pour rejouer|Attendre l’or|Touche le cercle doré pour parer, puis touche à nouveau pour riposter. Ou utilise Espace et J. Cinq ripostes pour gagner, trois coups reçus pour perdre.|Suite|Jouer|Sonothèque|Comparer les sons',
 'Tú|Rival|Bloqueo|Contraataque|En guardia|Perfecto|Golpe|Final|Fallo|Victoria|Derrota|Espera|Toca o pulsa Espacio para empezar|Toca para repetir|Espera al dorado|Toca cuando el aro se ponga dorado y vuelve a tocar para contraatacar. También puedes usar Espacio y J. Ganas con cinco contraataques y pierdes con tres golpes recibidos.|Siguiente|Jugar|Sonoteca|Comparar sonidos',
 'Você|Rival|Defesa|Contra-ataque|Em guarda|Perfeito|Atingido|Final|Errou|Vitória|Derrota|Espere|Toque ou aperte Espaço para começar|Toque para repetir|Espere o dourado|Toque quando o círculo ficar dourado e toque outra vez para contra-atacar. Ou use Espaço e J. Cinco contra-ataques vencem e três golpes sofridos encerram o jogo.|Avançar|Jogar|Sons|Comparar sons',
 'Tu|Rivale|Parata|Risposta|In guardia|Perfetto|Colpito|Finale|Mancato|Vittoria|Sconfitta|Attendi|Tocca o premi Spazio per iniziare|Tocca per riprovare|Attendi l’oro|Tocca quando il cerchio diventa dorato e tocca ancora per rispondere. Oppure usa Spazio e J. Vinci con cinque risposte e perdi se subisci tre colpi.|Avanti|Gioca|Suoni|Confronta i suoni'
 ]);
 add('extraInfo nc_tennis nc_ping nc_ping_pop processed',[
 'Gold buttons use recordings for noncommercial use only.|Tennis · power|Table tennis · smash|Table tennis · crack|Trimmed, equalized and dynamically processed',
 '金色按钮使用加录音效，仅限非商用。|网球 · 强击|乒乓球 · 扣杀|乒乓球 · 爆击|已截取、均衡和调整动态',
 '金色按鈕使用加錄音效，僅限非商用。|網球 · 強擊|桌球 · 扣殺|桌球 · 爆擊|已剪輯、等化及調整動態',
 '金色のボタンの音源は非商用限定です。|テニス · 強打|卓球 · スマッシュ|卓球 · 快音|切り出し、EQ、ダイナミクス処理済み',
 '금색 버튼의 음원은 비상업적 용도로만 사용할 수 있습니다.|테니스 · 강타|탁구 · 스매시|탁구 · 강타|자르기, EQ 및 다이내믹 처리',
 'Die Aufnahmen der goldenen Tasten sind nur für nichtkommerzielle Zwecke bestimmt.|Tennis · Kraftschlag|Tischtennis · Schmetterball|Tischtennis · Knall|Geschnitten, EQ und Dynamik bearbeitet',
 'Les enregistrements des boutons dorés sont réservés à un usage non commercial.|Tennis · frappe|Tennis de table · smash|Tennis de table · claquement|Extraits, égalisation et traitement dynamique',
 'Las grabaciones de los botones dorados son solo para uso no comercial.|Tenis · golpe fuerte|Tenis de mesa · remate|Tenis de mesa · golpe seco|Recorte, ecualización y ajuste de dinámica',
 'Os botões dourados usam gravações exclusivas para uso não comercial.|Tênis · golpe forte|Tênis de mesa · cortada|Tênis de mesa · estalo|Corte, equalização e ajuste de dinâmica',
 'Le registrazioni dei pulsanti dorati sono solo per uso non commerciale.|Tennis · colpo potente|Tennis da tavolo · schiacciata|Tennis da tavolo · colpo secco|Taglio, equalizzazione e dinamica'
 ]);
 function resolve(code){
   const tag=String(code||'').toLowerCase();
   if(/^zh/.test(tag))return /^zh-(hant|tw|hk|mo)/.test(tag)?'zh-TW':'zh-CN';
   if(/^pt/.test(tag))return 'pt-BR';
   return Object.keys(languages).find(k=>k===tag.split('-')[0]);
 }
 let saved;
 try{saved=localStorage.getItem('sfx-language')}catch{}
 const query=new URL(location.href);
 let lang=resolve(query.searchParams.get('lang'))||resolve(saved)||resolve(navigator.language)||'en';
 const t=id=>strings[lang][id]||id;
 function apply(){
   document.documentElement.lang=lang;
   document.querySelectorAll('[data-ui]').forEach(e=>e.textContent=t(e.dataset.ui));
   document.querySelectorAll('[data-aria]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.aria)));
   document.querySelectorAll('[data-page]').forEach(e=>e.href=e.dataset.page+'?lang='+lang);
 }
 function init(render){
   const select=document.querySelector('#language');
   for(const [key,label] of Object.entries(languages))select.add(new Option(label,key));
   select.value=lang;
   const refresh=()=>{apply();render(t)};
   select.onchange=()=>{
     lang=select.value;query.searchParams.set('lang',lang);
     try{localStorage.setItem('sfx-language',lang)}catch{}
     try{history.replaceState(null,'',query)}catch{}
     refresh();select.blur();
   };
   refresh();
 }
 return {init,t,get lang(){return lang}};
})();
