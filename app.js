document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initTabs();
    initCalculator();
    initExplorer();
    initSmoothScroll();
});

/* ==========================================
 * 1. Theme Toggle (Light / Dark Mode)
 * ========================================== */
function initTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = themeToggleBtn.querySelector('i');
    
    // Check saved theme or preference
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
        
        // Simple click micro-animation
        themeToggleBtn.style.transform = 'scale(0.9)';
        setTimeout(() => themeToggleBtn.style.transform = 'none', 100);
    });

    function updateThemeIcon(theme) {
        if (theme === 'dark') {
            themeIcon.className = 'fa-solid fa-sun';
            themeIcon.style.color = '#eab308'; // Amber sun color
        } else {
            themeIcon.className = 'fa-solid fa-moon';
            themeIcon.style.color = '';
        }
    }
}

/* ==========================================
 * 2. Tab Navigation Control
 * ========================================== */
function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('aria-controls');
            
            // Remove active status from all buttons & panels
            tabBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            tabPanels.forEach(p => {
                p.classList.remove('active');
            });

            // Set active status on current button & panel
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');
            
            const activePanel = document.getElementById(targetId);
            activePanel.classList.add('active');

            // Synchronize with Calculator select option
            const calcRegionSelect = document.getElementById('calc-region');
            if (btn.id === 'tab-gangjin') {
                calcRegionSelect.value = 'gangjin';
            } else if (btn.id === 'tab-jecheon') {
                calcRegionSelect.value = 'jecheon';
            } else if (btn.id === 'tab-general') {
                calcRegionSelect.value = 'general';
            }
            // Trigger recalculation check and youth toggle visibility
            handleRegionChange(calcRegionSelect.value);
        });
    });
}

/* ==========================================
 * 3. Interactive Refund Calculator Logic
 * ========================================== */
function initCalculator() {
    const calcRegion = document.getElementById('calc-region');
    const calcTravelers = document.getElementById('calc-travelers');
    const calcIsYouth = document.getElementById('calc-is-youth');
    const calcExpense = document.getElementById('calc-expense');
    const btnCalculate = document.getElementById('btn-calculate');
    const youthGroup = document.getElementById('youth-group');

    // Handle initial state
    handleRegionChange(calcRegion.value);

    // Watch region changes to show/hide youth option (only Gangjin supports 70% youth refund in 2026)
    calcRegion.addEventListener('change', (e) => {
        handleRegionChange(e.target.value);
        // Automatically sync active tab
        syncTabWithRegion(e.target.value);
    });

    // Handle calculate button trigger
    btnCalculate.addEventListener('click', calculateRefund);

    // Dynamic calculate on input updates for live-feel
    calcExpense.addEventListener('input', calculateRefund);
    calcTravelers.addEventListener('change', calculateRefund);
    calcIsYouth.addEventListener('change', calculateRefund);
}

// Show/Hide youth checkbox depending on region select
function handleRegionChange(regionValue) {
    const youthGroup = document.getElementById('youth-group');
    if (regionValue === 'gangjin') {
        youthGroup.style.display = 'block';
    } else {
        youthGroup.style.display = 'none';
        document.getElementById('calc-is-youth').checked = false;
    }
    calculateRefund();
}

// Sync current tab with region dropdown selection
function syncTabWithRegion(regionValue) {
    const tabGangjin = document.getElementById('tab-gangjin');
    const tabJecheon = document.getElementById('tab-jecheon');
    const tabGeneral = document.getElementById('tab-general');

    const triggerClick = (tab) => {
        // We temporarily disable tab panel synchronization in click to avoid loops
        const activeClass = 'active';
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove(activeClass);
            btn.setAttribute('aria-selected', 'false');
        });
        document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove(activeClass));

        tab.classList.add(activeClass);
        tab.setAttribute('aria-selected', 'true');
        const panelId = tab.getAttribute('aria-controls');
        document.getElementById(panelId).classList.add(activeClass);
    };

    if (regionValue === 'gangjin') {
        triggerClick(tabGangjin);
    } else if (regionValue === 'jecheon') {
        triggerClick(tabJecheon);
    } else {
        triggerClick(tabGeneral);
    }
}

