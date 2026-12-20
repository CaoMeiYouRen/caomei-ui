import type { CaomeiLocaleMessages } from './types'

const plPL: CaomeiLocaleMessages = {
    qrcode: {
        label: 'Kod QR',
        loading: 'Generowanie kodu QR…',
        loadFailed: 'Nie udało się wygenerować kodu QR. Upewnij się, że qrcode jest zainstalowany, a treść można zakodować.',
    },
    rating: {
        label: 'Ocena',
        readonlyLabel: 'Ocena tylko do odczytu',
        valueLabel: '{value}',
    },
    anchor: {
        label: 'Nawigacja po kotwicach',
    },
    autoComplete: {
        empty: 'Brak pasujących sugestii',
        open: 'Pokaż sugestie',
    },
    calendar: {
        prev: 'Poprzedni miesiąc',
        next: 'Następny miesiąc',
        label: 'Kalendarz',
    },
    chart: {
        loading: 'Ładowanie wykresu…',
        loadFailed: 'Nie udało się załadować wykresu. Upewnij się, że vue-echarts jest zainstalowany.',
    },
    cascader: {
        empty: 'Brak danych',
        clear: 'Wyczyść',
    },
    checkbox: {
        selectAll: 'Zaznacz wszystko',
    },
    colorPicker: {
        label: 'Kolor',
        hex: 'Kolor szesnastkowy',
        hue: 'Odcień',
        area: 'Nasycenie i jasność',
        swatches: 'Kolory predefiniowane',
        saturation: 'Nasycenie',
        brightness: 'Jasność',
        areaRole: 'Obszar wyboru koloru',
        thumbRole: 'Suwak koloru',
    },
    confirm: {
        confirm: 'Potwierdź',
        cancel: 'Anuluj',
    },
    dataView: {
        empty: 'Brak danych',
    },
    datePicker: {
        label: 'Data',
        range: 'Zakres dat',
        rangeStart: 'Początek',
        rangeEnd: 'Koniec',
        time: 'Godzina',
        hour: 'Godzina',
        minute: 'Minuta',
        second: 'Sekunda',
        prevYear: 'Poprzedni rok',
        nextYear: 'Następny rok',
    },
    navBar: {
        label: 'Pasek nawigacji',
        back: 'Wstecz',
    },
    dialog: {
        label: 'Okno dialogowe',
        close: 'Zamknij',
        maximize: 'Maksymalizuj',
        restore: 'Przywróć',
    },
    drawer: {
        label: 'Panel boczny',
        close: 'Zamknij',
    },
    fileUpload: {
        choose: 'Wybierz plik',
        prompt: 'Kliknij, aby wybrać pliki, lub przeciągnij je tutaj',
        noFileChosen: 'Nie wybrano pliku',
        fileChosen: 'Wybrano pliki: {count}',
        sizeExceeded: '{name} przekracza maksymalny rozmiar {max}',
        remove: 'Usuń {name}',
    },
    image: {
        label: 'Podgląd obrazu',
        preview: 'Podgląd obrazu',
        close: 'Zamknij',
        zoomIn: 'Powiększ',
        zoomOut: 'Pomniejsz',
        resetZoom: 'Resetuj widok',
        zoomToolbar: 'Elementy sterujące powiększeniem',
        rotateLeft: 'Obróć w lewo',
        rotateRight: 'Obróć w prawo',
    },
    input: {
        clear: 'Wyczyść',
    },
    inputNumber: {
        increase: 'Zwiększ',
        decrease: 'Zmniejsz',
    },
    inputOtp: {
        cellLabel: 'Cyfra {index} z {total} kodu weryfikacyjnego',
    },
    message: {
        close: 'Zamknij',
    },
    multiSelect: {
        open: 'Pokaż opcje',
        remove: 'Usuń',
        empty: 'Brak pasujących opcji',
        clear: 'Wyczyść',
    },
    pagination: {
        label: 'Paginacja',
        first: 'Pierwsza strona',
        previous: 'Poprzednia strona',
        next: 'Następna strona',
        last: 'Ostatnia strona',
        page: 'Strona {page}',
        rowsPerPage: 'Wierszy na stronę',
        range: '{start}–{end} z {total}',
    },
    password: {
        show: 'Pokaż hasło',
        hide: 'Ukryj hasło',
        prompt: 'Wprowadź hasło',
        weak: 'Siła: słaba',
        medium: 'Siła: średnia',
        strong: 'Siła: silna',
    },
    progress: {
        loading: 'Ładowanie',
        bar: 'Postęp',
    },
    infiniteScroll: {
        loading: 'Ładowanie…',
        finished: 'Brak kolejnych elementów',
        error: 'Nie udało się załadować',
        retry: 'Dotknij, aby ponowić',
    },
    pullRefresh: {
        pulling: 'Przeciągnij, aby odświeżyć',
        release: 'Puść, aby odświeżyć',
        refreshing: 'Odświeżanie…',
    },
    pinchZoom: {
        label: 'Powiększanie obrazu',
        zoomIn: 'Powiększ',
        zoomOut: 'Pomniejsz',
        reset: 'Resetuj',
    },
    dragSort: {
        moveUp: 'Przenieś w górę',
        moveDown: 'Przenieś w dół',
        moved: 'Przeniesiono na pozycję {position}',
    },
    swipeAction: {
        startLabel: 'Akcje początkowe',
        endLabel: 'Akcje końcowe',
    },
    richTextEditor: {
        loading: 'Ładowanie edytora…',
        loadFailed: 'Nie udało się załadować edytora. Upewnij się, że md-editor-v3 jest zainstalowany.',
    },
    select: {
        clear: 'Wyczyść',
    },
    slider: {
        thumb: 'Suwak',
        minimum: 'Minimum',
        maximum: 'Maksimum',
    },
    splitButton: {
        menu: 'Więcej akcji',
    },
    splitter: {
        resize: 'Zmień rozmiar paneli',
    },
    stepper: {
        label: 'Kroki',
    },
    tag: {
        close: 'Usuń',
    },
    table: {
        empty: 'Brak danych',
        selectAll: 'Zaznacz bieżącą stronę',
        selectRow: 'Zaznacz wiersz',
        expandRowGroup: 'Rozwiń grupę wierszy',
        collapseRowGroup: 'Zwiń grupę wierszy',
        expandRow: 'Rozwiń wiersz',
        collapseRow: 'Zwiń wiersz',
        columnResize: 'Dostosuj szerokość "{column}"',
    },
    tagsInput: {
        clear: 'Wyczyść',
    },
    transfer: {
        source: 'Źródło',
        target: 'Cel',
        search: 'Szukaj',
        empty: 'Brak danych',
        moveToTarget: 'Przenieś w prawo',
        moveToSource: 'Przenieś w lewo',
    },
    toast: {
        label: 'Powiadomienie',
        viewport: 'Powiadomienia ({hotkey})',
        close: 'Zamknij',
    },
    backTop: {
        label: 'Powrót na górę',
    },
    timePicker: {
        hour: 'Godzina',
        minute: 'Minuta',
        second: 'Sekunda',
        am: 'AM',
        pm: 'PM',
    },
    actionSheet: {
        label: 'Panel akcji',
        cancel: 'Anuluj',
    },
    tabbar: {
        label: 'Nawigacja główna',
    },
    tour: {
        label: 'Przewodnik po produkcie',
        next: 'Dalej',
        prev: 'Wstecz',
        skip: 'Pomiń',
        finish: 'Zakończ',
    },
    carousel: {
        prev: 'Poprzedni slajd',
        next: 'Następny slajd',
        slide: 'Slajd {index} z {total}',
    },
}

export default plPL
