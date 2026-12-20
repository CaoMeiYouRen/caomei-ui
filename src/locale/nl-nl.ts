import type { CaomeiLocaleMessages } from './types'

const nlNL: CaomeiLocaleMessages = {
    qrcode: {
        label: 'QR-code',
        loading: 'QR-code genereren…',
        loadFailed: 'Kan de QR-code niet genereren. Controleer of qrcode is geïnstalleerd en of de inhoud codeerbaar is.',
    },
    rating: {
        label: 'Beoordeling',
        readonlyLabel: 'Alleen-lezen beoordeling',
        valueLabel: '{value}',
    },
    anchor: {
        label: 'Ankernavigatie',
    },
    autoComplete: {
        empty: 'Geen overeenkomende suggesties',
        open: 'Suggesties tonen',
    },
    calendar: {
        prev: 'Vorige maand',
        next: 'Volgende maand',
        label: 'Kalender',
    },
    chart: {
        loading: 'Grafiek laden…',
        loadFailed: 'Kan de grafiek niet laden. Controleer of vue-echarts is geïnstalleerd.',
    },
    cascader: {
        empty: 'Geen gegevens',
        clear: 'Wissen',
    },
    checkbox: {
        selectAll: 'Alles selecteren',
    },
    colorPicker: {
        label: 'Kleur',
        hex: 'Hexkleur',
        hue: 'Tint',
        area: 'Verzadiging en helderheid',
        swatches: 'Vooraf ingestelde kleuren',
        saturation: 'Verzadiging',
        brightness: 'Helderheid',
        areaRole: 'Kleurkeuzegebied',
        thumbRole: 'Kleurkiezer',
    },
    confirm: {
        confirm: 'Bevestigen',
        cancel: 'Annuleren',
    },
    dataView: {
        empty: 'Geen gegevens',
    },
    datePicker: {
        label: 'Datum',
        range: 'Datumbereik',
        rangeStart: 'Begin',
        rangeEnd: 'Einde',
        time: 'Tijd',
        hour: 'Uur',
        minute: 'Minuut',
        second: 'Seconde',
        prevYear: 'Vorig jaar',
        nextYear: 'Volgend jaar',
    },
    navBar: {
        label: 'Navigatiebalk',
        back: 'Terug',
    },
    dialog: {
        label: 'Dialoogvenster',
        close: 'Sluiten',
        maximize: 'Maximaliseren',
        restore: 'Herstellen',
    },
    drawer: {
        label: 'Zijpaneel',
        close: 'Sluiten',
    },
    fileUpload: {
        choose: 'Bestand kiezen',
        prompt: 'Klik om bestanden te kiezen of sleep ze hierheen',
        noFileChosen: 'Geen bestand gekozen',
        fileChosen: '{count} bestanden gekozen',
        sizeExceeded: '{name} overschrijdt de maximale grootte van {max}',
        remove: '{name} verwijderen',
    },
    image: {
        label: 'Afbeeldingsvoorbeeld',
        preview: 'Afbeelding bekijken',
        close: 'Sluiten',
        zoomIn: 'Inzoomen',
        zoomOut: 'Uitzoomen',
        resetZoom: 'Weergave herstellen',
        zoomToolbar: 'Zoombediening',
        rotateLeft: 'Linksom draaien',
        rotateRight: 'Rechtsom draaien',
    },
    input: {
        clear: 'Wissen',
    },
    inputNumber: {
        increase: 'Verhogen',
        decrease: 'Verlagen',
    },
    inputOtp: {
        cellLabel: 'Cijfer {index} van {total} van de verificatiecode',
    },
    message: {
        close: 'Sluiten',
    },
    multiSelect: {
        open: 'Opties tonen',
        remove: 'Verwijderen',
        empty: 'Geen overeenkomende opties',
        clear: 'Wissen',
    },
    pagination: {
        label: 'Paginering',
        first: 'Eerste pagina',
        previous: 'Vorige pagina',
        next: 'Volgende pagina',
        last: 'Laatste pagina',
        page: 'Pagina {page}',
        rowsPerPage: 'Rijen per pagina',
        range: '{start}–{end} van {total}',
    },
    password: {
        show: 'Wachtwoord tonen',
        hide: 'Wachtwoord verbergen',
        prompt: 'Voer een wachtwoord in',
        weak: 'Sterkte: zwak',
        medium: 'Sterkte: gemiddeld',
        strong: 'Sterkte: sterk',
    },
    progress: {
        loading: 'Laden',
        bar: 'Voortgang',
    },
    infiniteScroll: {
        loading: 'Laden…',
        finished: 'Geen items meer',
        error: 'Laden mislukt',
        retry: 'Tik om opnieuw te proberen',
    },
    pullRefresh: {
        pulling: 'Trek om te vernieuwen',
        release: 'Laat los om te vernieuwen',
        refreshing: 'Vernieuwen…',
    },
    pinchZoom: {
        label: 'Afbeelding zoomen',
        zoomIn: 'Inzoomen',
        zoomOut: 'Uitzoomen',
        reset: 'Herstellen',
    },
    dragSort: {
        moveUp: 'Omhoog verplaatsen',
        moveDown: 'Omlaag verplaatsen',
        moved: 'Verplaatst naar positie {position}',
    },
    swipeAction: {
        startLabel: 'Acties aan begin',
        endLabel: 'Acties aan einde',
    },
    richTextEditor: {
        loading: 'Editor laden…',
        loadFailed: 'Kan de editor niet laden. Controleer of md-editor-v3 is geïnstalleerd.',
    },
    select: {
        clear: 'Wissen',
    },
    slider: {
        thumb: 'Schuifregelaar',
        minimum: 'Minimum',
        maximum: 'Maximum',
    },
    splitButton: {
        menu: 'Meer acties',
    },
    splitter: {
        resize: 'Panelen aanpassen',
    },
    stepper: {
        label: 'Stappen',
    },
    tag: {
        close: 'Verwijderen',
    },
    table: {
        empty: 'Geen gegevens',
        selectAll: 'Huidige pagina selecteren',
        selectRow: 'Rij selecteren',
        expandRowGroup: 'Rijgroep uitvouwen',
        collapseRowGroup: 'Rijgroep invouwen',
        expandRow: 'Rij uitvouwen',
        collapseRow: 'Rij invouwen',
        columnResize: 'Pas de breedte van "{column}" aan',
    },
    tagsInput: {
        clear: 'Wissen',
    },
    transfer: {
        source: 'Bron',
        target: 'Doel',
        search: 'Zoeken',
        empty: 'Geen gegevens',
        moveToTarget: 'Naar rechts verplaatsen',
        moveToSource: 'Naar links verplaatsen',
    },
    toast: {
        label: 'Melding',
        viewport: 'Meldingen ({hotkey})',
        close: 'Sluiten',
    },
    backTop: {
        label: 'Terug naar boven',
    },
    timePicker: {
        hour: 'Uur',
        minute: 'Minuut',
        second: 'Seconde',
        am: 'AM',
        pm: 'PM',
    },
    actionSheet: {
        label: 'Actiepaneel',
        cancel: 'Annuleren',
    },
    tabbar: {
        label: 'Hoofdnavigatie',
    },
    tour: {
        label: 'Productrondleiding',
        next: 'Volgende',
        prev: 'Terug',
        skip: 'Overslaan',
        finish: 'Voltooien',
    },
    carousel: {
        prev: 'Vorige dia',
        next: 'Volgende dia',
        slide: 'Dia {index} van {total}',
    },
}

export default nlNL
