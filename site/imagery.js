// A concordance of selected poetic images. Match Georgian tokens, including parts
// of hyphenated compounds, without reading or modifying any word annotations.
VT.motifs = {
 sun:['მზე','Sun',/^(?:მზ(?:ე(?!რ)|ი(?!დ)|ობ)|უმზეო)/,'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 'თამარს პოეტი მზეს უწოდებს [3]. თინათინის გამეფების შემდეგ თვით მზე „თინათინებს“ [52]. ვინ ვის ჰფენს ნათელს?',
 'Tamar takes the sun’s name [3]. After Tinatin’s coronation the sun takes hers [52]. Follow the light from ruler to beloved and back.'],
 rose:['ვარდი','Rose',/^ვარდ(?!ა)/,'M12 22v-9m0 5Q5 18 4 13q6 0 8 5m0 2q1-6 8-6-1 5-8 6M12 13Q4 9 6 4l6 3 6-3q2 5-6 9ZM9 5l3-3 3 3',
 'მეფე საკუთარ სიბერეზე დამჭკნარი ვარდით საუბრობს [36]. უცნობი მოყმის სახეზე ვარდს ცრემლი თრთვილად ედება [86].',
 'Rostevan’s rose fades with age [36]. On the stranger’s face a rose suffers frost from tears [86]. Look for the forces that change the flower.'],
 panther:['ვეფხი','Panther',/^ვეფხ(?!ანე)/,'M4 9Q0 2 7 4l2 2h6l2-2q7-2 3 5l1 6-6 6H9l-6-6ZM7 11l2 1m8-1-2 1m-5 3h4l-2 2Zm2 2v2',
 'ჯერ ვეფხის ტყავს ვხედავთ [87]. მოგვიანებით თვით ტარიელი გვიყვება ვეფხთან შეხვედრის ამბავს [915–924]. როგორ იცვლება ჩვენი პირველი შთაბეჭდილება?',
 'First comes the skin [87]. Much later Tariel himself tells of meeting a panther [915–924]. How does his account change that first impression?'],
 lion:['ლომი','Lion',/^(?:ლომ|გა[აი]?ლომ)/,'M12 2l4 3 5 1-1 5 2 5-6 3-4 3-4-3-6-3 2-5-1-5 5-1ZM7 9l3 1m7-1-3 1m-4 4h4l-2 3Z',
 'ვაზირები ლომის ლეკვებით მემკვიდრეობაზე მსჯელობენ [40]. როდის არის ლომი მიმართვა და როდის ჩნდება ნამდვილი ცხოველი?',
 'The viziers make an argument about succession from lion cubs [40]. Distinguish an affectionate address, a claim to courage and an animal in a fight.'],
 moon:['მთვარე','Moon',/^უ?მთვარ/,'M19 17A9 9 0 0 1 8 4a9.4 9.4 0 1 0 11 13ZM17 2v7m-3.5-3.5h7',
 'მილეულ მთვარეს ვარსკვლავიც კი ვერ ეცილება [38]. ვის გვერდით ჩნდება მთვარე და როგორ იცვლება მისი სინათლე?',
 'Even a waning moon outshines a star in the viziers’ argument [38]. Notice whose light the moon shares or rivals.'],
 fire:['ცეცხლი','Fire',/^ცეცხლ/,'M12 22C2 22 3 13 7 9l1 5Q13 8 11 2q8 5 6 12l3-4q3 10-8 12ZM12 22q-4-2 0-7 4 5 0 7',
 'ავთანდილს თინათინის დანახვაზე ცეცხლი უახლდება [42]. რას შეუძლია მისი ჩაქრობა?',
 'One glimpse of Tinatin rekindles Avtandil’s fire [42]. Look for what can put that fire out and what makes it burn again.'],
 tears:['ცრემლი','Tears',/^უ?ცრემლ/,'M12 2C9 7 5 11 5 15a7 7 0 1 0 14 0c0-4-4-8-7-13ZM8 15q0 3 3 4',
 'თინათინის ცრემლი ვარდის ბაღს ავსებს [48], უცნობი მოყმისა კი ყვავილს ყინავს [86]. დააკვირდით ცრემლის ფერს, სითბოსა და რაოდენობას.',
 'Tinatin’s tears fill a rose garden [48]. The stranger’s freeze a flower [86]. Trace the changes in colour, temperature and scale.'],
 sea:['ზღვა','Sea',/^ზღვ(?:ა(?!რ)|ი)/,'M2 10Q8 1 14 6q4 3 0 6 0-4-4-2l-5 5M2 17q3 3 6 0t6 0 7 0M2 21q3 3 6 0t6 0 7 0',
 'როსტევანი გაცემას ზღვის მოძრაობით ხსნის [50]. ერთმანეთს შეადარეთ ზღვა, რომელსაც გმირები კვეთენ, და ზღვა, რომლითაც გრძნობას ზომავენ.',
 'Rostevan uses the sea to explain giving [50]. Compare a sea the travellers have to cross with a sea that measures the extent of a feeling.'],
 pearl:['მარგალიტი','Pearl',/^მარგალიტ/,'M2 13Q3 21 12 21t10-8Q12 18 2 13ZM17 10a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM10 9l1-1',
 'ასხმული მარგალიტი ლექსია [7], ობოლი მარგალიტი კი ამბავი [9]. უცნობი მოყმის ცხენის აღკაზმულობაზე ეს ძვირფასი ქვა უკვე ნივთია [86].',
 'Strung pearls stand for verse [7], a single pearl for a story [9]. On the stranger’s horse they become objects we can almost touch [86].'],
 crystal:['ბროლი','Crystal',/^(?:გა)?ბროლ/,'M2 9l5-6h10l5 6-10 12ZM2 9h20M12 21 8 9l4-6 4 6-4 12',
 'რა ფერს იძენს ბროლი, როცა მას გვერდით ლალი ან გიშერი უჩნდება? ზოგჯერ ერთი სახის დასახატავად რამდენიმე ქვაა საჭირო.',
 'What colour does crystal take on beside ruby or jet? Watch the poet build a face out of several stones.'],
 ruby:['ლალი','Ruby',/^(?:ლალ|ბადახშ|ბალახშ)/,'M12 2l8 7-2 10-6 3-6-3L4 9ZM4 9l8 4 8-4M12 13v9M8 11l4-9 4 9',
 'ბაგრატიონი ბადახშანის ლალს ბაგეების სიწითლეს უკავშირებს [5]. სად არის ძვირფასი ქვა საჩუქარი და სად არის სხეულის ნაწილი?',
 'Bagrationi associates Badakhshan rubies with red lips [5]. Look for the change from a gift one can carry to a feature of the face.'],
 heart:['გული','Heart',/^გულ(?:$|ს|ი|ო$|მ|ნ|ად$)/,'M12 21C-5 10 5-1 12 7c7-8 17 3 0 14ZM4 13h5l2-3 2 6 2-3h5',
 'როგორ მიმართავს გმირი საკუთარ გულს? შეადარეთ გული, რომელიც ჭრილობას იღებს, და გული, რომელსაც პატრონთან კამათი შეუძლია.',
 'How do the characters address their own hearts? Compare a heart that can be wounded with one that can argue with its owner.']
};
VT.imageWords = function (line,key) {
  return Array.from(line.matchAll(/[ა-ჶ]+/g)).filter(m => VT.motifs[key][2].test(m[0]));
};

