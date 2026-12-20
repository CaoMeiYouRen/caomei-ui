import type { CaomeiLocaleMessages } from './types'

const koKR: CaomeiLocaleMessages = {
    qrcode: {
        label: 'QR 코드',
        loading: 'QR 코드를 생성하는 중…',
        loadFailed: 'QR 코드 생성에 실패했습니다. qrcode가 설치되어 있고 내용을 인코딩할 수 있는지 확인하세요.',
    },
    rating: {
        label: '평점',
        readonlyLabel: '읽기 전용 평점',
        valueLabel: '{value}',
    },
    anchor: {
        label: '앵커 탐색',
    },
    autoComplete: {
        empty: '일치하는 제안이 없습니다',
        open: '제안 표시',
    },
    calendar: {
        prev: '이전 달',
        next: '다음 달',
        label: '달력',
    },
    chart: {
        loading: '차트를 불러오는 중…',
        loadFailed: '차트를 불러오지 못했습니다. vue-echarts 설치를 확인하세요',
    },
    cascader: {
        empty: '데이터 없음',
        clear: '지우기',
    },
    checkbox: {
        selectAll: '전체 선택',
    },
    colorPicker: {
        label: '색상',
        hex: '16진수 색상',
        hue: '색조',
        area: '채도와 밝기',
        swatches: '프리셋 색상',
        saturation: '채도',
        brightness: '밝기',
        areaRole: '색상 선택 영역',
        thumbRole: '색상 슬라이더',
    },
    confirm: {
        confirm: '확인',
        cancel: '취소',
    },
    dataView: {
        empty: '데이터 없음',
    },
    datePicker: {
        label: '날짜',
        range: '날짜 범위',
        rangeStart: '시작',
        rangeEnd: '종료',
        time: '시간',
        hour: '시',
        minute: '분',
        second: '초',
        prevYear: '이전 해',
        nextYear: '다음 해',
    },
    navBar: {
        label: '내비게이션 바',
        back: '뒤로',
    },
    dialog: {
        label: '대화 상자',
        close: '닫기',
        maximize: '최대화',
        restore: '원래 크기로',
    },
    drawer: {
        label: '드로어',
        close: '닫기',
    },
    fileUpload: {
        choose: '파일 선택',
        prompt: '클릭하여 파일을 선택하거나 여기로 끌어다 놓으세요',
        noFileChosen: '선택된 파일 없음',
        fileChosen: '{count}개 파일 선택됨',
        sizeExceeded: '{name}이(가) 최대 크기 {max}를 초과합니다',
        remove: '{name} 삭제',
    },
    image: {
        label: '이미지 미리보기',
        preview: '이미지 미리보기',
        close: '닫기',
        zoomIn: '확대',
        zoomOut: '축소',
        resetZoom: '보기 초기화',
        zoomToolbar: '확대/축소 도구 모음',
        rotateLeft: '왼쪽으로 회전',
        rotateRight: '오른쪽으로 회전',
    },
    input: {
        clear: '지우기',
    },
    inputNumber: {
        increase: '증가',
        decrease: '감소',
    },
    inputOtp: {
        cellLabel: '인증 코드 {total}자리 중 {index}번째',
    },
    message: {
        close: '닫기',
    },
    multiSelect: {
        open: '옵션 표시',
        remove: '제거',
        empty: '일치하는 옵션이 없습니다',
        clear: '지우기',
    },
    pagination: {
        label: '페이지네이션',
        first: '첫 페이지',
        previous: '이전 페이지',
        next: '다음 페이지',
        last: '마지막 페이지',
        page: '{page} 페이지',
        rowsPerPage: '페이지당 항목 수',
        range: '{start}–{end} / 총 {total}개',
    },
    password: {
        show: '비밀번호 표시',
        hide: '비밀번호 숨기기',
        prompt: '비밀번호를 입력하세요',
        weak: '강도: 약함',
        medium: '강도: 보통',
        strong: '강도: 강함',
    },
    progress: {
        loading: '로딩 중',
        bar: '진행률',
    },
    infiniteScroll: {
        loading: '불러오는 중',
        finished: '더 이상 없습니다',
        error: '불러오기 실패',
        retry: '탭하여 다시 시도',
    },
    pullRefresh: {
        pulling: '당겨서 새로고침',
        release: '놓아서 새로고침',
        refreshing: '새로고침 중…',
    },
    pinchZoom: {
        label: '이미지 확대/축소',
        zoomIn: '확대',
        zoomOut: '축소',
        reset: '초기화',
    },
    dragSort: {
        moveUp: '위로 이동',
        moveDown: '아래로 이동',
        moved: '{position}번째로 이동했습니다',
    },
    swipeAction: {
        startLabel: '행 시작 작업',
        endLabel: '행 끝 작업',
    },
    richTextEditor: {
        loading: '에디터 불러오는 중…',
        loadFailed: '에디터를 불러오지 못했습니다. md-editor-v3 설치 여부를 확인하세요.',
    },
    select: {
        clear: '지우기',
    },
    slider: {
        thumb: '슬라이더',
        minimum: '최솟값',
        maximum: '최댓값',
    },
    splitButton: {
        menu: '추가 작업',
    },
    splitter: {
        resize: '패널 크기 조정',
    },
    stepper: {
        label: '단계',
    },
    tag: {
        close: '삭제',
    },
    table: {
        empty: '데이터 없음',
        selectAll: '현재 페이지 전체 선택',
        selectRow: '행 선택',
        expandRowGroup: '그룹 펼치기',
        collapseRowGroup: '그룹 접기',
        expandRow: '행 펼치기',
        collapseRow: '행 접기',
        columnResize: '"{column}" 열 너비 조정',
    },
    tagsInput: {
        clear: '지우기',
    },
    transfer: {
        source: '원본',
        target: '대상',
        search: '검색',
        empty: '데이터 없음',
        moveToTarget: '오른쪽으로 이동',
        moveToSource: '왼쪽으로 이동',
    },
    toast: {
        label: '알림',
        viewport: '알림 ({hotkey})',
        close: '닫기',
    },
    backTop: {
        label: '맨 위로',
    },
    timePicker: {
        hour: '시',
        minute: '분',
        second: '초',
        am: '오전',
        pm: '오후',
    },
    actionSheet: {
        label: '작업 패널',
        cancel: '취소',
    },
    tabbar: {
        label: '주요 탐색',
    },
    tour: {
        label: '둘러보기',
        next: '다음',
        prev: '이전',
        skip: '건너뛰기',
        finish: '완료',
    },
    carousel: {
        prev: '이전 슬라이드',
        next: '다음 슬라이드',
        slide: '전체 {total}장 중 {index}장',
    },
}

export default koKR
