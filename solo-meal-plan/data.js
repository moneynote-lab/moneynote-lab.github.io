/* 한끼값 — 재료 단가표와 초간단 메뉴 데이터
   가격은 2026년 대형마트·온라인몰 평균을 참고한 추정치입니다.
   price: 포장 1개 가격, per: 그 포장으로 만들 수 있는 1인분 수 */
window.MEAL_DATA = (function () {
  const CORNERS = ['곡물·면', '채소', '정육·계란', '수산·건어물', '유제품', '가공·통조림', '양념'];

  const INGREDIENTS = {
    rice:        { name: '쌀',           corner: '곡물·면',     pack: '4kg',           price: 16900, per: 20 },
    pasta:       { name: '스파게티면',    corner: '곡물·면',     pack: '500g',          price: 2480,  per: 4 },
    ramen:       { name: '라면',          corner: '곡물·면',     pack: '5입',           price: 4200,  per: 5 },
    udon:        { name: '냉동우동',      corner: '곡물·면',     pack: '5입',           price: 4500,  per: 5 },
    bread:       { name: '식빵',          corner: '곡물·면',     pack: '8장',           price: 3780,  per: 4 },
    curry:       { name: '고형카레',      corner: '곡물·면',     pack: '6인분',         price: 4980,  per: 6 },
    cereal:      { name: '시리얼',        corner: '곡물·면',     pack: '500g',          price: 4900,  per: 5 },
    flour:       { name: '부침가루',      corner: '곡물·면',     pack: '1kg',           price: 2980,  per: 6 },

    onion:       { name: '양파',          corner: '채소',        pack: '1.5kg',         price: 2980,  per: 10 },
    greenOnion:  { name: '대파',          corner: '채소',        pack: '1단',           price: 2480,  per: 8 },
    cabbage:     { name: '양배추',        corner: '채소',        pack: '1통',           price: 3480,  per: 8 },
    carrot:      { name: '당근',          corner: '채소',        pack: '1kg',           price: 2480,  per: 8 },
    potato:      { name: '감자',          corner: '채소',        pack: '1kg',           price: 2980,  per: 6 },
    mushroom:    { name: '양송이버섯',    corner: '채소',        pack: '200g',          price: 2480,  per: 2 },
    tomato:      { name: '방울토마토',    corner: '채소',        pack: '500g',          price: 4500,  per: 5 },
    sweetPotato: { name: '고구마',        corner: '채소',        pack: '1kg',           price: 4980,  per: 5 },
    garlic:      { name: '다진마늘',      corner: '채소',        pack: '500g',          price: 3480,  per: 15 },

    egg:         { name: '계란',          corner: '정육·계란',   pack: '10구',          price: 3680,  per: 10 },
    chicken:     { name: '냉동 닭가슴살', corner: '정육·계란',   pack: '1kg',           price: 9900,  per: 6 },
    pork:        { name: '돼지 앞다리살', corner: '정육·계란',   pack: '500g',          price: 6480,  per: 3 },
    sausage:     { name: '비엔나소시지',  corner: '정육·계란',   pack: '500g',          price: 4480,  per: 4 },
    spam:        { name: '스팸',          corner: '정육·계란',   pack: '200g',          price: 3480,  per: 2 },

    tuna:        { name: '참치캔',        corner: '수산·건어물', pack: '150g',          price: 1680,  per: 1 },
    fishcake:    { name: '어묵',          corner: '수산·건어물', pack: '500g',          price: 3980,  per: 4 },
    seaweed:     { name: '미역',          corner: '수산·건어물', pack: '50g',           price: 2980,  per: 5 },
    laver:       { name: '김',            corner: '수산·건어물', pack: '10장',          price: 2200,  per: 5 },

    cheese:      { name: '슬라이스치즈',  corner: '유제품',      pack: '10장',          price: 3980,  per: 10 },
    milk:        { name: '우유',          corner: '유제품',      pack: '1L',            price: 2880,  per: 5 },
    butter:      { name: '버터',          corner: '유제품',      pack: '200g',          price: 5480,  per: 10 },
    yogurt:      { name: '요거트',        corner: '유제품',      pack: '4입',           price: 3980,  per: 4 },

    tofu:        { name: '두부',          corner: '가공·통조림', pack: '1모 300g',      price: 1780,  per: 2 },
    kimchi:      { name: '김치',          corner: '가공·통조림', pack: '1kg',           price: 8900,  per: 10 },
    tomatoSauce: { name: '토마토소스',    corner: '가공·통조림', pack: '600g',          price: 3480,  per: 4 },
    dumpling:    { name: '냉동만두',      corner: '가공·통조림', pack: '1kg',           price: 7480,  per: 4 },
    corn:        { name: '스위트콘',      corner: '가공·통조림', pack: '340g',          price: 1980,  per: 3 },

    seasoning:   { name: '기본양념 세트', corner: '양념', pack: '간장·참기름·소금', price: 5000, per: 15 },
    gochujang:   { name: '고추장',        corner: '양념',        pack: '500g',          price: 3980,  per: 10 },
    mayo:        { name: '마요네즈',      corner: '양념',        pack: '300g',          price: 2980,  per: 8 }
  };

  const MENUS = [
    {
      id: 'tunaEggRice', emoji: '🍳', name: '참치계란간장밥', method: '전자레인지', minutes: 7,
      ing: { rice: 1, egg: 2, tuna: 1, laver: 1, seasoning: 1, greenOnion: 0.3 },
      steps: ['따뜻한 밥 위에 기름 뺀 참치와 계란프라이를 올린다', '간장 1큰술·참기름 반 큰술, 김과 대파를 뿌린다'],
      note: '밥만 있으면 5분'
    },
    {
      id: 'sausageRamen', emoji: '🍜', name: '소시지치즈라면', method: '원팬', minutes: 8,
      ing: { ramen: 1, egg: 1, cheese: 1, sausage: 1, greenOnion: 0.3, onion: 0.3 },
      steps: ['물 500ml에 스프·소시지·양파를 넣고 끓인다', '면 넣고 3분, 계란과 치즈를 올려 1분 더'],
      note: '단가 낮은 날용'
    },
    {
      id: 'spamKimchiFriedRice', emoji: '🍚', name: '스팸김치볶음밥', method: '원팬', minutes: 10,
      ing: { rice: 1, spam: 1, kimchi: 1, egg: 1, onion: 0.3, gochujang: 0.5 },
      steps: ['팬에 스팸·김치·양파를 2분 볶는다', '밥과 고추장 반 큰술 넣고 3분, 계란프라이를 얹는다'],
      note: '김치 소진 1순위'
    },
    {
      id: 'tofuKimchiRice', emoji: '🥘', name: '두부김치덮밥', method: '원팬', minutes: 10,
      ing: { tofu: 1, kimchi: 1, rice: 1, greenOnion: 0.3, gochujang: 0.5 },
      steps: ['두부를 1cm로 썰어 팬에 노릇하게 굽는다', '김치와 고추장을 넣고 2분 볶아 밥 위에 얹는다'],
      note: '단백질 20g'
    },
    {
      id: 'mushroomPasta', emoji: '🍝', name: '양송이토마토파스타', method: '원팬', minutes: 10,
      ing: { pasta: 1, tomatoSauce: 1, mushroom: 0.5, onion: 0.5, garlic: 0.5, cheese: 1, butter: 0.5 },
      steps: ['면을 7분 삶아 건진다(면수 반 컵 남기기)', '팬에 버터·마늘·양송이·양파 2분, 소스와 면을 넣고 1분'],
      note: '면수로 농도 조절'
    },
    {
      id: 'chickenSteakRice', emoji: '🍗', name: '닭가슴살스테이크덮밥', method: '원팬', minutes: 10,
      ing: { chicken: 1, rice: 1, cabbage: 0.5, mayo: 0.5, garlic: 0.3 },
      steps: ['닭가슴살에 소금·마늘을 뿌려 앞뒤 4분 굽는다', '채 썬 양배추와 함께 밥 위에 올리고 마요 소스'],
      note: '고단백 30g'
    },
    {
      id: 'udonNabe', emoji: '🍲', name: '우동나베', method: '원팬', minutes: 9,
      ing: { udon: 1, fishcake: 1, egg: 1, greenOnion: 0.5, cabbage: 0.3, seasoning: 1 },
      steps: ['물 500ml에 간장 1큰술, 어묵·양배추를 넣고 끓인다', '우동과 계란을 넣고 3분, 대파를 올린다'],
      note: '국물까지 한 끼'
    },
    {
      id: 'tunaKimchiStew', emoji: '🥘', name: '참치김치찌개+밥', method: '원팬', minutes: 10,
      ing: { kimchi: 1, tuna: 1, tofu: 0.5, rice: 1, greenOnion: 0.3 },
      steps: ['김치와 참치를 2분 볶아 물 400ml를 붓는다', '두부를 넣고 5분 끓여 밥과 함께'],
      note: '국물 요리 기본'
    },
    {
      id: 'curryRice', emoji: '🍛', name: '카레라이스', method: '원팬', minutes: 10,
      ing: { curry: 1, potato: 0.5, carrot: 0.5, onion: 0.5, pork: 0.5, rice: 1 },
      steps: ['감자·당근·양파·고기를 3분 볶는다', '물 300ml와 카레 1조각, 5분 끓여 밥에 얹는다'],
      note: '두 끼분으로 늘리기 좋음'
    },
    {
      id: 'porkDuruchigi', emoji: '🥩', name: '돼지두루치기덮밥', method: '원팬', minutes: 10,
      ing: { pork: 1, rice: 1, kimchi: 0.5, gochujang: 0.5, onion: 0.3, greenOnion: 0.3 },
      steps: ['고추장 1큰술·간장 1큰술에 고기를 버무린다', '양파·김치와 5분 볶아 밥 위에 얹는다'],
      note: '주말 든든한 한 끼'
    },
    {
      id: 'dumplingKimchiJjim', emoji: '🥟', name: '만두김치찜+밥', method: '전자레인지', minutes: 8,
      ing: { dumpling: 1, kimchi: 1, tofu: 0.5, greenOnion: 0.3, rice: 1 },
      steps: ['내열용기에 김치·두부·만두를 차례로 담는다', '물 3큰술 뿌려 랩 씌우고 전자레인지 5분'],
      note: '설거지 최소'
    },
    {
      id: 'sweetPotatoCheese', emoji: '🍠', name: '고구마치즈구이+삶은계란', method: '전자레인지', minutes: 8,
      ing: { sweetPotato: 1, cheese: 2, milk: 0.5, butter: 0.5, egg: 1 },
      steps: ['고구마를 포크로 찍어 전자레인지 5분', '으깬 고구마에 우유·버터·치즈를 올려 1분 더'],
      note: '아침 대용'
    },
    {
      id: 'cornCheeseRice', emoji: '🌽', name: '콘치즈밥', method: '전자레인지', minutes: 7,
      ing: { rice: 1, corn: 1, cheese: 2, mayo: 0.5, butter: 0.5 },
      steps: ['밥에 콘·마요·버터를 섞어 그릇에 담는다', '치즈를 덮고 전자레인지 1분 30초'],
      note: '야식으로도'
    },
    {
      id: 'eggToast', emoji: '🍞', name: '달걀치즈토스트', method: '원팬', minutes: 6,
      ing: { bread: 1, egg: 2, cheese: 1, butter: 0.5, milk: 0.5 },
      steps: ['식빵을 팬에 버터로 2분 굽는다', '우유 섞은 계란을 스크램블해 치즈와 함께 올린다'],
      note: '3,000원 이하 아침'
    },
    {
      id: 'tunaSaladBowl', emoji: '🥗', name: '참치샐러드볼', method: '무조리', minutes: 5,
      ing: { tomato: 1, cabbage: 0.5, tuna: 1, egg: 1, mayo: 0.7 },
      steps: ['양배추를 채 썰고 방울토마토를 반으로 가른다', '삶은 계란·참치·마요를 올려 비빈다'],
      note: '불 안 쓰는 날'
    },
    {
      id: 'yogurtGranola', emoji: '🥣', name: '요거트그래놀라볼', method: '무조리', minutes: 3,
      ing: { cereal: 1.5, yogurt: 1, milk: 0.5 },
      steps: ['그릇에 요거트와 우유를 붓는다', '시리얼을 올려 바로'],
      note: '입맛 없을 때'
    },
    {
      id: 'tunaSeaweedSoup', emoji: '🍲', name: '참치미역국+밥', method: '원팬', minutes: 10,
      ing: { seaweed: 1, seasoning: 1, rice: 1, tuna: 1 },
      steps: ['불린 미역을 참기름에 2분 볶는다', '물 500ml와 참치를 넣고 5분, 간장으로 간'],
      note: '속 편한 한 끼'
    },
    {
      id: 'spamKimchiJeon', emoji: '🥞', name: '스팸김치전', method: '원팬', minutes: 10,
      ing: { kimchi: 1, flour: 1.5, egg: 1, onion: 0.3, spam: 0.5 },
      steps: ['김치·스팸·양파를 잘게 썰어 반죽한다', '팬에 기름 두르고 앞뒤 3분씩 부친다'],
      note: '주말 반찬 겸'
    },
    {
      id: 'tunaMayoRice', emoji: '🍙', name: '참치마요덮밥', method: '전자레인지', minutes: 5,
      ing: { rice: 1, tuna: 1, mayo: 1, laver: 1, corn: 0.5 },
      steps: ['밥에 참치·마요·콘을 올린다', '전자레인지 1분, 김가루를 뿌린다'],
      note: '5분 완성'
    }
  ];

  return { CORNERS, INGREDIENTS, MENUS };
})();
