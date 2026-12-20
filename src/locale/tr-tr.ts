import type { CaomeiLocaleMessages } from './types'

const trTR: CaomeiLocaleMessages = {
    qrcode: {
        label: 'QR kodu',
        loading: 'QR kodu oluşturuluyor…',
        loadFailed: 'QR kodu oluşturulamadı. qrcode paketinin kurulu ve içeriğin kodlanabilir olduğundan emin olun.',
    },
    rating: {
        label: 'Değerlendirme',
        readonlyLabel: 'Salt okunur değerlendirme',
        valueLabel: '{value}',
    },
    anchor: {
        label: 'Bağlantı gezintisi',
    },
    autoComplete: {
        empty: 'Eşleşen öneri yok',
        open: 'Önerileri göster',
    },
    calendar: {
        prev: 'Önceki ay',
        next: 'Sonraki ay',
        label: 'Takvim',
    },
    chart: {
        loading: 'Grafik yükleniyor…',
        loadFailed: 'Grafik yüklenemedi. vue-echarts paketinin kurulu olduğundan emin olun.',
    },
    cascader: {
        empty: 'Veri yok',
        clear: 'Temizle',
    },
    checkbox: {
        selectAll: 'Tümünü seç',
    },
    colorPicker: {
        label: 'Renk',
        hex: 'Onaltılık renk',
        hue: 'Ton',
        area: 'Doygunluk ve parlaklık',
        swatches: 'Hazır renkler',
        saturation: 'Doygunluk',
        brightness: 'Parlaklık',
        areaRole: 'Renk seçim alanı',
        thumbRole: 'Renk tutamacı',
    },
    confirm: {
        confirm: 'Onayla',
        cancel: 'İptal',
    },
    dataView: {
        empty: 'Veri yok',
    },
    datePicker: {
        label: 'Tarih',
        range: 'Tarih aralığı',
        rangeStart: 'Başlangıç',
        rangeEnd: 'Bitiş',
        time: 'Saat',
        hour: 'Saat',
        minute: 'Dakika',
        second: 'Saniye',
        prevYear: 'Önceki yıl',
        nextYear: 'Sonraki yıl',
    },
    navBar: {
        label: 'Gezinme çubuğu',
        back: 'Geri',
    },
    dialog: {
        label: 'İletişim kutusu',
        close: 'Kapat',
        maximize: 'Büyüt',
        restore: 'Geri yükle',
    },
    drawer: {
        label: 'Yan panel',
        close: 'Kapat',
    },
    fileUpload: {
        choose: 'Dosya seç',
        prompt: 'Dosya seçmek için tıklayın veya buraya sürükleyin',
        noFileChosen: 'Dosya seçilmedi',
        fileChosen: '{count} dosya seçildi',
        sizeExceeded: '{name} en fazla {max} boyutunu aşıyor',
        remove: '{name} dosyasını kaldır',
    },
    image: {
        label: 'Görsel önizleme',
        preview: 'Görseli önizle',
        close: 'Kapat',
        zoomIn: 'Yakınlaştır',
        zoomOut: 'Uzaklaştır',
        resetZoom: 'Görünümü sıfırla',
        zoomToolbar: 'Yakınlaştırma araçları',
        rotateLeft: 'Sola döndür',
        rotateRight: 'Sağa döndür',
    },
    input: {
        clear: 'Temizle',
    },
    inputNumber: {
        increase: 'Artır',
        decrease: 'Azalt',
    },
    inputOtp: {
        cellLabel: 'Doğrulama kodu hanesi {index} / {total}',
    },
    message: {
        close: 'Kapat',
    },
    multiSelect: {
        open: 'Seçenekleri göster',
        remove: 'Kaldır',
        empty: 'Eşleşen seçenek yok',
        clear: 'Temizle',
    },
    pagination: {
        label: 'Sayfalama',
        first: 'İlk sayfa',
        previous: 'Önceki sayfa',
        next: 'Sonraki sayfa',
        last: 'Son sayfa',
        page: 'Sayfa {page}',
        rowsPerPage: 'Sayfa başına satır',
        range: '{start}–{end} / toplam {total}',
    },
    password: {
        show: 'Parolayı göster',
        hide: 'Parolayı gizle',
        prompt: 'Bir parola girin',
        weak: 'Güç: zayıf',
        medium: 'Güç: orta',
        strong: 'Güç: güçlü',
    },
    progress: {
        loading: 'Yükleniyor',
        bar: 'İlerleme',
    },
    infiniteScroll: {
        loading: 'Yükleniyor…',
        finished: 'Başka öğe yok',
        error: 'Yüklenemedi',
        retry: 'Yeniden denemek için dokunun',
    },
    pullRefresh: {
        pulling: 'Yenilemek için çekin',
        release: 'Yenilemek için bırakın',
        refreshing: 'Yenileniyor…',
    },
    pinchZoom: {
        label: 'Görsel yakınlaştırma',
        zoomIn: 'Yakınlaştır',
        zoomOut: 'Uzaklaştır',
        reset: 'Sıfırla',
    },
    dragSort: {
        moveUp: 'Yukarı taşı',
        moveDown: 'Aşağı taşı',
        moved: '{position}. konuma taşındı',
    },
    swipeAction: {
        startLabel: 'Başlangıç eylemleri',
        endLabel: 'Bitiş eylemleri',
    },
    richTextEditor: {
        loading: 'Düzenleyici yükleniyor…',
        loadFailed: 'Düzenleyici yüklenemedi. md-editor-v3 paketinin kurulu olduğundan emin olun.',
    },
    select: {
        clear: 'Temizle',
    },
    slider: {
        thumb: 'Kaydırıcı',
        minimum: 'Minimum',
        maximum: 'Maksimum',
    },
    splitButton: {
        menu: 'Diğer eylemler',
    },
    splitter: {
        resize: 'Panelleri yeniden boyutlandır',
    },
    stepper: {
        label: 'Adımlar',
    },
    tag: {
        close: 'Kaldır',
    },
    table: {
        empty: 'Veri yok',
        selectAll: 'Geçerli sayfayı seç',
        selectRow: 'Satırı seç',
        expandRowGroup: 'Satır grubunu genişlet',
        collapseRowGroup: 'Satır grubunu daralt',
        expandRow: 'Satırı genişlet',
        collapseRow: 'Satırı daralt',
        columnResize: '"{column}" sütununun genişliğini ayarla',
    },
    tagsInput: {
        clear: 'Temizle',
    },
    transfer: {
        source: 'Kaynak',
        target: 'Hedef',
        search: 'Ara',
        empty: 'Veri yok',
        moveToTarget: 'Sağa taşı',
        moveToSource: 'Sola taşı',
    },
    toast: {
        label: 'Bildirim',
        viewport: 'Bildirimler ({hotkey})',
        close: 'Kapat',
    },
    backTop: {
        label: 'Başa dön',
    },
    timePicker: {
        hour: 'Saat',
        minute: 'Dakika',
        second: 'Saniye',
        am: 'ÖÖ',
        pm: 'ÖS',
    },
    actionSheet: {
        label: 'Eylem paneli',
        cancel: 'İptal',
    },
    tabbar: {
        label: 'Ana gezinme',
    },
    tour: {
        label: 'Ürün turu',
        next: 'İleri',
        prev: 'Geri',
        skip: 'Atla',
        finish: 'Bitir',
    },
    carousel: {
        prev: 'Önceki slayt',
        next: 'Sonraki slayt',
        slide: 'Slayt {index} / {total}',
    },
}

export default trTR
