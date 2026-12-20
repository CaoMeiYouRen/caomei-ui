import type { CaomeiLocaleMessages } from './types'

const thTH: CaomeiLocaleMessages = {
    qrcode: {
        label: 'คิวอาร์โค้ด',
        loading: 'กำลังสร้างคิวอาร์โค้ด…',
        loadFailed: 'ไม่สามารถสร้างคิวอาร์โค้ดได้ ตรวจสอบว่าติดตั้ง qrcode แล้วและเนื้อหาสามารถเข้ารหัสได้',
    },
    rating: {
        label: 'การให้คะแนน',
        readonlyLabel: 'การให้คะแนนแบบอ่านอย่างเดียว',
        valueLabel: '{value}',
    },
    anchor: {
        label: 'การนำทางตามจุดเชื่อมโยง',
    },
    autoComplete: {
        empty: 'ไม่มีคำแนะนำที่ตรงกัน',
        open: 'แสดงคำแนะนำ',
    },
    calendar: {
        prev: 'เดือนก่อนหน้า',
        next: 'เดือนถัดไป',
        label: 'ปฏิทิน',
    },
    chart: {
        loading: 'กำลังโหลดแผนภูมิ…',
        loadFailed: 'ไม่สามารถโหลดแผนภูมิได้ ตรวจสอบว่าติดตั้ง vue-echarts แล้ว',
    },
    cascader: {
        empty: 'ไม่มีข้อมูล',
        clear: 'ล้าง',
    },
    checkbox: {
        selectAll: 'เลือกทั้งหมด',
    },
    colorPicker: {
        label: 'สี',
        hex: 'สีแบบ hex',
        hue: 'เฉดสี',
        area: 'ความอิ่มตัวและความสว่าง',
        swatches: 'สีที่ตั้งไว้ล่วงหน้า',
        saturation: 'ความอิ่มตัว',
        brightness: 'ความสว่าง',
        areaRole: 'พื้นที่เลือกสี',
        thumbRole: 'ตัวเลื่อนสี',
    },
    confirm: {
        confirm: 'ยืนยัน',
        cancel: 'ยกเลิก',
    },
    dataView: {
        empty: 'ไม่มีข้อมูล',
    },
    datePicker: {
        label: 'วันที่',
        range: 'ช่วงวันที่',
        rangeStart: 'เริ่มต้น',
        rangeEnd: 'สิ้นสุด',
        time: 'เวลา',
        hour: 'ชั่วโมง',
        minute: 'นาที',
        second: 'วินาที',
        prevYear: 'ปีก่อนหน้า',
        nextYear: 'ปีถัดไป',
    },
    navBar: {
        label: 'แถบนำทาง',
        back: 'กลับ',
    },
    dialog: {
        label: 'กล่องโต้ตอบ',
        close: 'ปิด',
        maximize: 'ขยายเต็มจอ',
        restore: 'คืนค่าขนาด',
    },
    drawer: {
        label: 'แผงด้านข้าง',
        close: 'ปิด',
    },
    fileUpload: {
        choose: 'เลือกไฟล์',
        prompt: 'คลิกเพื่อเลือกไฟล์หรือลากมาวางที่นี่',
        noFileChosen: 'ยังไม่ได้เลือกไฟล์',
        fileChosen: 'เลือกแล้ว {count} ไฟล์',
        sizeExceeded: '{name} มีขนาดเกินขีดจำกัด {max}',
        remove: 'ลบ {name}',
    },
    image: {
        label: 'ตัวอย่างรูปภาพ',
        preview: 'ดูตัวอย่างรูปภาพ',
        close: 'ปิด',
        zoomIn: 'ขยาย',
        zoomOut: 'ย่อ',
        resetZoom: 'รีเซ็ตมุมมอง',
        zoomToolbar: 'แถบเครื่องมือซูม',
        rotateLeft: 'หมุนซ้าย',
        rotateRight: 'หมุนขวา',
    },
    input: {
        clear: 'ล้าง',
    },
    inputNumber: {
        increase: 'เพิ่ม',
        decrease: 'ลด',
    },
    inputOtp: {
        cellLabel: 'หลักที่ {index} จาก {total} ของรหัสยืนยัน',
    },
    message: {
        close: 'ปิด',
    },
    multiSelect: {
        open: 'แสดงตัวเลือก',
        remove: 'ลบ',
        empty: 'ไม่มีตัวเลือกที่ตรงกัน',
        clear: 'ล้าง',
    },
    pagination: {
        label: 'การแบ่งหน้า',
        first: 'หน้าแรก',
        previous: 'หน้าก่อนหน้า',
        next: 'หน้าถัดไป',
        last: 'หน้าสุดท้าย',
        page: 'หน้า {page}',
        rowsPerPage: 'แถวต่อหน้า',
        range: '{start}–{end} จาก {total}',
    },
    password: {
        show: 'แสดงรหัสผ่าน',
        hide: 'ซ่อนรหัสผ่าน',
        prompt: 'กรอกรหัสผ่าน',
        weak: 'ความแข็งแรง: อ่อน',
        medium: 'ความแข็งแรง: ปานกลาง',
        strong: 'ความแข็งแรง: แข็ง',
    },
    progress: {
        loading: 'กำลังโหลด',
        bar: 'ความคืบหน้า',
    },
    infiniteScroll: {
        loading: 'กำลังโหลด…',
        finished: 'ไม่มีรายการเพิ่มเติม',
        error: 'โหลดไม่สำเร็จ',
        retry: 'แตะเพื่อลองใหม่',
    },
    pullRefresh: {
        pulling: 'ดึงเพื่อรีเฟรช',
        release: 'ปล่อยเพื่อรีเฟรช',
        refreshing: 'กำลังรีเฟรช…',
    },
    pinchZoom: {
        label: 'การซูมรูปภาพ',
        zoomIn: 'ซูมเข้า',
        zoomOut: 'ซูมออก',
        reset: 'รีเซ็ต',
    },
    dragSort: {
        moveUp: 'ย้ายขึ้น',
        moveDown: 'ย้ายลง',
        moved: 'ย้ายไปยังตำแหน่ง {position}',
    },
    swipeAction: {
        startLabel: 'การกระทำด้านเริ่ม',
        endLabel: 'การกระทำด้านท้าย',
    },
    richTextEditor: {
        loading: 'กำลังโหลดตัวแก้ไข…',
        loadFailed: 'ไม่สามารถโหลดตัวแก้ไขได้ ตรวจสอบว่าติดตั้ง md-editor-v3 แล้ว',
    },
    select: {
        clear: 'ล้าง',
    },
    slider: {
        thumb: 'แถบเลื่อน',
        minimum: 'ต่ำสุด',
        maximum: 'สูงสุด',
    },
    splitButton: {
        menu: 'การกระทำเพิ่มเติม',
    },
    splitter: {
        resize: 'ปรับขนาดแผง',
    },
    stepper: {
        label: 'ขั้นตอน',
    },
    tag: {
        close: 'ลบ',
    },
    table: {
        empty: 'ไม่มีข้อมูล',
        selectAll: 'เลือกหน้าปัจจุบัน',
        selectRow: 'เลือกแถว',
        expandRowGroup: 'ขยายกลุ่มแถว',
        collapseRowGroup: 'ยุบกลุ่มแถว',
        expandRow: 'ขยายแถว',
        collapseRow: 'ยุบแถว',
        columnResize: 'ปรับความกว้างของ "{column}"',
    },
    tagsInput: {
        clear: 'ล้าง',
    },
    transfer: {
        source: 'ต้นทาง',
        target: 'ปลายทาง',
        search: 'ค้นหา',
        empty: 'ไม่มีข้อมูล',
        moveToTarget: 'ย้ายไปทางขวา',
        moveToSource: 'ย้ายไปทางซ้าย',
    },
    toast: {
        label: 'การแจ้งเตือน',
        viewport: 'การแจ้งเตือน ({hotkey})',
        close: 'ปิด',
    },
    backTop: {
        label: 'กลับขึ้นด้านบน',
    },
    timePicker: {
        hour: 'ชั่วโมง',
        minute: 'นาที',
        second: 'วินาที',
        am: 'AM',
        pm: 'PM',
    },
    actionSheet: {
        label: 'แผงการกระทำ',
        cancel: 'ยกเลิก',
    },
    tabbar: {
        label: 'การนำทางหลัก',
    },
    tour: {
        label: 'ทัวร์ผลิตภัณฑ์',
        next: 'ถัดไป',
        prev: 'ย้อนกลับ',
        skip: 'ข้าม',
        finish: 'เสร็จสิ้น',
    },
    carousel: {
        prev: 'สไลด์ก่อนหน้า',
        next: 'สไลด์ถัดไป',
        slide: 'สไลด์ {index} จาก {total}',
    },
}

export default thTH