Object.assign(VT.devices,{
 motif:['მოტივი','Motif','M2 12q5-10 10 0t10 0q-5 10-10 0T2 12ZM12 3v3m0 12v3'],
 voice:['თხრობა','Narration','M4 4h16v13H9l-5 4ZM8 9h8m-8 4h5'],
 symbol:['სიმბოლო','Symbol','M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z'],
 proverb:['აფორიზმი','Aphorism','M3 5h7v7l-5 6m9-13h7v7l-5 6M3 5v7h7m4-7v7h7'],
 personification:['გაპიროვნება','Personification','M12 2a10 10 0 1 0 .01 0ZM8 9h1m6 0h1m-8 5q4 5 8 0'],
 echo:['სიტყვიერი პარალელი','Verbal echo','M2 9h13l-4-4m4 4-4 4m11 2H9l4 4m-4-4 4-4'],
 sound:['ალიტერაცია','Alliteration','M2 10v4m5-8v12m5-15v18m5-15v12m5-8v4'],
 rhyme:['რითმა','Rhyme','M3 4h12m-9 5h9M3 14h12m-9 5h9m4-15h2v15h-2'],
 majama:['მაჯამა','Homonym rhyme','M3 5h7v6H3zM14 5h7v6h-7zM6.5 11v3q0 4 5.5 4t5.5-4v-3'],
 question:['რიტორიკული შეკითხვა','Rhetorical question','M7 8q0-5 5-5t5 5q0 3-3 4.500t-2 3.500M12 20v.5']
});
// Keep the compact build output separate from the original editorial notes.
// For patterned observations the evidence, including each word position,
// travels with the reading so both languages can use the same display.
VT.features = {};
VT.addReadings = function (rows) {
  for (const [n, line, key, phrase, kind, info, ...refs] of rows) {
    const text = kind === 'editor' ? info : [null,null];
    (VT.techniques[n] ||= []).push([line, phrase, key, ...text, ...refs]);
    VT.features[n+'-'+key] = {kind,info};
  }
};
