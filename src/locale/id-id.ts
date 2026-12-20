import type { CaomeiLocaleMessages } from './types'

const idID: CaomeiLocaleMessages = {
    qrcode: {
        label: 'Kode QR',
        loading: 'Membuat kode QR…',
        loadFailed: 'Gagal membuat kode QR. Pastikan qrcode telah terpasang dan konten dapat dikodekan.',
    },
    rating: {
        label: 'Penilaian',
        readonlyLabel: 'Penilaian hanya baca',
        valueLabel: '{value}',
    },
    anchor: {
        label: 'Navigasi anchor',
    },
    autoComplete: {
        empty: 'Tidak ada saran yang cocok',
        open: 'Tampilkan saran',
    },
    calendar: {
        prev: 'Bulan sebelumnya',
        next: 'Bulan berikutnya',
        label: 'Kalender',
    },
    chart: {
        loading: 'Memuat grafik…',
        loadFailed: 'Gagal memuat grafik. Pastikan vue-echarts telah terpasang.',
    },
    cascader: {
        empty: 'Tidak ada data',
        clear: 'Bersihkan',
    },
    checkbox: {
        selectAll: 'Pilih semua',
    },
    colorPicker: {
        label: 'Warna',
        hex: 'Warna hex',
        hue: 'Rona',
        area: 'Saturasi dan kecerahan',
        swatches: 'Warna prasetel',
        saturation: 'Saturasi',
        brightness: 'Kecerahan',
        areaRole: 'Area pemilih warna',
        thumbRole: 'Pegangan warna',
    },
    confirm: {
        confirm: 'Konfirmasi',
        cancel: 'Batal',
    },
    dataView: {
        empty: 'Tidak ada data',
    },
    datePicker: {
        label: 'Tanggal',
        range: 'Rentang tanggal',
        rangeStart: 'Mulai',
        rangeEnd: 'Selesai',
        time: 'Waktu',
        hour: 'Jam',
        minute: 'Menit',
        second: 'Detik',
        prevYear: 'Tahun sebelumnya',
        nextYear: 'Tahun berikutnya',
    },
    navBar: {
        label: 'Bilah navigasi',
        back: 'Kembali',
    },
    dialog: {
        label: 'Dialog',
        close: 'Tutup',
        maximize: 'Perbesar',
        restore: 'Pulihkan',
    },
    drawer: {
        label: 'Laci',
        close: 'Tutup',
    },
    fileUpload: {
        choose: 'Pilih file',
        prompt: 'Klik untuk memilih file atau seret ke sini',
        noFileChosen: 'Tidak ada file dipilih',
        fileChosen: '{count} file dipilih',
        sizeExceeded: '{name} melebihi ukuran maksimum {max}',
        remove: 'Hapus {name}',
    },
    image: {
        label: 'Pratinjau gambar',
        preview: 'Pratinjau gambar',
        close: 'Tutup',
        zoomIn: 'Perbesar',
        zoomOut: 'Perkecil',
        resetZoom: 'Atur ulang tampilan',
        zoomToolbar: 'Kontrol zoom',
        rotateLeft: 'Putar ke kiri',
        rotateRight: 'Putar ke kanan',
    },
    input: {
        clear: 'Bersihkan',
    },
    inputNumber: {
        increase: 'Tambah',
        decrease: 'Kurangi',
    },
    inputOtp: {
        cellLabel: 'Digit {index} dari {total} kode verifikasi',
    },
    message: {
        close: 'Tutup',
    },
    multiSelect: {
        open: 'Tampilkan opsi',
        remove: 'Hapus',
        empty: 'Tidak ada opsi yang cocok',
        clear: 'Bersihkan',
    },
    pagination: {
        label: 'Paginasi',
        first: 'Halaman pertama',
        previous: 'Halaman sebelumnya',
        next: 'Halaman berikutnya',
        last: 'Halaman terakhir',
        page: 'Halaman {page}',
        rowsPerPage: 'Baris per halaman',
        range: '{start}–{end} dari {total}',
    },
    password: {
        show: 'Tampilkan kata sandi',
        hide: 'Sembunyikan kata sandi',
        prompt: 'Masukkan kata sandi',
        weak: 'Kekuatan: lemah',
        medium: 'Kekuatan: sedang',
        strong: 'Kekuatan: kuat',
    },
    progress: {
        loading: 'Memuat',
        bar: 'Kemajuan',
    },
    infiniteScroll: {
        loading: 'Memuat…',
        finished: 'Tidak ada item lagi',
        error: 'Gagal memuat',
        retry: 'Ketuk untuk mencoba lagi',
    },
    pullRefresh: {
        pulling: 'Tarik untuk menyegarkan',
        release: 'Lepaskan untuk menyegarkan',
        refreshing: 'Menyegarkan…',
    },
    pinchZoom: {
        label: 'Perbesar gambar',
        zoomIn: 'Perbesar',
        zoomOut: 'Perkecil',
        reset: 'Atur ulang',
    },
    dragSort: {
        moveUp: 'Pindahkan ke atas',
        moveDown: 'Pindahkan ke bawah',
        moved: 'Dipindahkan ke posisi {position}',
    },
    swipeAction: {
        startLabel: 'Aksi awal',
        endLabel: 'Aksi akhir',
    },
    richTextEditor: {
        loading: 'Memuat editor…',
        loadFailed: 'Gagal memuat editor. Pastikan md-editor-v3 telah terpasang.',
    },
    select: {
        clear: 'Bersihkan',
    },
    slider: {
        thumb: 'Penggeser',
        minimum: 'Minimum',
        maximum: 'Maksimum',
    },
    splitButton: {
        menu: 'Aksi lainnya',
    },
    splitter: {
        resize: 'Ubah ukuran panel',
    },
    stepper: {
        label: 'Langkah',
    },
    tag: {
        close: 'Hapus',
    },
    table: {
        empty: 'Tidak ada data',
        selectAll: 'Pilih halaman saat ini',
        selectRow: 'Pilih baris',
        expandRowGroup: 'Perluas grup baris',
        collapseRowGroup: 'Ciutkan grup baris',
        expandRow: 'Perluas baris',
        collapseRow: 'Ciutkan baris',
        columnResize: 'Sesuaikan lebar "{column}"',
    },
    tagsInput: {
        clear: 'Bersihkan',
    },
    transfer: {
        source: 'Sumber',
        target: 'Tujuan',
        search: 'Cari',
        empty: 'Tidak ada data',
        moveToTarget: 'Pindahkan ke kanan',
        moveToSource: 'Pindahkan ke kiri',
    },
    toast: {
        label: 'Notifikasi',
        viewport: 'Notifikasi ({hotkey})',
        close: 'Tutup',
    },
    backTop: {
        label: 'Kembali ke atas',
    },
    timePicker: {
        hour: 'Jam',
        minute: 'Menit',
        second: 'Detik',
        am: 'AM',
        pm: 'PM',
    },
    actionSheet: {
        label: 'Panel aksi',
        cancel: 'Batal',
    },
    tabbar: {
        label: 'Navigasi utama',
    },
    tour: {
        label: 'Tur produk',
        next: 'Berikutnya',
        prev: 'Kembali',
        skip: 'Lewati',
        finish: 'Selesai',
    },
    carousel: {
        prev: 'Slide sebelumnya',
        next: 'Slide berikutnya',
        slide: 'Slide {index} dari {total}',
    },
}

export default idID
