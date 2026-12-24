/* Dil: Türkçe asıl dildir, İngilizce karşılıklar buradadır.
   DIL.y('Türkçe','English') o anki dili verir; DIL.sec(true) tarif metinlerini İngilizceye çevirir.
   adim sırası tarifler.js ile aynı olmalı: her satır [başlık, açıklama]. */
window.DIL=(()=>{
'use strict';
const{K,YON}=window.TARIF;
const buz=['Fill the shaker with ice','Two-thirds full. Plenty of ice melts more slowly, so the drink doesn’t get watery.'];
const salla=(sn=12,d='Hold it with both hands and press the lid down. It’s ready when the outside frosts over.')=>[`Shake hard for ${sn} seconds`,d];
const suz=(d='Take off the top cap; the strainer holds the ice back.')=>['Strain into the glass',d];
const buzB=(d='Right up near the rim.')=>['Fill the glass with ice',d];
const kirik=(d='Wrap ice in a clean cloth and crush it with a rolling pin.')=>['Fill the glass with crushed ice',d];
const kbuz=['Put ice in the mixing glass','Two-thirds full, with big hard cubes. Put the serving glass in the freezer now too.'];
const kar=(sn,d)=>[`Stir for ${sn} seconds`,d],hafif=d=>['Stir gently',d];
const lime=['Garnish with a lime wheel'],yumurta=['Shake without ice first, 10 seconds','This is what makes the egg white foam. Hold the lid tight, pressure builds up inside.'];
const EN={
margarita:{ne:'Sour, salty and fresh. A good first drink to make with a shaker.',yan:'Salt for the rim, lime to garnish',
 adim:[['Salt the rim of the glass','Rub lime around the rim, then dip it in salt. Leave half bare for anyone who doesn’t like salt.'],['Measure the tequila, triple sec and lime juice into the shaker','The coloured layers show how the amounts compare.'],buz,salla(),suz(),['Garnish with a lime wheel','Cut a small notch in the slice and hang it on the rim.']],
 puf:'Squeeze the lime right before you use it. Bottled lime juice makes the drink taste bitter.',yoksa:'Triple sec is an orange liqueur; Cointreau does the same job.'},
daiquiri:{ne:'Rum, lime, sugar. Three ingredients that teach you balance.',
 adim:[['Put the sugar, lime juice and rum in the shaker','Sugar dissolves more easily if it goes in first. Put the serving glass in the freezer now too.'],['Stir until the sugar dissolves','Sugar barely dissolves once the ice is in, so do this first.'],buz,salla(),suz('Strain into the chilled glass. Hold a tea strainer underneath if you don’t want ice chips.')],
 puf:'Keep the glass in the freezer for at least 10 minutes. The drink is served without ice, so a cold glass makes a big difference.',yoksa:'Use 15 ml simple syrup instead of the sugar and skip the stirring step.'},
'whiskey-sour':{ne:'Bourbon, lemon and silky foam. A gentle balance of sweet and sour.',yan:'Half an orange slice and a cocktail cherry to garnish',
 adim:[buzB('Then set it aside; the shaker is next.'),['Measure everything into the shaker','The egg white is only for the foam. Leave it out if you like, and skip the next step too.'],yumurta,buz,salla(),suz('The foam comes out last; give the shaker a few flicks.'),['Garnish with the orange and cherry']],
 puf:'Raw egg carries a risk. Use pasteurized egg white or leave it out.',yoksa:'20 ml of chickpea water (aquafaba) foams just like egg white.'},
'espresso-martini':{ne:'Coffee, vodka and a thick foam on top. For after dinner.',yan:'3 coffee beans to garnish',
 adim:[['Put the vodka, liqueur and espresso in the shaker','Use fresh espresso; that’s where the foam comes from.'],buz,salla(15,'Shake a little longer and harder than usual to build the foam.'),suz('Pour quickly so the foam ends up in the glass.'),['Place three coffee beans on top','Right in the middle of the foam.']],
 puf:'Hot espresso melts the ice. Let it sit for a minute or two first. Add 10 ml simple syrup if you like it sweet.',yoksa:'No espresso machine? Use moka pot coffee or strong cold brew.'},
cosmopolitan:{ne:'Pink, slightly tart, full of citrus.',yan:'A lime wheel to garnish',
 adim:[['Measure all four ingredients into the shaker','Go easy on the cranberry; the drink should look pink, not red.'],buz,salla(),suz(),['Garnish with a lime wheel','A twist of lemon peel works too.']],
 puf:'Unsweetened cranberry juice is very sour; use the sweetened kind from the grocery store.',yoksa:'No citrus vodka? Use plain vodka and squeeze a piece of lemon peel over the glass.'},
sidecar:{ne:'An old classic where cognac meets citrus.',yan:'Lemon peel to garnish, if you like',
 adim:[['Measure the cognac, triple sec and lemon juice into the shaker'],buz,salla(),suz(),['Add lemon peel if you like','The classic recipe has no garnish.']],
 puf:'If it’s too sour, don’t use less lemon juice; add 5 ml simple syrup instead.',yoksa:'A good brandy can stand in for cognac.'},
'clover-club':{ne:'Raspberry, foam and gin. Drier than it looks.',yan:'Raspberries to garnish',
 adim:[['Put everything in the shaker','Measure 30 ml of egg white from the carton. If you’re using a whole egg, separate it and use only the white.'],yumurta,buz,salla(),suz('The foam comes out last; give the shaker a few flicks.'),['Garnish with raspberries']],
 puf:'Raw egg carries a risk. Pasteurized egg white or 20 ml chickpea water (aquafaba) gives the same foam.',yoksa:'No syrup? Mash 5–6 raspberries with 15 ml simple syrup in the shaker. Hold a tea strainer over the glass when you strain, to catch the seeds.'},
'pina-colada':{ne:'Pineapple and coconut. Sweet, creamy, like a holiday.',yan:'A pineapple wedge and a cocktail cherry to garnish',
 adim:[buzB(),['Measure the rum, cream of coconut and pineapple juice into the shaker','If the coconut is too thick, stand the container in warm water.'],buz,salla(15,'Shake long and hard so no lumps of coconut are left.'),suz(),['Garnish with the pineapple and cherry']],
 puf:'The classic version goes through a blender with ice. If you have one, use the same amounts and blend until slushy.',yoksa:'Instead of cream of coconut, use 30 ml coconut milk and 10 ml simple syrup.'},
'mai-tai':{ne:'Two rums, almond and lime. The star of tiki bars.',yan:'Pineapple, mint and lime peel to garnish',
 adim:[kirik('Wrap ice in a clean cloth and crush it with a rolling pin. Set the glass aside.'),['Measure all six ingredients into the shaker, one by one'],buz,salla(),suz('Strain over the crushed ice.'),['Garnish with the pineapple and mint','Add lime peel if you have it. Clap the mint once between your palms to wake up the scent.']],
 puf:'Don’t add orange or pineapple juice; the original has neither.',yoksa:'If you only have one rum, use 60 ml gold rum.'},
bramble:{ne:'Blackberry trickling down through crushed ice. Half the fun is the look.',yan:'A lemon wheel and blackberries to garnish',
 adim:[kirik(),['Measure the gin, lemon and syrup into the shaker','Set the blackberry liqueur aside; it goes in last.'],buz,salla(),suz('Strain over the crushed ice.'),['Drizzle the liqueur over the top','Pour in circles; it finds its own way down through the ice. Don’t stir.'],['Garnish with the lemon and blackberries']],
 puf:'Crushed ice melts fast. Crush it right before serving.',yoksa:'Blackcurrant liqueur (crème de cassis) can replace crème de mûre.'},
'french-75':{ne:'Champagne over lemony gin. A drink for celebrating.',yan:'Lemon peel to garnish, if you like',
 adim:[['Measure the gin, lemon and syrup into the shaker','Champagne never goes in the shaker: fizzy drinks aren’t shaken.'],buz,salla(),suz(),['Top up with champagne','Tilt the glass and pour slowly; it foams over quickly. Then give it one turn with a spoon.'],['Add lemon peel if you like']],
 puf:'Use ice-cold champagne; if it’s warm it foams up and goes flat.',yoksa:'Dry (brut) prosecco or another sparkling wine works instead of champagne.'},
'dry-martini':{ne:'Almost pure gin. Strong, ice-cold, crystal clear.',yan:'A green olive or lemon peel to garnish',
 adim:[kbuz,['Measure the gin and vermouth over the ice'],kar(30,'Keep the back of the spoon against the glass and turn the ice. Don’t make it foam.'),['Strain into the glass','Set the strainer on the mixing glass so the ice stays behind.'],['Garnish with an olive or lemon peel']],
 puf:'Shaking makes it cloudy. Keep the gin and the glass in the freezer.',yoksa:'A large water glass or a jar works as a mixing glass.'},
manhattan:{ne:'Rye whisky and sweet vermouth. Round and spicy.',yan:'A cocktail cherry to garnish',
 adim:[kbuz,['Pour the whisky, vermouth and bitters over the ice','A dash is one quick shake of the upturned bottle.'],kar(30,'Stir slowly, without stopping.'),['Strain into the glass','Use the glass from the freezer; no ice.'],['Drop in the cherry']],
 puf:'Once opened, vermouth goes off like wine. Keep it in the fridge.',yoksa:'Bourbon instead of rye is sweeter but still good.'},
boulevardier:{ne:'The Negroni’s whisky cousin. Bitter, full, warming.',yan:'Orange peel to garnish',
 adim:[kbuz,['Measure the whisky, Campari and vermouth over the ice'],kar(30,'Until the outside of the glass frosts over.'),['Strain into the glass','Leave the ice in the mixing glass.'],['Twist the orange peel over the top and drop it in']],
 puf:'If it’s too bitter, add a little whisky rather than cutting the Campari.',yoksa:'No orange peel? Lemon peel works too.'},
negroni:{ne:'Three equal parts, one glass. For people who like bitter.',yan:'An orange slice to garnish',
 adim:[buzB('Use big cubes so the drink dilutes slowly.'),['Measure all three over the ice','All equal: 1 to 1 to 1.'],hafif('Lower the spoon to the bottom and give it a few turns.'),['Add an orange slice']],
 puf:'It softens as it sits. If the first sip is too strong, give it two minutes.',yoksa:'Swap the gin for sparkling wine and you have a Negroni Sbagliato.'},
'old-fashioned':{ne:'One of the oldest cocktails; it flavours the whisky without hiding it.',yan:'Orange peel and a cocktail cherry to garnish',
 adim:[['Wet the sugar cube with bitters and water','Put the cube in the bottom of the glass and let the drops fall on it.'],['Crush the sugar until it dissolves'],buzB('One large cube is best if you have it.'),['Measure the whisky over the ice'],hafif('Slowly, until the glass is cold.'),['Garnish with the orange peel and cherry']],
 puf:'Squeeze the oil from the orange peel over the surface, then drop it in.',yoksa:'Use 5 ml simple syrup instead of the sugar cube and skip the crushing step.'},
mojito:{ne:'Mint, lime, soda. The most refreshing drink of the summer.',yan:'Mint and a lime wheel to garnish',
 adim:[['Put the mint, sugar and lime juice in the glass'],['Press the mint gently','Three or four presses is enough. Shredded mint turns bitter.'],buzB(),['Add the rum and top up with soda'],hafif('Lift the spoon from the bottom so the mint spreads through the glass.'),['Garnish with mint and lime']],
 puf:'Clap the garnish mint once between your palms so the scent reaches your nose.',yoksa:'Lemon works instead of lime; use a little less sugar.'},
caipirinha:{ne:'Brazil’s national cocktail: crushed lime and sugar cane spirit.',
 adim:[['Put the cut lime and sugar in the glass','Cut the lime into small wedges and discard the white core.'],['Press until the juice comes out','Don’t tear the peel, just squeeze out the juice.'],kirik(),['Measure the cachaça over the ice'],hafif('Don’t leave sugar at the bottom.')],
 puf:'Pick juicy limes with thin skin. Rolling them on the counter under your palm gets more juice out.',yoksa:'With vodka instead of cachaça it’s called a Caipiroska.'},
'moscow-mule':{ne:'The bite of ginger, the chill of a copper mug.',yan:'A lime wheel to garnish',
 adim:[buzB('No copper mug? A tall glass is fine.'),['Measure the vodka, top up with ginger beer','Pour slowly down the side to keep the fizz.'],['Add the lime juice'],hafif('One turn is enough; keep the fizz.'),lime],
 puf:'The mug should be lined with steel or nickel; bare copper dissolves in sour drinks.',yoksa:'If you’re using ginger ale, grate in a little fresh ginger.'},
'aperol-spritz':{ne:'Lightly bitter, bubbly, orange. A sunset drink.',yan:'An orange slice to garnish',
 adim:[buzB('Use a large wine glass.'),['Pour in the prosecco, Aperol and soda, in that order','Prosecco first: Aperol is heavier and mixes itself on the way down.'],hafif('One turn; keep the bubbles.'),['Drop in the orange slice']],
 puf:'Remember it as 3-2-1: three parts prosecco, two parts Aperol, one part soda.',yoksa:'Any dry sparkling wine can replace prosecco.'},
'cin-tonik':{ad:'Gin & Tonic',ne:'Two ingredients and lots of ice. Looks easy; the secret is the ice.',yan:'A lime wheel to garnish',
 adim:[buzB('Fill it to the top; a little ice melts fast.'),['Measure the gin, pour the tonic on top','Open a fresh tonic and let it run down the side of the glass.'],hafif('Lift the spoon from the bottom once, that’s enough.'),lime],
 puf:'Adjust to taste: 1 part gin to 2 parts tonic is strong, 1 to 3 is mild.',yoksa:'Cucumber or rosemary instead of lime.'},
'cuba-libre':{ne:'The lime juice is what turns rum and cola into a cocktail.',yan:'A lime wheel to garnish',
 adim:[buzB(),['Measure the rum and lime juice, top up with cola'],hafif('Pull the rum up from the bottom once or twice.'),lime],
 puf:'Use ice-cold cola; warm cola melts the ice and waters the drink down.',yoksa:'Dark rum gives a more caramel taste.'},
'tequila-sunrise':{ne:'Grenadine sinks to the bottom and makes a sunrise in the glass.',yan:'Half an orange slice and a cocktail cherry to garnish',
 adim:[buzB(),['Measure the tequila, pour in the orange juice'],['Add the grenadine slowly','Pour it down the side. It’s heavy, so it sinks and creates the sunrise colours by itself.'],['Garnish with the orange and cherry','Don’t stir, or the sunrise disappears.']],
 puf:'Freshly squeezed orange juice changes both the colour and the taste.',yoksa:'Don’t use pomegranate molasses instead of grenadine; it’s very sour. Warm equal amounts of pomegranate juice and sugar over low heat until dissolved, then cool.'},
'long-island':{ne:'No tea, five different spirits. It tastes light; it isn’t.',yan:'A lemon wheel to garnish, if you like',
 adim:[buzB(),['Pour in equal amounts of the five spirits','15 ml of each per glass. The order doesn’t matter, the amount does.'],['Add the lemon juice and syrup, top up with cola','The cola is only for colour and fizz; add just enough to fill the glass.'],hafif('Lightly, without losing the fizz.'),['Garnish with a lemon wheel']],
 puf:'There’s 75 ml of spirits in it and you can’t taste how strong it is. Drink slowly.',yoksa:'Missing one of the spirits? Use a little more of the others, but don’t go over 75 ml in total.'}
};
const MAL={'Tekila (blanco)':'Blanco tequila','Tekila':'Tequila','Triple sec':'Triple sec','Misket limonu suyu':'Lime juice','Misket limonu (dilimli)':'Lime, cut into wedges','Beyaz rom':'White rum','İnce toz şeker':'Fine sugar','Beyaz toz şeker':'White sugar','Bourbon viski':'Bourbon','Limon suyu':'Lemon juice','Şeker şurubu':'Simple syrup','Yumurta akı':'Egg white','Votka':'Vodka','Kahve likörü':'Coffee liqueur','Espresso':'Espresso','Limonlu votka':'Citrus vodka','Cranberry suyu':'Cranberry juice','Konyak':'Cognac','Cin':'Gin','Ahududu şurubu':'Raspberry syrup','Hindistan cevizi kreması':'Cream of coconut','Ananas suyu':'Pineapple juice','Jamaika romu (amber)':'Jamaican rum (amber)','Martinik romu (koyu)':'Martinique rum (dark)','Portakal likörü (curaçao)':'Orange curaçao','Badem şurubu (orgeat)':'Almond syrup (orgeat)','Böğürtlen likörü':'Blackberry liqueur (crème de mûre)','Şampanya':'Champagne','Kuru vermut':'Dry vermouth','Çavdar viskisi (rye)':'Rye whisky','Tatlı kırmızı vermut':'Sweet red vermouth','Angostura bitter':'Angostura bitters','Bourbon ya da çavdar viskisi':'Bourbon or rye whisky','Campari':'Campari','Küp şeker':'Sugar cube','Su':'Water','Taze nane':'Fresh mint','Soda':'Club soda','Cachaça':'Cachaça','Zencefil birası (ginger beer)':'Ginger beer','Prosecco':'Prosecco','Aperol':'Aperol','Tonik':'Tonic water','Kola':'Cola','Portakal suyu':'Orange juice','Nar şurubu (grenadin)':'Grenadine'};
const NOT={'isteğe bağlı, köpük için':'optional, for the foam','1 bar kaşığı = 1 tsp (5 ml)':'1 bar spoon = 1 tsp (5 ml)','5 ml’lik ölçü kaşığıyla (tsp)':'1 tsp is 5 ml','1 tek, koyu ve taze':'1 shot, strong and fresh','bardak dolana kadar':'or until the glass is full'};
const BIRIM={ml:'ml',adet:'',dal:'sprigs','bar kaşığı':'bar spoons','çay kaşığı':'tsp','çalkım':n=>n>1?'dashes':'dash','birkaç damla':'a few drops'};
const YONEN={shaker:['Shaken','If there’s lemon, syrup, coffee, cream or egg in it, shake it. Shaking chills it and adds air.'],karistir:['Stirred','If it’s only spirits, don’t shake it, stir it with ice. It stays clear and silky.'],bardak:['In the glass','Fizzy or simple cocktails are made right in the serving glass. No extra tools needed.']};
const BAR={margarita:'Margarita glass',coupe:'Coupe',martini:'Martini glass',rocks:'Rocks glass (short)',highball:'Highball glass (tall)',sarap:'Large wine glass',flute:'Champagne flute',hurricane:'Hurricane glass',kupa:'Copper mug'};
const BAZ={Cin:'Gin',Rom:'Rum',Votka:'Vodka',Tekila:'Tequila',Viski:'Whisky','Diğer':'Other'};
/* Türkçe metinleri sakla ki geri dönülebilsin; ortak adımlar her tarifte ayrı nesne olsun */
const ALAN=['ad','ne','yan','puf','yoksa'],TR={};
for(const k of K){k.adim=k.adim.map(a=>({...a}));TR[k.id]={...Object.fromEntries(ALAN.map(a=>[a,k[a]])),adim:k.adim.map(a=>[a.t,a.d])}}
const YONTR=Object.fromEntries(Object.entries(YON).map(([i,y])=>[i,[...y]]));
const DIL={en:false,EN,TR,MAL,NOT,BAR,BIRIM,
 y:(t,e)=>DIL.en?e:t,
 mal:a=>DIL.en?MAL[a]??a:a,
 not:a=>DIL.en?NOT[a]??a:a,
 birim:(b,n)=>{if(!DIL.en)return b;const e=BIRIM[b]??b;return typeof e=='function'?e(n):e},
 bar:(i,a)=>DIL.en?BAR[i]??a:a,
 baz:b=>DIL.en?BAZ[b]??b:b,
 sec(en){DIL.en=!!en;for(const k of K){const m=en?{...TR[k.id],yan:undefined,...EN[k.id]}:TR[k.id];for(const a of ALAN)k[a]=m[a];k.adim.forEach((a,i)=>{[a.t,a.d]=m.adim[i]})}
  for(const i in YON)YON[i].splice(0,2,...(en?YONEN:YONTR)[i])}};
return DIL})();
