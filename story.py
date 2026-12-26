"""story.py N out.json : writes story number N by itself (no AI, no internet). Lines are 'urdu|roman'; *word = yellow caption.
The world engine draws any order of these scenes, so places x dangers x orders x endings x wordings give thousands of different stories."""
import json,random,sys
PL={ # place: (urdu name, roman name, title name)
'bhoosa':('بھوسے کے ڈھیر','bhoosay ke *dhair','Bhoose Ke Dher'),'barf':('برف کے ڈھیر','*barf ke *dhair','Barf Ke Dher'),'patte':('سوکھے پتوں کے ڈھیر','sookhay *patton ke dhair','Patton Ke Dher'),
'ret':('ریت کے ٹیلے','*ret ke teelay','Ret Ke Teele'),'lakdi':('لکڑیوں کے ڈھیر','*lakriyon ke dhair','Lakriyon Ke Dher'),'koyla':('کوئلے کے ڈھیر','*koylay ke dhair','Koyle Ke Dher'),
'kapas':('کپاس کے ڈھیر','*kapas ke dhair','Kapas Ke Dher'),'pathar':('پتھروں کے ڈھیر','*pathron ke dhair','Pathron Ke Dher')}
ORDER=['barf','ret','koyla','kapas','patte','pathar','bhoosa','lakdi']
HOOK=['تم {0} میں چھپ کر فوجیوں کے ساتھ چھپن چھپائی کھیل رہے ہو۔|tum {1} mein chhup kar *faujiyon ke sath chhupan chhupai khel rahe ho.',
 'سو فوجی تمہیں ڈھونڈ رہے ہیں، اور تم {0} میں چھپ گئے ہو۔|sau *fauji tumhein dhoond rahe hain, aur tum {1} mein chhup gaye ho.',
 'چھپن چھپائی کا سب سے خطرناک کھیل، اور تمہاری جگہ ہے {0} کے اندر۔|chhupan chhupai ka sab se *khatarnak khel, aur tumhari jagah hai {1} ke andar.',
 'اگر فوجیوں نے ڈھونڈ لیا تو تم ہار گئے، اس لیے تم {0} میں گھس گئے۔|agar *faujiyon ne dhoond liya to tum haar gaye, is liye tum {1} mein ghus gaye.']
