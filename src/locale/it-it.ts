import type { CaomeiLocaleMessages } from './types'

const itIT: CaomeiLocaleMessages = {
    qrcode: {
        label: 'Codice QR',
        loading: 'Generazione del codice QR…',
        loadFailed: 'Impossibile generare il codice QR. Verifica che qrcode sia installato e che il contenuto sia codificabile.',
    },
    rating: {
        label: 'Valutazione',
        readonlyLabel: 'Valutazione in sola lettura',
        valueLabel: '{value}',
    },
    anchor: {
        label: 'Navigazione a ancore',
    },
    autoComplete: {
        empty: 'Nessun suggerimento corrispondente',
        open: 'Mostra suggerimenti',
    },
    calendar: {
        prev: 'Mese precedente',
        next: 'Mese successivo',
        label: 'Calendario',
    },
    chart: {
        loading: 'Caricamento del grafico…',
        loadFailed: 'Impossibile caricare il grafico. Verifica che vue-echarts sia installato.',
    },
    cascader: {
        empty: 'Nessun dato',
        clear: 'Cancella',
    },
    checkbox: {
        selectAll: 'Seleziona tutto',
    },
    colorPicker: {
        label: 'Colore',
        hex: 'Colore esadecimale',
        hue: 'Tonalità',
        area: 'Saturazione e luminosità',
        swatches: 'Colori predefiniti',
        saturation: 'Saturazione',
        brightness: 'Luminosità',
        areaRole: 'Area di selezione del colore',
        thumbRole: 'Cursore del colore',
    },
    confirm: {
        confirm: 'Conferma',
        cancel: 'Annulla',
    },
    dataView: {
        empty: 'Nessun dato',
    },
    datePicker: {
        label: 'Data',
        range: 'Intervallo di date',
        rangeStart: 'Inizio',
        rangeEnd: 'Fine',
        time: 'Ora',
        hour: 'Ora',
        minute: 'Minuto',
        second: 'Secondo',
        prevYear: 'Anno precedente',
        nextYear: 'Anno successivo',
    },
    navBar: {
        label: 'Barra di navigazione',
        back: 'Indietro',
    },
    dialog: {
        label: 'Finestra di dialogo',
        close: 'Chiudi',
        maximize: 'Ingrandisci',
        restore: 'Ripristina',
    },
    drawer: {
        label: 'Pannello laterale',
        close: 'Chiudi',
    },
    fileUpload: {
        choose: 'Scegli file',
        prompt: 'Fai clic per scegliere i file o trascinali qui',
        noFileChosen: 'Nessun file selezionato',
        fileChosen: '{count} file selezionati',
        sizeExceeded: '{name} supera la dimensione massima di {max}',
        remove: 'Rimuovi {name}',
    },
    image: {
        label: 'Anteprima immagine',
        preview: 'Anteprima immagine',
        close: 'Chiudi',
        zoomIn: 'Ingrandisci',
        zoomOut: 'Riduci',
        resetZoom: 'Reimposta vista',
        zoomToolbar: 'Controlli zoom',
        rotateLeft: 'Ruota a sinistra',
        rotateRight: 'Ruota a destra',
    },
    input: {
        clear: 'Cancella',
    },
    inputNumber: {
        increase: 'Aumenta',
        decrease: 'Diminuisci',
    },
    inputOtp: {
        cellLabel: 'Cifra {index} di {total} del codice di verifica',
    },
    message: {
        close: 'Chiudi',
    },
    multiSelect: {
        open: 'Mostra opzioni',
        remove: 'Rimuovi',
        empty: 'Nessuna opzione corrispondente',
        clear: 'Cancella',
    },
    pagination: {
        label: 'Paginazione',
        first: 'Prima pagina',
        previous: 'Pagina precedente',
        next: 'Pagina successiva',
        last: 'Ultima pagina',
        page: 'Pagina {page}',
        rowsPerPage: 'Righe per pagina',
        range: '{start}–{end} di {total}',
    },
    password: {
        show: 'Mostra password',
        hide: 'Nascondi password',
        prompt: 'Inserisci una password',
        weak: 'Robustezza: debole',
        medium: 'Robustezza: media',
        strong: 'Robustezza: forte',
    },
    progress: {
        loading: 'Caricamento',
        bar: 'Avanzamento',
    },
    infiniteScroll: {
        loading: 'Caricamento…',
        finished: 'Nessun altro elemento',
        error: 'Caricamento non riuscito',
        retry: 'Tocca per riprovare',
    },
    pullRefresh: {
        pulling: 'Trascina per aggiornare',
        release: 'Rilascia per aggiornare',
        refreshing: 'Aggiornamento…',
    },
    pinchZoom: {
        label: 'Zoom immagine',
        zoomIn: 'Ingrandisci',
        zoomOut: 'Riduci',
        reset: 'Reimposta',
    },
    dragSort: {
        moveUp: 'Sposta su',
        moveDown: 'Sposta giù',
        moved: 'Spostato nella posizione {position}',
    },
    swipeAction: {
        startLabel: 'Azioni iniziali',
        endLabel: 'Azioni finali',
    },
    richTextEditor: {
        loading: 'Caricamento editor…',
        loadFailed: 'Impossibile caricare l’editor. Verifica che md-editor-v3 sia installato.',
    },
    select: {
        clear: 'Cancella',
    },
    slider: {
        thumb: 'Cursore',
        minimum: 'Minimo',
        maximum: 'Massimo',
    },
    splitButton: {
        menu: 'Altre azioni',
    },
    splitter: {
        resize: 'Ridimensiona pannelli',
    },
    stepper: {
        label: 'Passaggi',
    },
    tag: {
        close: 'Rimuovi',
    },
    table: {
        empty: 'Nessun dato',
        selectAll: 'Seleziona pagina corrente',
        selectRow: 'Seleziona riga',
        expandRowGroup: 'Espandi gruppo di righe',
        collapseRowGroup: 'Comprimi gruppo di righe',
        expandRow: 'Espandi riga',
        collapseRow: 'Comprimi riga',
        columnResize: 'Regola la larghezza di "{column}"',
    },
    tagsInput: {
        clear: 'Cancella',
    },
    transfer: {
        source: 'Origine',
        target: 'Destinazione',
        search: 'Cerca',
        empty: 'Nessun dato',
        moveToTarget: 'Sposta a destra',
        moveToSource: 'Sposta a sinistra',
    },
    toast: {
        label: 'Notifica',
        viewport: 'Notifiche ({hotkey})',
        close: 'Chiudi',
    },
    backTop: {
        label: 'Torna su',
    },
    timePicker: {
        hour: 'Ora',
        minute: 'Minuto',
        second: 'Secondo',
        am: 'AM',
        pm: 'PM',
    },
    actionSheet: {
        label: 'Pannello azioni',
        cancel: 'Annulla',
    },
    tabbar: {
        label: 'Navigazione principale',
    },
    tour: {
        label: 'Tour del prodotto',
        next: 'Avanti',
        prev: 'Indietro',
        skip: 'Salta',
        finish: 'Fine',
    },
    carousel: {
        prev: 'Diapositiva precedente',
        next: 'Diapositiva successiva',
        slide: 'Diapositiva {index} di {total}',
    },
}

export default itIT