// Main calculation engine
function calculateRefund() {
    const region = document.getElementById('calc-region').value;
    const travelers = parseInt(document.getElementById('calc-travelers').value) || 1;
    const isYouth = document.getElementById('calc-is-youth').checked;
    const expenseInput = document.getElementById('calc-expense');
    
    let expense = parseInt(expenseInput.value) || 0;
    if (expense < 0) {
        expense = 0;
        expenseInput.value = 0;
    }

    let refundRate = 0.50; // default 50%
    let maxLimit = 100000; // default 100,000 KRW
    let refundMethod = '';
    let regionTitle = '';
    let checklistHtml = '';

    // Region rulesets
    if (region === 'gangjin') {
        regionTitle = '전남 강진군 여행 시';
        refundMethod = '모바일 강진사랑상품권 (Chak 앱)';
        
        if (travelers === 1) {
            if (isYouth) {
                refundRate = 0.70; // Youth 70%
                maxLimit = 140000;  // 70% of 200,000 is 140,000
            } else {
                refundRate = 0.50;
                maxLimit = 100000;
            }
        } else {
            // Team (2+ people)
            refundRate = 0.50;
            maxLimit = 200000; // Team max 200,000
        }

        checklistHtml = `
            <li>강진군 관내 지정 관광지 2개소 이상 방문 및 본인 얼굴 식별 가능 인증 사진</li>
            <li>지역 상품권 앱(Chak) 결제 내역 확인서 (숙박은 종이 영수증 예외 허용)</li>
            <li>완도, 해남, 영암, 장흥 거주자는 환급 대상에서 제외</li>
            <li>여행 종료 후 7일 이내에 강진 반값여행 홈페이지에 신청 완료</li>
        `;

    } else if (region === 'jecheon') {
        regionTitle = '충북 제천시 여행 시';
        refundMethod = "모바일 제천화폐 '모아' (Moa)";
        
        refundRate = 0.50;
        if (travelers === 1) {
            maxLimit = 100000;
        } else {
            maxLimit = 200000;
        }

        checklistHtml = `
            <li>제천 관내 소비 실영수증 증빙 필수 (식비, 숙박비, 관광 체험비 등)</li>
            <li>원주, 영월, 충주, 단양, 문경 거주자는 환급 대상에서 제외</li>
            <li>여행 종료 후 14일 이내 제천 반값여행 홈페이지에 정산 신청</li>
            <li>예산 상황 및 정책에 따라 가족 단위(최대 5인) 신청 시 최대 50만 원까지 우대 가능</li>
        `;

    } else {
        regionTitle = '전국 기타 인구감소지역 여행 시';
        refundMethod = '해당 지자체 모바일 지역사랑상품권';
        
        refundRate = 0.50;
        if (travelers === 1) {
            maxLimit = 100000;
        } else {
            maxLimit = 200000;
        }

        checklistHtml = `
            <li>여행 최소 1~2일 전 해당 지자체 반값여행 홈페이지 사전 신청 필수</li>
            <li>지정 관광지 방문 인증(인증샷 등) 및 관내 소비 영수증 수집</li>
            <li>해당 지자체 주민 및 접경 인접지역 거주자는 환급 대상에서 제외될 수 있음</li>
            <li>지정된 기한(여행 후 보통 7~14일) 내 증빙 첨부하여 정산 신청</li>
        `;
    }

    // Calculations
    const calculatedRefund = Math.min(expense * refundRate, maxLimit);
    
    // UI Display updates
    document.getElementById('result-region-title').textContent = regionTitle;
    document.getElementById('result-total-expense').textContent = expense.toLocaleString() + '원';
    document.getElementById('result-refund-rate').textContent = (refundRate * 100) + '%';
    document.getElementById('result-refund-amount').textContent = Math.round(calculatedRefund).toLocaleString() + '원';
    document.getElementById('result-refund-method').textContent = refundMethod;
    document.getElementById('result-checklist-items').innerHTML = checklistHtml;

    // Trigger feedback glow effect
    const resultBox = document.getElementById('calc-result-box');
    resultBox.classList.add('calc-active');
    setTimeout(() => {
        resultBox.classList.remove('calc-active');
    }, 400);
}