SET=['صبح تک پکڑے نہیں گئے، تو انعام تمہارا۔|subah tak *pakray nahi gaye, to *inaam tumhara.','شرط صرف ایک ہے، صبح تک کوئی تمہیں ڈھونڈ نہ پائے۔|shart sirf aik hai, *subah tak koi tumhein dhoond na paye.','چوبیس گھنٹے بچ گئے، تو جیت تمہاری۔|*chaubees ghantay bach gaye, to *jeet tumhari.']
L={
't_spear':['فوجی آتے ہی لمبے نیزے اندر گھسانا شروع کر دیتے ہیں۔|fauji aatay hi lambay *nezay andar ghusana shuru kar dete hain.','اچانک نیزے اندر آنے لگتے ہیں، ایک تو بالکل کان کے پاس سے گزرا۔|achanak *nezay andar aane lagtay hain, aik to bilkul *kaan ke paas se guzra.'],
'f_spear':['تم فوراً اپنے گرد لکڑی کا مضبوط ڈبہ بنا لیتے ہو، اب نیزے باہر ہی رک گئے۔|tum foran apne gird *lakri ka mazboot dabba bana letay ho, ab nezay bahar hi *ruk gaye.','لیکن تم لکڑی کے تختے جوڑ کر ڈبہ بنا لیتے ہو، اور نیزے ٹکرا کر رک جاتے ہیں۔|lekin tum *lakri ke takhtay jor kar dabba bana letay ho, aur nezay takra kar *ruk jatay hain.'],
't_air':['مگر بند ڈبے میں سانس گھٹنے لگتا ہے۔|magar band dabbay mein *saans ghutne lagta hai.','اب نیا مسئلہ، ڈبے کے اندر ہوا ختم ہو رہی ہے۔|ab naya masla, dabbay ke andar *hawa khatam ho rahi hai.'],
'f_air':['تم ایک کھوکھلا بانس اوپر تک نکال دیتے ہو، اور تازہ ہوا آنے لگتی ہے۔|tum aik khokhla *baans upar tak nikaal dete ho, aur *taza hawa aane lagti hai.','تم بانس کا پائپ اوپر باہر نکالتے ہو، اور سانس بحال ہو جاتا ہے۔|tum *baans ka pipe upar bahar nikaltay ho, aur *saans bahaal ho jata hai.'],
't_dog':['پھر فوجی کتے لے آئے، جو تمہاری خوشبو سونگھ رہے ہیں۔|phir fauji *kuttay le aaye, jo tumhari *khushboo soongh rahe hain.','اب سونگھنے والے کتے سیدھا تمہاری طرف بڑھ رہے ہیں۔|ab soonghnay walay *kuttay seedha tumhari taraf barh rahe hain.'],
'f_dog':['تم اندر لہسن لٹکا دیتے ہو، تیز بو سے کتے الٹے پاؤں بھاگ گئے۔|tum andar *lehsan latka dete ho, tez boo se kuttay ultay paon *bhaag gaye.','تم نے لہسن کی مالا ٹانگ دی، اور کتے راستہ بھول کر بھاگ نکلے۔|tum ne *lehsan ki mala taang di, aur kuttay raasta bhool kar *bhaag nikle.'],
't_drone':['اچانک اوپر ڈرون آ گیا، جو جسم کی گرمی دیکھ سکتا ہے۔|achanak upar *drone aa gaya, jo jism ki *garmi dekh sakta hai.','اب فوجیوں نے گرمی پکڑنے والا ڈرون اڑا دیا۔|ab faujiyon ne *garmi pakarne wala *drone ura diya.'],
'f_drone':['تم چھت پر چمکیلی پنی لگا دیتے ہو، اور ڈرون کو کچھ نظر نہیں آتا۔|tum chhat par chamkeeli *panni laga dete ho, aur drone ko kuch *nazar nahi aata.','تم اوپر پنی کی تہہ بچھا دیتے ہو، گرمی اندر ہی رک گئی، ڈرون خالی ہاتھ واپس۔|tum upar *panni ki teh bichha dete ho, garmi andar hi ruk gayi, drone *khali haath wapas.'],
't_sound':['ایک فوجی کان لگا کر سن رہا ہے، اور تمہارا دل زور زور سے دھڑک رہا ہے۔|aik fauji *kaan laga kar sun raha hai, aur tumhara *dil zor zor se dharak raha hai.','تمہیں چھینک آ گئی، اور باہر کھڑا فوجی فوراً رک گیا۔|tumhein *chheenk aa gayi, aur bahar khara fauji foran *ruk gaya.'],
'f_sound':['تم دیواروں پر روئی بھر دیتے ہو، اب کوئی آواز باہر نہیں جاتی۔|tum deewaron par *rooi bhar dete ho, ab koi *awaaz bahar nahi jati.','تم چاروں طرف روئی لگا دیتے ہو، اور اندر کی آواز اندر ہی رہتی ہے۔|tum charon taraf *rooi laga dete ho, aur andar ki *awaaz andar hi rehti hai.'],
't_food':['گھنٹے گزر گئے، اور بھوک سے پیٹ میں چوہے دوڑ رہے ہیں۔|ghantay guzar gaye, aur *bhook se pait mein *choohay daur rahe hain.','اب بھوک اتنی لگی ہے کہ باہر نکلنے کا دل کر رہا ہے۔|ab *bhook itni lagi hai ke bahar nikalne ka dil kar raha hai.'],
'f_food':['شکر ہے تم سیبوں کی ٹوکری ساتھ لائے تھے، مزے سے کھاؤ۔|shukar hai tum *saibon ki tokri sath laaye thay, mazay se khao.','لیکن تم نے پہلے ہی پھلوں کی ٹوکری چھپا رکھی تھی۔|lekin tum ne pehle hi *phalon ki tokri chhupa rakhi thi.'],
't_metal':['اب میٹل ڈیٹیکٹر آ گیا، اور وہ تمہارے پاس بیپ بیپ کر رہا ہے۔|ab *metal detector aa gaya, aur woh tumhare paas *beep beep kar raha hai.','فوجی اب لوہا پکڑنے والی مشین لے کر آئے ہیں، اور تمہارے ڈبے میں کیل لگے ہیں۔|fauji ab *loha pakarne wali machine le kar aaye hain, aur tumhare dabbay mein *keel lagay hain.'],
'f_metal':['مگر تم نے دور پرانے ڈبے دبا دیے تھے، فوجی وہیں کھودتے رہ گئے۔|magar tum ne door *puranay dabbay daba diye thay, fauji wahin *khodtay reh gaye.','لیکن تم نے دوسری طرف خالی ٹین چھپائے تھے، مشین وہیں بج گئی۔|lekin tum ne doosri taraf khali *teen chhupaye thay, machine wahin *baj gayi.'],
't_pipe':['مصیبت، ایک فوجی کی نظر تمہارے پائپ پر پڑ گئی۔|museebat, aik fauji ki nazar tumhare *pipe par par gayi.','ایک فوجی پوچھتا ہے، یہ بانس یہاں کیسے نکل آیا؟|aik fauji poochta hai, yeh *baans yahan kaise nikal aaya?'],
'f_pipe':['تم نیچے سے پائپ پر پھول لگا دیتے ہو، اور فوجی اسے پودا سمجھ لیتے ہیں۔|tum neechay se pipe par *phool laga dete ho, aur fauji usay *pauda samajh letay hain.','پائپ کے اوپر پھول کھلا دو، اب یہ صرف ایک پودا ہے۔|pipe ke upar *phool khila do, ab yeh sirf aik *pauda hai.'],
't_fire':['غصے میں فوجیوں نے پورے ڈھیر کو آگ لگا دی۔|ghussay mein faujiyon ne pooray dhair ko *aag laga di.','اب فوجیوں کا صبر ختم، انہوں نے ڈھیر کو آگ دکھا دی۔|ab faujiyon ka sabar khatam, unhon ne dhair ko *aag dikha di.'],
't_smoke':['اب فوجی اندر دھواں چھوڑ رہے ہیں، تاکہ تم خود باہر نکلو۔|ab fauji andar *dhuan chhor rahe hain, taake tum khud *bahar niklo.','اچانک ہر طرف دھواں بھر گیا، آنکھیں جل رہی ہیں۔|achanak har taraf *dhuan bhar gaya, *aankhein jal rahi hain.'],
't_digger':['اب فوجی بڑی مشین لے آئے، اور ڈھیر اوپر سے غائب ہو رہا ہے۔|ab fauji *bari machine le aaye, aur dhair upar se *ghayab ho raha hai.','پھر کھدائی والی مشین آئی، اور ایک ہی وار میں آدھی چھت اڑ گئی۔|phir *khudai wali machine aayi, aur aik hi waar mein *aadhi chhat ur gayi.'],
'f_pit':['تم جلدی سے نیچے گڑھا کھود کر زمین کے اندر چلے جاتے ہو، اور اوپر ڈھکن بند۔|tum jaldi se neechay *garha khod kar *zameen ke andar chalay jatay ho, aur upar dhakkan band.','اب ایک ہی راستہ ہے، نیچے کھودو، اور زمین کے اندر نیا کمرہ بنا لو۔|ab aik hi raasta hai, neechay *khodo, aur zameen ke andar *naya kamra bana lo.'],
't_flood':['مگر فوجیوں نے پائپ لگا کر پانی چھوڑ دیا، اور کمرہ بھرنے لگا۔|magar faujiyon ne pipe laga kar *paani chhor diya, aur kamra *bharne laga.','اچانک اوپر سے پانی گرنے لگا، اور پانی گردن تک آ گیا۔|achanak upar se *paani girne laga, aur paani *gardan tak aa gaya.'],
'f_flood':['تم کونے میں ایک اور گڑھا کھودتے ہو، اور سارا پانی نیچے نکل جاتا ہے۔|tum konay mein aik aur *garha khodtay ho, aur sara paani neechay *nikal jata hai.','تم فرش میں نالی کھود دیتے ہو، اور پانی خود نیچے بہہ جاتا ہے۔|tum farsh mein *naali khod dete ho, aur paani khud neechay *beh jata hai.'],
't_snake':['رات ہو گئی، اور اندھیرے میں کچھ رینگ رہا ہے، یہ تو سانپ ہے!|raat ho gayi, aur *andheray mein kuch reeng raha hai, yeh to *saanp hai!','رات کو آنکھ کھلی، تو سامنے ایک سانپ بیٹھا تھا۔|raat ko aankh khuli, to samnay aik *saanp baitha tha.'],
'f_snake':['تم آہستہ سے لوہے کی چادر بیچ میں گاڑ دیتے ہو، اور سانپ باہر رہ گیا۔|tum aahista se *lohay ki chadar beech mein gaar dete ho, aur saanp *bahar reh gaya.','تم ہلے بغیر لوہے کا دروازہ لگا دیتے ہو، سانپ اب دوسری طرف ہے۔|tum hilay baghair *lohay ka darwaza laga dete ho, saanp ab *doosri taraf hai.'],
'tunnel':['اب رکنا خطرناک ہے، اس لیے تم رات بھر لمبی سرنگ کھودتے ہو، سیدھا فوجیوں کے نیچے سے۔|ab rukna khatarnak hai, is liye tum raat bhar lambi *surang khodtay ho, seedha *faujiyon ke neechay se.','آخری چال، تم اندھیرے میں سرنگ کھودنا شروع کرتے ہو، اور فوجی اوپر چلتے رہتے ہیں۔|aakhri chaal, tum andheray mein *surang khodna shuru kartay ho, aur fauji *upar chaltay rehtay hain.'],
'e_khema':['صبح تم باہر نکلتے ہو، اور یہ کیا، تم فوجیوں کے اپنے خیمے کے سامنے ہو، ناشتہ بھی تیار ہے!|subah tum bahar nikaltay ho, aur yeh kya, tum faujiyon ke apne *khaimay ke samnay ho, *nashta bhi tayyar hai!'],
'e_gari':['سرنگ سیدھی فوجیوں کی جیپ کے پاس نکلی، اور چابی اندر ہی لگی تھی، ٹاٹا!|surang seedhi faujiyon ki *jeep ke paas nikli, aur *chaabi andar hi lagi thi, tata!'],
'e_wardi':['باہر نکل کر تم فوجی وردی پہن لیتے ہو، اور خود کو ڈھونڈنے والوں میں شامل ہو جاتے ہو!|bahar nikal kar tum *fauji wardi pehen letay ho, aur khud ko dhoondne walon mein *shamil ho jatay ho!'],
'e_darakht':['صبح تم دور درخت کے پاس نکلتے ہو، اور فوجی اب تک خالی ڈھیر ڈھونڈ رہے ہیں!|subah tum door *darakht ke paas nikaltay ho, aur fauji ab tak *khali dhair dhoond rahe hain!'],
'cta':['تم جیت گئے! اب بتاؤ، اگلی بار کہاں چھپو گے؟ کمنٹ میں لکھو۔|tum *jeet gaye! ab batao, agli baar *kahan chhupo gay? comment mein likho.','گیم جیت لی! تمہاری چھپنے والی جگہ کون سی ہوتی؟ کمنٹ میں بتاؤ۔|game *jeet li! tumhari chhupnay wali *jagah kaun si hoti? comment mein batao.']}
SFX={'t_spear':[['whoosh',.1],['thud',.25],['thud',.4]],'f_spear':[['hammer',.15],['hammer',.35],['clank',.7],['ding',.8]],'t_air':[['heart',.1],['heart',.5]],'f_air':[['hammer',.2],['air',.6],['ding',.75]],'t_dog':[['bark',.35],['bark',.55],['bark',.85]],'f_dog':[['pop',.3],['whine',.7],['ding',.8]],
't_drone':[['drone',0],['beep',.5],['beep',.8]],'f_drone':[['clank',.25],['ding',.8]],'t_sound':[['heart',.05],['heart',.35],['heart',.7]],'f_sound':[['pop',.2],['pop',.35],['pop',.5],['ding',.8]],'t_food':[['growl',.35],['growl',.75]],'f_food':[['pop',.4],['ding',.7]],'t_metal':[['beep',.3],['beep',.5],['beep',.65],['beep',.8]],'f_metal':[['clank',.2],['beep',.55],['ding',.8]],
't_pipe':[['buzz',.5]],'f_pipe':[['pop',.4],['ding',.7]],'t_fire':[['fire',.05],['whoosh',.1]],'t_smoke':[['air',.05],['air',.5]],'t_digger':[['engine',0],['crash',.45]],'f_pit':[['dig',.1],['dig',.25],['dig',.4],['clank',.62]],'t_flood':[['water',.02],['water',.5]],'f_flood':[['dig',.1],['dig',.3],['water',.5],['ding',.9]],
't_snake':[['hiss',.3],['hiss',.75]],'f_snake':[['clank',.3],['hiss',.55],['ding',.8]],'tunnel':[['dig',.05],['dig',.25],['dig',.45],['dig',.65],['dig',.85]],'cta':[['win',.02]]}
SAFE={'air':'saans','dog':'kuttay','drone':'drone','sound':'awaaz','food':'bhook','metal':'detector','pipe':'pipe'}
def story(N):
    r=random.Random(N*977+5);p=ORDER[N%len(ORDER)];u,ro,ti=PL[p];e=['e_khema','e_gari','e_wardi','e_darakht'][(N+N//4)%4]
    mid=['dog','drone','sound','food','metal','pipe'];w=r.sample(mid,3)
    if 'pipe' in w and w[0]=='pipe': w=w[1:]+w[:1]
    big=r.choice([x for x in('t_fire','t_smoke','t_digger') if not(p in('barf','ret','pathar') and x=='t_fire')]); low=r.choice(['flood','snake'])
    a=['hook','settle','t_spear','f_spear','t_air','f_air']+[f'{k}_{x}' for x in w for k in 'tf']+[big,'f_pit',f't_{low}',f'f_{low}','tunnel',e,'cta']
    S=[]
    for k in a:
        T=HOOK if k=='hook' else SET if k=='settle' else L[k]; x,y=T[(N//8+r.randrange(len(T)))%len(T)].split('|')
        if k=='hook': x,y=x.format(u),y.format(u,ro)
        if len(x.split())!=len(y.split()): print('!! words',k,len(x.split()),len(y.split()),y)
        S.append(dict(a=k,ur=x,ro=y,n=int(k in('t_snake','f_snake','tunnel')),sfx=SFX.get(k,[]),cut=0))
    t=r.choice([f'{ti} Mein Chhup Kar Faujiyon Ko Harao! 😱',f'100 Fauji Vs 1 Larka: {ti} Mein Chhupan Chhupai 🪖',f'Faujiyon Se Bacho! {ti} Mein Secret Room 🤫',f'{ti} Mein 24 Ghantay Chhupna 😨 Pakray Gaye To Khatam!'])
    shirt=r.choice(['#d8402f','#e07b1f','#2f7fd8','#8a3fc4','#d8a51f'])
    return dict(id=f'{N:04d}-{p}',place=p,seed=N+1,shirt=shirt,title=t,caption=f'{ti} mein chhup kar faujiyon ke sath sab se mushkil chhupan chhupai. Tum hote to kahan chhuptay? Comment mein batao! (Yeh sirf animated kahani hai.)',hashtags=['#shorts','#chhupanchhupai','#hideandseek','#3danimation','#urdu','#hindi','#story'],sig=p+'>'+','.join(a),scenes=S)
if __name__=='__main__':
    if sys.argv[1]=='check':
        g=[story(i)['sig'] for i in range(1000)];print(len(set(g)),'different of 1000');sys.exit()
    json.dump(story(int(sys.argv[1])),open(sys.argv[2],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
