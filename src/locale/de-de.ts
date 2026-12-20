import type { CaomeiLocaleMessages } from './types'

const deDE: CaomeiLocaleMessages = {
    qrcode: {
        label: 'QR-Code',
        loading: 'QR-Code wird erstellt…',
        loadFailed: 'Der QR-Code konnte nicht erstellt werden. Stelle sicher, dass qrcode installiert ist und der Inhalt kodierbar ist.',
    },
    rating: {
        label: 'Bewertung',
        readonlyLabel: 'Bewertung (schreibgeschützt)',
        valueLabel: '{value}',
    },
    anchor: {
        label: 'Ankernavigation',
    },
    autoComplete: {
        empty: 'Keine passenden Vorschläge',
        open: 'Vorschläge anzeigen',
    },
    calendar: {
        prev: 'Vorheriger Monat',
        next: 'Nächster Monat',
        label: 'Kalender',
    },
    chart: {
        loading: 'Diagramm wird geladen…',
        loadFailed: 'Diagramm konnte nicht geladen werden. Stelle sicher, dass vue-echarts installiert ist.',
    },
    cascader: {
        empty: 'Keine Daten',
        clear: 'Leeren',
    },
    checkbox: {
        selectAll: 'Alle auswählen',
    },
    colorPicker: {
        label: 'Farbe',
        hex: 'Hex-Farbe',
        hue: 'Farbton',
        area: 'Sättigung und Helligkeit',
        swatches: 'Voreingestellte Farben',
        saturation: 'Sättigung',
        brightness: 'Helligkeit',
        areaRole: 'Farbauswahlbereich',
        thumbRole: 'Farbschieberegler',
    },
    confirm: {
        confirm: 'Bestätigen',
        cancel: 'Abbrechen',
    },
    dataView: {
        empty: 'Keine Daten',
    },
    datePicker: {
        label: 'Datum',
        range: 'Datumsbereich',
        rangeStart: 'Start',
        rangeEnd: 'Ende',
        time: 'Zeit',
        hour: 'Stunde',
        minute: 'Minute',
        second: 'Sekunde',
        prevYear: 'Vorheriges Jahr',
        nextYear: 'Nächstes Jahr',
    },
    navBar: {
        label: 'Navigationsleiste',
        back: 'Zurück',
    },
    dialog: {
        label: 'Dialog',
        close: 'Schließen',
        maximize: 'Maximieren',
        restore: 'Wiederherstellen',
    },
    drawer: {
        label: 'Seitenleiste',
        close: 'Schließen',
    },
    fileUpload: {
        choose: 'Datei auswählen',
        prompt: 'Klicke, um Dateien auszuwählen, oder ziehe sie hierher',
        noFileChosen: 'Keine Datei ausgewählt',
        fileChosen: '{count} Dateien ausgewählt',
        sizeExceeded: '{name} überschreitet die maximale Größe von {max}',
        remove: '{name} entfernen',
    },
    image: {
        label: 'Bildvorschau',
        preview: 'Bildvorschau',
        close: 'Schließen',
        zoomIn: 'Vergrößern',
        zoomOut: 'Verkleinern',
        resetZoom: 'Ansicht zurücksetzen',
        zoomToolbar: 'Zoom-Steuerung',
        rotateLeft: 'Nach links drehen',
        rotateRight: 'Nach rechts drehen',
    },
    input: {
        clear: 'Löschen',
    },
    inputNumber: {
        increase: 'Erhöhen',
        decrease: 'Verringern',
    },
    inputOtp: {
        cellLabel: 'Bestätigungscode, Ziffer {index} von {total}',
    },
    message: {
        close: 'Schließen',
    },
    multiSelect: {
        open: 'Optionen anzeigen',
        remove: 'Entfernen',
        empty: 'Keine passenden Optionen',
        clear: 'Löschen',
    },
    pagination: {
        label: 'Seitennavigation',
        first: 'Erste Seite',
        previous: 'Vorherige Seite',
        next: 'Nächste Seite',
        last: 'Letzte Seite',
        page: 'Seite {page}',
        rowsPerPage: 'Zeilen pro Seite',
        range: '{start}–{end} von {total}',
    },
    password: {
        show: 'Passwort anzeigen',
        hide: 'Passwort verbergen',
        prompt: 'Passwort eingeben',
        weak: 'Stärke: schwach',
        medium: 'Stärke: mittel',
        strong: 'Stärke: stark',
    },
    progress: {
        loading: 'Wird geladen',
        bar: 'Fortschritt',
    },
    infiniteScroll: {
        loading: 'Wird geladen…',
        finished: 'Keine weiteren Einträge',
        error: 'Laden fehlgeschlagen',
        retry: 'Zum Wiederholen tippen',
    },
    pullRefresh: {
        pulling: 'Zum Aktualisieren ziehen',
        release: 'Zum Aktualisieren loslassen',
        refreshing: 'Aktualisieren…',
    },
    pinchZoom: {
        label: 'Bildzoom',
        zoomIn: 'Vergrößern',
        zoomOut: 'Verkleinern',
        reset: 'Zurücksetzen',
    },
    dragSort: {
        moveUp: 'Nach oben',
        moveDown: 'Nach unten',
        moved: 'An Position {position} verschoben',
    },
    swipeAction: {
        startLabel: 'Aktionen am Anfang',
        endLabel: 'Aktionen am Ende',
    },
    richTextEditor: {
        loading: 'Editor wird geladen…',
        loadFailed: 'Editor konnte nicht geladen werden. Stelle sicher, dass md-editor-v3 installiert ist.',
    },
    select: {
        clear: 'Löschen',
    },
    slider: {
        thumb: 'Schieberegler',
        minimum: 'Minimum',
        maximum: 'Maximum',
    },
    splitButton: {
        menu: 'Weitere Aktionen',
    },
    splitter: {
        resize: 'Panelgröße ändern',
    },
    stepper: {
        label: 'Schritte',
    },
    tag: {
        close: 'Entfernen',
    },
    table: {
        empty: 'Keine Daten',
        selectAll: 'Aktuelle Seite auswählen',
        selectRow: 'Zeile auswählen',
        expandRowGroup: 'Zeilengruppe erweitern',
        collapseRowGroup: 'Zeilengruppe einklappen',
        expandRow: 'Zeile erweitern',
        collapseRow: 'Zeile einklappen',
        columnResize: 'Breite von „{column}“ anpassen',
    },
    tagsInput: {
        clear: 'Löschen',
    },
    transfer: {
        source: 'Quelle',
        target: 'Ziel',
        search: 'Suchen',
        empty: 'Keine Daten',
        moveToTarget: 'Nach rechts verschieben',
        moveToSource: 'Nach links verschieben',
    },
    toast: {
        label: 'Benachrichtigung',
        viewport: 'Benachrichtigungen ({hotkey})',
        close: 'Schließen',
    },
    backTop: {
        label: 'Nach oben',
    },
    timePicker: {
        hour: 'Stunde',
        minute: 'Minute',
        second: 'Sekunde',
        am: 'AM',
        pm: 'PM',
    },
    actionSheet: {
        label: 'Aktionspanel',
        cancel: 'Abbrechen',
    },
    tabbar: {
        label: 'Hauptnavigation',
    },
    tour: {
        label: 'Produkttour',
        next: 'Weiter',
        prev: 'Zurück',
        skip: 'Überspringen',
        finish: 'Fertig',
    },
    carousel: {
        prev: 'Vorherige Folie',
        next: 'Nächste Folie',
        slide: 'Folie {index} von {total}',
    },
}

export default deDE