/* ==========================================
 * 4. General Smooth Scroll Utilities
 * ========================================== */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerOffset = 80;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/* ==========================================
 * 5. Regional Explorer Directory & Database
 * ========================================== */
const regionsData = {
    pyeongchang: {
        title: "강원 평창군 반값여행",
        badge: "강원권",
        period: "2026년 상반기 진행 중 (예산 소진 시 조기 마감)",
        method: "모바일 평창사랑상품권 (지출 50% 환급, 최대 10만/팀20만)",
        attractions: [
            "<strong>대관령 양떼목장:</strong> 푸른 초원과 귀여운 양들이 있는 평창의 대표 힐링 코스",
            "<strong>오대산 월정사 전나무숲길:</strong> 천년 고찰 월정사 입구의 울창한 전나무 숲 산책로",
            "<strong>발왕산 기 스카이워크:</strong> 케이블카를 타고 해발 1,458m 정상에서 즐기는 아찔한 전망"
        ],
        foods: [
            "<strong>추천 먹거리:</strong> 쫄깃하고 담백한 황태구이, 메밀전병, 고소한 대관령 한우",
            "<strong>추천 기념품:</strong> 봉평 전통 메밀가루, 평창 라벤더 에센셜 오일 및 허브 제품"
        ],
        link: "https://korean.visitkorea.or.kr"
    },
    yeongwol: {
        title: "강원 영월군 반값여행",
        badge: "강원권",
        period: "2026년 상반기 진행 중 (예산 소진 시 조기 마감)",
        method: "모바일 영월사랑상품권 (지출 50% 환급, 최대 10만/팀20만)",
        attractions: [
            "<strong>선암마을 한반도지형:</strong> 삼면이 바다로 둘러싸인 한반도를 빼닮은 신비로운 절경",
            "<strong>별마로천문대:</strong> 봉래산 정상에서 영월 읍내의 야경과 별빛을 관측하는 낭만 코스",
            "<strong>청령포:</strong> 단종의 유배지로 서글픈 역사와 울창한 송림이 어우러진 섬 아닌 섬"
        ],
        foods: [
            "<strong>추천 먹거리:</strong> 구수한 곤드레밥 정식, 매콤한 영월 닭강정, 수수부꾸미/전병",
            "<strong>추천 기념품:</strong> 청정 영월 고사리/나물 세트, 당도 높은 영월 포도"
        ],
        link: "https://korean.visitkorea.or.kr"
    },
    hoengseong: {
        title: "강원 횡성군 반값여행",
        badge: "강원권",
        period: "2026년 상반기 진행 중 (예산 소진 시 조기 마감)",
        method: "모바일 횡성사랑카드 (지출 50% 환급, 최대 10만/팀20만)",
        attractions: [
            "<strong>횡성호수길 (5구역):</strong> 호수를 따라 물그림자를 감상하며 걷는 평탄하고 아름다운 산책로",
            "<strong>안흥찐빵마을:</strong> 전통 가마솥 방식으로 팥소를 직접 끓여 빚는 찐빵의 원조 골목",
            "<strong>국립횡성숲체원:</strong> 울창한 잣나무 숲속에서 즐기는 다양한 산림 교육/치유 프로그램"
        ],
        foods: [
            "<strong>추천 먹거리:</strong> 대한민국 최고 명품 횡성 한우구이, 뜨끈한 한우 우거지탕",
            "<strong>추천 기념품:</strong> 횡성 한우 육포, 자연산 횡성 더덕 및 더덕 가공품"
        ],
        link: "https://korean.visitkorea.or.kr"
    },
    jecheon: {
        title: "충북 제천시 반값여행",
        badge: "충북권",
        period: "2026년 상반기 진행 중 (사전 신청 필수, 여행 2일 전까지)",
        method: "모바일 제천화폐 '모아' (지출 50% 환급, 최대 10만/팀20만, 가족 우대시 최대 50만)",
        attractions: [
            "<strong>의림지와 제림:</strong> 삼한시대 축조된 호수로 소나무 숲과 용추폭포 유리전망대가 유명",
            "<strong>청풍호반케이블카:</strong> 비봉산 정상에서 그림 같은 청풍호 다도해 풍경을 감상하는 코스",
            "<strong>옥순봉 출렁다리:</strong> 명승 옥순봉 아래 청풍호반 위를 걷는 스릴 만점 다리"
        ],
        foods: [
            "<strong>추천 먹거리:</strong> 한방 약초로 우려낸 한방 약초 밥상, 매콤달콤한 재래시장 빨간오뎅",
            "<strong>추천 기념품:</strong> 덩실분식 전통 찹쌀떡과 도넛, 제천몰 고품질 황기 및 약초 가공품"
        ],
        link: "https://www.jecheon.go.kr"
    },
    gochang: {
        title: "전북 고창군 반값여행",
        badge: "전북권",
        period: "2026년 상반기 진행 중 (예산 소진 시 조기 마감)",
        method: "모바일 고창사랑상품권 (지출 50% 환급, 최대 10만/팀20만)",
        attractions: [
            "<strong>고창읍성:</strong> 자연석으로 축조된 조선시대 성곽으로 성밟기 놀이와 울창한 대숲이 일품",
            "<strong>선운사:</strong> 봄 동백, 가을 상사화와 단풍이 절경을 이루는 도솔산의 유서 깊은 고찰",
            "<strong>고인돌유적지 & 학원농장:</strong> 세계문화유산인 고인돌 군락지와 광활한 청보리밭/메밀밭"
        ],
        foods: [
            "<strong>추천 먹거리:</strong> 숯불에 구워 고소한 풍천장어구이, 시원한 바지락칼국수",
            "<strong>추천 기념품:</strong> 무농약 고창 복분자주 및 복분자 즙, 달콤한 고창 황토 수박"
        ],
        link: "https://korean.visitkorea.or.kr"
    },
    gangjin: {
        title: "전남 강진군 반값여행",
        badge: "전남권",
        period: "2026. 06. 10(수) ~ 08. 31(일) (사전 신청 필수, 여행 1일 전까지)",
        method: "모바일 강진사랑상품권 Chak (지출 50% 환급, 개인10만/팀20만, 청년 70% 최대 14만)",
        attractions: [
            "<strong>가우도:</strong> 강진만의 푸른 보석 같은 섬으로 출렁다리, 짚트랙, 모노레일이 어우러진 명소",
            "<strong>다산초당 & 백련사:</strong> 다산 정약용 유배지와 동백림 오솔길로 이어지는 학문과 사색의 길",
            "<strong>영랑생가 & 사의재:</strong> 김영랑 시인의 생가와 다산이 강진에 처음 머물렀던 주막집"
        ],
        foods: [
            "<strong>추천 먹거리:</strong> 40여 가지 상다리가 휘어지는 강진 한정식, 마량놀토수산시장 제철 회",
            "<strong>추천 기념품:</strong> 쌀귀리로 빚은 촉촉한 강진책빵, 고려청자 전시장 기념 도자기"
        ],
        link: "https://www.gangjintour.com"
    },
    yeonggwang: {
        title: "전남 영광군 반값여행",
        badge: "전남권",
        period: "2026년 상반기 진행 중 (예산 소진 시 조기 마감)",
        method: "모바일 영광사랑상품권 (지출 50% 환급, 최대 10만/팀20만)",
        attractions: [
            "<strong>백수해안도로:</strong> 한국의 아름다운 길 100선에 빛나는 해안 드라이브 코스와 노을 정원",
            "<strong>불갑사:</strong> 전국 최대 규모의 꽃무릇(상사화) 군락지를 품은 천년 역사 고찰",
            "<strong>칠산타워:</strong> 전남 최고 높이의 전망 타워로 서해바다의 비경과 대교를 한눈에 조망"
        ],
        foods: [
            "<strong>추천 먹거리:</strong> 굴비정식(조기구이, 찌개, 보리굴비), 매콤하고 개운한 백합죽",
            "<strong>추천 기념품:</strong> 향긋하고 쫄깃한 영광 모싯잎 송편, 명품 육백년 전통 천일염"
        ],
        link: "https://korean.visitkorea.or.kr"
    },
    haenam: {
        title: "전남 해남군 반값여행",
        badge: "전남권",
        period: "2026년 상반기 진행 중 (예산 소진 시 조기 마감)",
        method: "모바일 해남사랑상품권 (지출 50% 환급, 최대 10만/팀20만)",
        attractions: [
            "<strong>땅끝마을전망대:</strong> 한반도의 최남단 상징탑으로 갈두산 정상에서 탁 트인 다도해 관람",
            "<strong>대흥사:</strong> 두륜산 자락에 위치한 유네스코 고찰로 수려한 계곡과 숲터널 산책로",
            "<strong>우수영국민관광지:</strong> 이순신 장군의 명량대첩 전승지로 울돌목 회오리 바다와 케이블카"
        ],
        foods: [
            "<strong>추천 먹거리:</strong> 해남 닭코스요리(닭육회, 주물럭, 백숙, 닭죽), 해남 삼치회",
            "<strong>추천 기념품:</strong> 해남 고구마 타르트 및 꿀고구마빵, 땅끝 햇빛 천일염"
        ],
        link: "https://korean.visitkorea.or.kr"
    },
    goheung: {
        title: "전남 고흥군 반값여행",
        badge: "전남권",
        period: "2026년 상반기 진행 중 (예산 소진 시 조기 마감)",
        method: "모바일 고흥사랑상품권 (지출 50% 환급, 최대 10만/팀20만)",
        attractions: [
            "<strong>나로우주센터 우주과학관:</strong> 한국 최초의 우주발사체 나로호 발사 현장과 우주 과학 체험관",
            "<strong>연홍도:</strong> 섬 전체가 야외 미술관이자 아기자기한 골목 벽화로 꾸며진 예술의 섬",
            "<strong>거금도 생태공원 & 거금대교:</strong> 바다 위에 뜬 복층 대교와 해안 생태 숲길 산책로"
        ],
        foods: [
            "<strong>추천 먹거리:</strong> 겨울 보양식 삼치회, 구수한 숯불 장어구이, 전어구이/무침",
            "<strong>추천 기념품:</strong> 고향의 향을 담은 고흥 유자청 및 유자빵, 고흥 석류 액기스"
        ],
        link: "https://korean.visitkorea.or.kr"
    },
    wando: {
        title: "전남 완도군 반값여행",
        badge: "전남권",
        period: "2026년 상반기 진행 중 (예산 소진 시 조기 마감)",
        method: "모바일 완도사랑상품권 (지출 50% 환급, 최대 10만/팀20만)",
        attractions: [
            "<strong>완도타워:</strong> 모노레일을 타고 다도해 일출공원을 올라 완도항과 제주도까지 바라보는 전망",
            "<strong>정도리 구계등:</strong> 파도에 쓸리며 신비로운 소리를 내는 아홉 계단 자갈 해변",
            "<strong>청산도 슬로길:</strong> 유채꽃으로 가득 차오르는 아시아 최초의 슬로시티"
        ],
        foods: [
            "<strong>추천 먹거리:</strong> 영양 가득 전복 코스 요리(회, 구이, 죽), 해조류 비빔밥",
            "<strong>추천 기념품:</strong> 청정 바다 완도산 건어물(김, 미역, 다시마), 완도 명물 전복빵"
        ],
        link: "https://korean.visitkorea.or.kr"
    },
    yeongam: {
        title: "전남 영암군 반값여행",
        badge: "전남권",
        period: "2026년 상반기 진행 중 (예산 소진 시 조기 마감)",
        method: "모바일 영암사랑상품권 (지출 50% 환급, 최대 10만/팀20만)",
        attractions: [
            "<strong>월출산 기찬랜드:</strong> 월출산 계곡물을 끌어와 만든 천연 자연 풀장과 기건강 센터",
            "<strong>왕인박사유적지:</strong> 일본 아스카 문화의 시조가 된 왕인 박사의 탄생지와 학문 전파 역사 기념비",
            "<strong>월출산 국립공원 구름다리:</strong> 해발 120m 높이의 지상 허공에 설치된 아찔한 현수교"
        ],
        foods: [
            "<strong>추천 먹거리:</strong> 독천 낙지거리 갈낙탕(갈비+낙지), 매콤한 낙지 호롱구이",
            "<strong>추천 기념품:</strong> 당도 높은 영암 무화과 잼 및 영암 무화과 양과자"
        ],
        link: "https://korean.visitkorea.or.kr"
    },
    miryang: {
        title: "경남 밀양시 반값여행",
        badge: "경남권",
        period: "2026년 상반기 진행 중 (예산 소진 시 조기 마감)",
        method: "모바일 밀양사랑상품권 (지출 50% 환급, 최대 10만/팀20만)",
        attractions: [
            "<strong>영남루:</strong> 밀양강 벽강 절벽 위에 우뚝 솟은 삼대 명루 중 하나이자 야경 명소",
            "<strong>위양지:</strong> 연못 가운데 완재정과 봄날 흰 이팝나무 꽃이 아름답게 조화되는 포토 스폿",
            "<strong>만어사 & 트윈터널:</strong> 종소리가 나는 돌들과 화려한 LED 조명 터널"
        ],
        foods: [
            "<strong>추천 먹거리:</strong> 맑고 시원한 육수의 밀양 돼지국밥, 달콤하고 쫀득한 대추빵",
            "<strong>추천 기념품:</strong> 전국 제일의 당도를 자랑하는 얼음골 사과 및 건사과 칩"
        ],
        link: "https://korean.visitkorea.or.kr"
    },
    hadong: {
        title: "경남 하동군 반값여행",
        badge: "경남권",
        period: "2026년 상반기 진행 중 (예산 소진 시 조기 마감)",
        method: "모바일 하동사랑상품권 (지출 50% 환급, 최대 10만/팀20만)",
        attractions: [
            "<strong>화개장터:</strong> 영호남의 화합 장터이자 섬진강 변 대표 5일장 전통시장",
            "<strong>쌍계사 십리벚꽃길:</strong> 양옆의 고목 벚나무들이 터널을 이룬 봄철 최고 인기 드라이브 길",
            "<strong>삼성궁 (청학동):</strong> 에메랄드빛 호수와 옛 소도 돌성들이 어우러진 신비로운 풍경"
        ],
        foods: [
            "<strong>추천 먹거리:</strong> 시원하고 개운한 재첩국, 구수한 참게탕 및 은어 회/구이",
            "<strong>추천 기념품:</strong> 임금님께 진상하던 하동 야생 녹차 잎 및 수제 대봉감 곶감"
        ],
        link: "https://korean.visitkorea.or.kr"
    },
    hapcheon: {
        title: "경남 합천군 반값여행",
        badge: "경남권",
        period: "2026년 상반기 진행 중 (예산 소진 시 조기 마감)",
        method: "모바일 합천사랑상품권 (지출 50% 환급, 최대 10만/팀20만)",
        attractions: [
            "<strong>해인사와 장경판전:</strong> 팔만대장경판을 소장한 민족의 유산이자 유네스코 기록유산",
            "<strong>합천영상테마파크:</strong> 대규모 시대극 촬영 세트장 및 청와대 실물 모형 체험관",
            "<strong>황매산 군립공원:</strong> 봄의 선홍빛 철쭉 군락과 가을의 은빛 억새 물결이 장관인 등산로"
        ],
        foods: [
            "<strong>추천 먹거리:</strong> 깊고 깔끔한 합천 황토한우 구이, 산사 주변 고소한 산채비빔밥 정식",
            "<strong>추천 기념품:</strong> 밤껍질로 가루를 내어 빚은 쫀득한 합천 율피떡, 황매산 둥굴레 차"
        ],
        link: "https://korean.visitkorea.or.kr"
    },
    geochang: {
        title: "경남 거창군 반값여행",
        badge: "경남권",
        period: "2026년 상반기 진행 중 (예산 소진 시 조기 마감)",
        method: "모바일 거창사랑상품권 (지출 50% 환급, 최대 10만/팀20만)",
        attractions: [
            "<strong>거창 Y자형 출렁다리:</strong> 우두산 절벽을 세 방향으로 이은 국내 유일 독특한 산악 다리",
            "<strong>수승대:</strong> 명승 거북바위와 울창한 숲, 계곡물이 흐르는 자연 휴양림 골짜기",
            "<strong>거창창포원:</strong> 대규모 친환경 생태 창포 정원으로 사계절 꽃놀이가 가능한 수변공원"
        ],
        foods: [
            "<strong>추천 먹거리:</strong> 지리산 인근 민물고기로 얼큰하게 끓인 어탕국수, 청정 거창 한우 애우",
            "<strong>추천 기념품:</strong> 당도 높은 거창 아삭 사과, 거창 특산 벌꿀로 빚은 사과꿀빵"
        ],
        link: "https://korean.visitkorea.or.kr"
    },
    namhae: {
        title: "경남 남해군 반값여행",
        badge: "남해안",
        period: "2026년 상반기 진행 중 (예산 소진 시 조기 마감)",
        method: "모바일 남해화폐 '화전' (지출 50% 환급, 최대 10만/팀20만)",
        attractions: [
            "<strong>독일마을:</strong> 붉은 지붕 and 이국적인 독일 양식 주택들이 모여 펼쳐진 이색 관광 마을",
            "<strong>다랭이마을:</strong> 남해 바다 절벽가에 계단식으로 일군 논들이 어우러진 평화로운 어촌",
            "<strong>금산 보리암:</strong> 깎아지른 절벽에 기대어 탁 트인 남해 바다 일출을 조망하는 절"
        ],
        foods: [
            "<strong>추천 먹거리:</strong> 멸치를 매콤하게 졸여 쌈밥으로 즐기는 멸치쌈밥 정식, 신선한 남해 물회",
            "<strong>추천 기념품:</strong> 달콤하고 쫀득한 남해 유자카스텔라, 구운 남해 흑마늘 빵"
        ],
        link: "https://korean.visitkorea.or.kr"
    }
};

