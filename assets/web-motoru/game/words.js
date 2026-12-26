// Every sentence a player can read, in all languages side by side, so that none can be forgotten. A test looks for
// missing ones. {0} and {1} are filled in by say().
const LANGS=['tr','en'],WORDS={
 title:['Dere Taşları','Stepping Stones'],play:['Oyna','Play'],stages:['Bölümler','Stages'],shop:['Dükkân','Shop'],settings:['Ayarlar','Settings'],pause:['Mola','Pause'],loading:['Yükleniyor','Loading'],
 start:['Başla','Start'],resume:['Devam et','Continue'],again:['Yeniden dene','Try again'],replay:['Bir daha geç','Cross again'],next:['Sıradaki bölüm','Next stage'],home:['Ana sayfa','Home'],back:['Geri','Back'],ok:['Tamam','Done'],
 how:['Sürükle: topun ineceği yeri seç. Dokun: bir taş öteye sıçra.','Drag to choose where the ball lands. Tap to leap one stone further.'],
 won:['Karşı kıyıdasın!','You made it across!'],lost:['Cup!','Splash!'],step:['Taş {0}/{1}','Stone {0}/{1}'],left:['Karşıya {0} taş kalmıştı.','Only {0} stones to go.'],
 star1:['Karşıya geç','Reach the far bank'],star2:['{0} papatya topla','Pick {0} daisies'],star3:['{0} kez tam ortaya in','Land {0} times near the middle'],
 daisies:['Papatya','Daisies'],coins:['Çakıl','Pebbles'],coinsHave:['{0} çakılın var','You have {0} pebbles'],needStars:['{0} yıldızla açılır','Opens with {0} stars'],newRule:['Yeni','New'],
 balls:['Toplar','Balls'],wear:['Bunu seç','Use this one'],worn:['Seçili','In use'],buyFor:['{0} çakıla al','Get it for {0} pebbles'],short:['{0} çakıl daha gerek','{0} more pebbles needed'],packs:['Çakıl keseleri','Bags of pebbles'],
 trial:['Deneme','Trial'],trialNote:['Tarayıcı kopyası: gerçek satın alma yapılmaz.','Browser copy: nothing can really be bought.'],storeNote:['Satın almalar App Store hesabınla yapılır.','Purchases use your App Store account.'],noPrice:['Fiyat alınamadı','No price yet'],
 restore:['Satın almaları geri yükle','Restore purchases'],restored:['Satın almaların geri yüklendi.','Your purchases are back.'],thanks:['Teşekkürler! Artık senin.','Thank you! It is yours now.'],
 pending:['Onay bekleniyor. Onaylanınca kendiliğinden gelir.','Waiting for approval. It arrives by itself.'],blocked:['Bu cihazda satın alma kapalı.','Purchases are switched off on this device.'],failed:['Satın alma tamamlanamadı. Ücret alınmadı.','The purchase did not go through. You were not charged.'],unsaved:['Ödeme alındı ama kaydedilemedi. Uygulamayı yeniden aç, kendiliğinden gelir.','Paid, but it could not be saved. Open the app again and it arrives by itself.'],
 sound:['Sesler','Sounds'],nature:['Doğa sesleri','Nature sounds'],vibrate:['Titreşim','Vibration'],quiet:['Az hareket','Less motion'],language:['English','Türkçe'],
 noPicture:['Bu cihaz oyunun görüntüsünü çizemiyor.','This device cannot draw the game.'],field:['Oyun alanı. Boşluk tuşu sıçratır, sağ ve sol oklar yönlendirir.','Play field. Space leaps, left and right arrows steer.']
};
let LANG=/^tr/i.test(window.__language||navigator.language||'en')?0:1;
const tr=list=>list[LANG],say=(key,...fill)=>{if(!WORDS[key])throw Error('no such sentence: '+key);return fill.reduce((s,v,i)=>s.replace('{'+i+'}',v),tr(WORDS[key]))};
const digits=n=>Math.round(n).toLocaleString(['tr-TR','en-GB'][LANG]);
