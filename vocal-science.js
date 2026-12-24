'use strict';
// Original teaching material based on the references; no copied paper figures or full translations.
const VocalScience=Object.freeze({
 practice:{title:'레슨에서 소리 변화 관찰하기',detail:'익숙한 곡의 편한 구간을 레슨에서 확인하기.\n구간·모음 / 음색·음량 변화 / 전환의 매끄러움 / 불편함 여부를 적기.\n관찰만으로 M1·M2를 확정하지 않기. 불편하면 중단하고 선생님과 상의하기.'},
 render(){return `<article class="science-lesson" aria-labelledby="science-title">
 <section class="panel science-intro"><span class="eyebrow blue">보컬 과학 · 첫 번째 단원</span><h2 id="science-title">목소리가 달라지는 원리</h2><p class="science-lead">성대 진동과 공명, 진성·가성의 관계</p><div class="science-takeaway"><b>소리가 달라지는 이유를 나누어 이해해요.</b><p>목소리는 성대가 만든 소리와, 그 소리가 지나가는 공간의 영향을 함께 받아요. 그래서 소리가 밝아지거나 가벼워졌다고 해서 성대의 진동 방식까지 바뀌었다고 단정할 수는 없어요.</p></div><p class="muted">배울 순서 · 소리의 발생 → 진동 방식 → 진성·가성·믹스 → 연습에 적용</p></section>

 <section class="panel science-details"><h3>01 · 공기가 어떻게 목소리가 될까?</h3><p>성대는 목 안의 <b>후두</b>에 서로 마주 놓인 한 쌍의 조직이에요. 양쪽 성대 사이의 틈을 <b>성문</b>이라고 해요. 소리를 낼 때 폐에서 올라온 공기가 성대를 지나고, 성대가 반복해서 진동하며 소리를 만들어요. <small class="science-evidence">[3]</small></p>
 <ol class="science-process"><li><b>공기 공급 · 폐</b><span>소리를 내는 데 필요한 공기를 공급해요.</span></li><li><b>소리 발생 · 성대</b><span>성대가 진동하며 소리의 바탕을 만들어요.</span></li><li><b>소리 변화 · 성도</b><span>소리가 목·입 등의 공간을 지나며 특성이 달라져요.</span></li></ol>
 <p>성대 위쪽에서 소리가 지나가는 목·입 등의 통로를 <b>성도</b>라고 해요. 성도의 모양과 크기에 따라 특정 주파수 성분이 더 두드러질 수 있어요. 이와 관련된 현상이 <b>공명</b>이에요. 성대와 성도는 서로 영향을 주기도 해요. <small class="science-evidence">[3, 4]</small></p>
 <p class="science-example"><b>이해 예시</b><br>한 음을 ‘아’와 ‘우’로 부를 때는 음높이가 같아도 모음과 음색이 달라요. 소리를 이해할 때는 ‘무슨 음인가’와 ‘어떤 색깔의 소리인가’를 따로 살펴보면 좋아요.</p>
 <details><summary>심화 · 소리의 바탕과 음색을 구별하는 이유</summary><div><p>성대에서 만들어진 소리의 특성과 성도의 공명이 함께 최종 음색에 반영돼요. 모음을 바꿔서 음색이 달라진 것과, 성대의 진동 방식이 전환된 것은 같은 사건이 아니에요. 다만 실제 발성에서는 둘이 함께 달라질 수도 있어요. <small class="science-evidence">[4]</small></p><p>따라서 ‘밝은 소리니까 이 방식이다’처럼 음색 하나만으로 몸 안의 움직임을 확정하기는 어려워요.</p></div></details></section>

 <section class="panel science-details"><h3>02 · 성대는 항상 같은 방식으로 진동할까?</h3><p>성대는 하나의 균일한 덩어리가 아니라 겉과 속의 성질이 다른 층으로 이루어져 있어요. <b>M1(엠원)·M2(엠투)</b>는 성대의 진동 방식을 구별하는 말이에요. 진동에 참여하는 조직의 양상과 성대 접촉 등이 달라져요. <small class="science-evidence">[1, 2, 4]</small></p>
 <div class="science-comparison"><section><span class="science-code">M1 · 엠원</span><h4>상대적으로 두꺼운 진동</h4><p>M2에 비해 진동에 참여하는 질량과 진동 폭이 상대적으로 커요.</p><p>평소 말소리 계열을 뜻하는 ‘모달’, 흉성 계열과 연결해 설명하는 경우가 많아요.</p></section><section><span class="science-code">M2 · 엠투</span><h4>상대적으로 얇은 진동</h4><p>M1보다 진동에 참여하는 질량과 진동 폭이 줄어드는 것으로 설명해요.</p><p>가성 계열과 연결되는 경우가 많지만, 항상 숨이 많이 새는 소리만을 뜻하지는 않아요.</p></section></div>
 <p><b>‘질량이 줄어든다’는 성대가 작아지거나 사라진다는 뜻이 아니에요.</b> 진동에 참여하는 부분이 달라진다는 설명이에요. 진동의 폭을 뜻하는 ‘진폭’도 진동의 빠르기와 구별해야 해요. <small class="science-evidence">[2, 4]</small></p>
 <figure class="science-figure"><figcaption><b>음역은 두 칸으로 딱 나뉘지 않아요.</b></figcaption><div class="science-ranges" role="img" aria-label="M1과 M2의 음역 일부가 겹친다는 개념도. 실제 음역과 전환음 수치는 아님."><div><span>M1</span><i class="range-m1"></i></div><div><span>M2</span><i class="range-m2"></i></div><p>두 방식으로 낼 수 있는 구간이 겹쳐요</p></div><small>관계를 나타낸 개념도 · 막대의 길이와 위치는 측정값이 아니에요.</small></figure>
 <p>겹치는 음역에서는 같은 음높이를 M1 또는 M2로 낼 수 있어요. ‘이 음부터 무조건 M2’라고 정하기보다 개인의 소리 변화와 연결을 살펴봐야 해요. <small class="science-evidence">[1]</small></p>
 <details><summary>심화 · 들리는 소리와 몸 안의 작동은 다를 수 있어요</summary><div><p>전환이 귀에 뚜렷하게 들리지 않아도 성대 접촉 신호에는 변화가 나타날 수 있어요. 반대로 음색 변화가 모두 M1·M2 전환인 것도 아니에요. 그래서 진동 방식을 조사할 때는 녹음 외에 성대 접촉을 간접적으로 살피는 검사도 함께 활용해요. <small class="science-evidence">[1, 2]</small></p><p>음높이나 소리의 느낌만으로 개인의 진동 방식을 판정하는 데에는 한계가 있어요.</p></div></details></section>

 <section class="panel science-details"><h3>03 · 진성·가성·두성·믹스는 어떻게 연결할까?</h3><p>진성은 흔히 M1, 가성은 흔히 M2와 연결해 설명해요. 다만 레슨에서 쓰는 이름에는 음색·감각·연결 방식이 함께 담길 수 있어요. 같은 말을 쓰더라도 어떤 뜻인지 먼저 맞추는 게 좋아요. <small class="science-evidence">[2]</small></p>
 <div class="science-concepts"><section><h4>두성 · 느껴지는 위치와 진동 방식을 구별해요</h4><p>‘두성’은 교육 전통에 따라 뜻이 달라요. 머리 쪽에서 느껴진다는 감각 자체가 M2의 증거는 아니에요. 감각을 연습의 힌트로 쓰되, 몸 안의 작동과 그대로 같다고 보지는 않아요.</p></section><section><h4>믹스 · 정해진 혼합 비율이 아니에요</h4><p>믹스라고 불리는 소리가 M1 또는 M2에서 만들어질 수 있어요. ‘M1 50% + M2 50%’ 같은 수치로 이해하기보다, 레슨에서 목표로 하는 음색이나 연결감이 무엇인지 확인해요.</p></section></div>
 <p class="science-example"><b>레슨에서 이렇게 연결해 보세요</b><br>“믹스로 하라고 하실 때, 소리의 무게를 바꾸라는 뜻인가요? 저음과 고음의 연결을 매끄럽게 하라는 뜻인가요?”<br>목표를 구체적으로 맞추면 무엇을 듣고 연습할지 분명해져요.</p>
 <details><summary>심화 · 공명을 조절하는 방법은 모두 같을까?</summary><div><p>성대 접촉과 성도 공명을 함께 살펴보면 진동 방식 사이의 차이와 개인별 공명 조절의 차이가 모두 나타나요. 모든 가수에게 적용할 하나의 공명 조절법으로 정리하기는 어려워요. <small class="science-evidence">[4]</small></p><p>다른 가수의 감각 표현을 그대로 복제하기보다, 내 소리에서 무엇이 달라지는지 선생님과 확인해 보세요.</p></div></details></section>

 <section class="panel"><span class="eyebrow blue">배운 원리를 연습에 연결하기</span><h3>04 · 소리의 변화를 구체적으로 기록해요</h3><p>목표는 진동 방식에 이름을 붙이는 것보다, 내 소리가 어떻게 달라지는지 구체적으로 알아차리는 거예요. 아래 순서로 익숙한 곡의 편한 구간을 레슨에서 확인해 보세요.</p><ol class="science-observe"><li><b>구간과 모음</b> · 어느 가사, 어떤 모음에서 달라졌는지 적어요.</li><li><b>들리는 변화</b> · 음색·음량·연결감을 나누어 적어요.</li><li><b>느낌과 질문</b> · 몸에서 느낀 점과 다음 레슨에서 확인할 점을 적어요.</li></ol>
 <p class="science-example"><b>기록 예시</b><br>“후렴 첫 문장 / ‘아’ 모음 / 올라가면서 음량이 커짐 / 연결이 끊기는 느낌 / 모음이 바뀌는지도 다음 레슨에서 확인.”</p>
 <p class="muted">특정 방식을 만들려고 목을 밀어붙이지 마세요. 불편하면 중단하세요. 이 기록은 관찰을 돕기 위한 것이며, 진동 방식이나 성대 상태를 진단하는 검사는 아니에요.</p><button type="button" data-science-practice>관찰 메모를 내 연습에 추가</button><small class="science-save-hint">내용을 수정한 뒤 ‘연습 저장’을 눌러야 저장돼요.</small></section>

 <aside class="science-footnotes science-details" aria-label="참고문헌"><details><summary>참고문헌 · 3편과 기초 자료</summary><div><p>본문의 번호에 해당하는 근거 자료예요. 집단 연구의 경향을 개인의 전환음이나 단일 훈련법으로 적용하지 않았어요. 원문 링크는 영어예요.</p><ol class="science-bibliography"><li>Roubeau 외 (2009). 성대 진동 방식과 성구의 관계. <a href="https://doi.org/10.1016/j.jvoice.2007.10.014" target="_blank" rel="noopener noreferrer">영어 원문 · DOI ↗</a></li><li>Henrich (2006). 성구의 정의와 명칭에 관한 문헌 검토. <a href="https://doi.org/10.1080/14015430500344844" target="_blank" rel="noopener noreferrer">영어 원문 · DOI ↗</a></li><li>미국 국립 청각·의사소통장애 연구소. 목소리 생성과 관리 기초 안내. <a href="https://www.nidcd.nih.gov/health/taking-care-your-voice" target="_blank" rel="noopener noreferrer">영어 원문 · 기관 안내 ↗</a></li><li>Henrich Bernardoni 외 (2014). 남성 성악가 7명의 진동 방식과 성도 공명. <a href="https://doi.org/10.1121/1.4836255" target="_blank" rel="noopener noreferrer">영어 원문 · DOI ↗</a></li></ol><small>학습용 자체 정리 · 자료 확인 2026.12.24 · 구성 수정 2026.12.25</small></div></details></aside>
 </article>`}
});