function initExplorer() {
    const explorerSelect = document.getElementById('explorer-region-select');
    const explorerChipsContainer = document.getElementById('explorer-chips-container');
    const explorerChips = explorerChipsContainer.querySelectorAll('.chip');
    
    const expDetailsBox = document.getElementById('explorer-details-box');
    const expTitle = document.getElementById('exp-title');
    const expBadge = document.getElementById('exp-badge');
    const expPeriod = document.getElementById('exp-period');
    const expMethod = document.getElementById('exp-method');
    const expAttractions = document.getElementById('exp-attractions');
    const expFoods = document.getElementById('exp-foods');
    const expLink = document.getElementById('exp-link');

    // Function to render details
    function renderRegionDetails(regionKey) {
        const data = regionsData[regionKey];
        if (!data) return;

        // Apply fade class for smooth transition animation
        expDetailsBox.classList.remove('fade-active');
        void expDetailsBox.offsetWidth; // Trigger reflow to restart animation
        expDetailsBox.classList.add('fade-active');

        // Update elements
        expTitle.textContent = data.title;
        expBadge.textContent = data.badge;
        expPeriod.textContent = data.period;
        expMethod.textContent = data.method;

        // Update attractions list
        let attractionsHtml = '';
        data.attractions.forEach(attr => {
            // Replace markdown bold ** to <strong> tags in runtime safely
            const htmlText = attr.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            attractionsHtml += `<li>${htmlText}</li>`;
        });
        expAttractions.innerHTML = attractionsHtml;

        // Update foods list
        let foodsHtml = '';
        data.foods.forEach(food => {
            const htmlText = food.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            foodsHtml += `<li>${htmlText}</li>`;
        });
        expFoods.innerHTML = foodsHtml;

        // Update link
        expLink.href = data.link;
        const regionCleanName = data.title.replace(' 반값여행', '');
        expLink.innerHTML = `<i class="fa-solid fa-external-link"></i> ${regionCleanName} 신청 사이트 바로가기`;
    }

    // Dropdown change listener
    explorerSelect.addEventListener('change', (e) => {
        const selectedValue = e.target.value;
        renderRegionDetails(selectedValue);
        
        // Sync active chip
        explorerChips.forEach(chip => {
            if (chip.getAttribute('data-region') === selectedValue) {
                chip.classList.add('active');
            } else {
                chip.classList.remove('active');
            }
        });
    });

    // Chip click listeners
    explorerChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const regionKey = chip.getAttribute('data-region');
            
            // Sync dropdown
            explorerSelect.value = regionKey;
            
            // Render
            renderRegionDetails(regionKey);

            // Set active class
            explorerChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
        });
    });

    // Initial load default Pyeongchang
    renderRegionDetails('pyeongchang');
}
