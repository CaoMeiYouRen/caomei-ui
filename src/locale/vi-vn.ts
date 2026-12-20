import type { CaomeiLocaleMessages } from './types'

const viVN: CaomeiLocaleMessages = {
    qrcode: {
        label: 'Mã QR',
        loading: 'Đang tạo mã QR…',
        loadFailed: 'Không thể tạo mã QR. Hãy đảm bảo qrcode đã được cài đặt và nội dung có thể mã hóa.',
    },
    rating: {
        label: 'Đánh giá',
        readonlyLabel: 'Đánh giá chỉ đọc',
        valueLabel: '{value}',
    },
    anchor: {
        label: 'Điều hướng theo mục',
    },
    autoComplete: {
        empty: 'Không có gợi ý phù hợp',
        open: 'Hiện gợi ý',
    },
    calendar: {
        prev: 'Tháng trước',
        next: 'Tháng sau',
        label: 'Lịch',
    },
    chart: {
        loading: 'Đang tải biểu đồ…',
        loadFailed: 'Không thể tải biểu đồ. Hãy đảm bảo vue-echarts đã được cài đặt.',
    },
    cascader: {
        empty: 'Không có dữ liệu',
        clear: 'Xóa',
    },
    checkbox: {
        selectAll: 'Chọn tất cả',
    },
    colorPicker: {
        label: 'Màu',
        hex: 'Màu hex',
        hue: 'Tông màu',
        area: 'Độ bão hòa và độ sáng',
        swatches: 'Màu có sẵn',
        saturation: 'Độ bão hòa',
        brightness: 'Độ sáng',
        areaRole: 'Vùng chọn màu',
        thumbRole: 'Núm chọn màu',
    },
    confirm: {
        confirm: 'Xác nhận',
        cancel: 'Hủy',
    },
    dataView: {
        empty: 'Không có dữ liệu',
    },
    datePicker: {
        label: 'Ngày',
        range: 'Khoảng ngày',
        rangeStart: 'Bắt đầu',
        rangeEnd: 'Kết thúc',
        time: 'Thời gian',
        hour: 'Giờ',
        minute: 'Phút',
        second: 'Giây',
        prevYear: 'Năm trước',
        nextYear: 'Năm sau',
    },
    navBar: {
        label: 'Thanh điều hướng',
        back: 'Quay lại',
    },
    dialog: {
        label: 'Hộp thoại',
        close: 'Đóng',
        maximize: 'Phóng to',
        restore: 'Khôi phục',
    },
    drawer: {
        label: 'Ngăn kéo',
        close: 'Đóng',
    },
    fileUpload: {
        choose: 'Chọn tệp',
        prompt: 'Nhấp để chọn tệp hoặc kéo thả vào đây',
        noFileChosen: 'Chưa chọn tệp',
        fileChosen: 'Đã chọn {count} tệp',
        sizeExceeded: '{name} vượt quá kích thước tối đa {max}',
        remove: 'Xóa {name}',
    },
    image: {
        label: 'Xem trước ảnh',
        preview: 'Xem trước ảnh',
        close: 'Đóng',
        zoomIn: 'Phóng to',
        zoomOut: 'Thu nhỏ',
        resetZoom: 'Đặt lại chế độ xem',
        zoomToolbar: 'Thanh công cụ thu phóng',
        rotateLeft: 'Xoay sang trái',
        rotateRight: 'Xoay sang phải',
    },
    input: {
        clear: 'Xóa',
    },
    inputNumber: {
        increase: 'Tăng',
        decrease: 'Giảm',
    },
    inputOtp: {
        cellLabel: 'Chữ số {index} trên {total} của mã xác minh',
    },
    message: {
        close: 'Đóng',
    },
    multiSelect: {
        open: 'Hiện tùy chọn',
        remove: 'Xóa',
        empty: 'Không có tùy chọn phù hợp',
        clear: 'Xóa',
    },
    pagination: {
        label: 'Phân trang',
        first: 'Trang đầu',
        previous: 'Trang trước',
        next: 'Trang sau',
        last: 'Trang cuối',
        page: 'Trang {page}',
        rowsPerPage: 'Số hàng mỗi trang',
        range: '{start}–{end} trên {total}',
    },
    password: {
        show: 'Hiện mật khẩu',
        hide: 'Ẩn mật khẩu',
        prompt: 'Nhập mật khẩu',
        weak: 'Độ mạnh: yếu',
        medium: 'Độ mạnh: trung bình',
        strong: 'Độ mạnh: mạnh',
    },
    progress: {
        loading: 'Đang tải',
        bar: 'Tiến độ',
    },
    infiniteScroll: {
        loading: 'Đang tải…',
        finished: 'Không còn mục nào',
        error: 'Tải thất bại',
        retry: 'Chạm để thử lại',
    },
    pullRefresh: {
        pulling: 'Kéo để làm mới',
        release: 'Thả để làm mới',
        refreshing: 'Đang làm mới…',
    },
    pinchZoom: {
        label: 'Thu phóng ảnh',
        zoomIn: 'Phóng to',
        zoomOut: 'Thu nhỏ',
        reset: 'Đặt lại',
    },
    dragSort: {
        moveUp: 'Di chuyển lên',
        moveDown: 'Di chuyển xuống',
        moved: 'Đã chuyển đến vị trí {position}',
    },
    swipeAction: {
        startLabel: 'Thao tác đầu',
        endLabel: 'Thao tác cuối',
    },
    richTextEditor: {
        loading: 'Đang tải trình soạn thảo…',
        loadFailed: 'Không thể tải trình soạn thảo. Hãy đảm bảo md-editor-v3 đã được cài đặt.',
    },
    select: {
        clear: 'Xóa',
    },
    slider: {
        thumb: 'Thanh trượt',
        minimum: 'Tối thiểu',
        maximum: 'Tối đa',
    },
    splitButton: {
        menu: 'Thao tác khác',
    },
    splitter: {
        resize: 'Đổi kích thước bảng',
    },
    stepper: {
        label: 'Các bước',
    },
    tag: {
        close: 'Xóa',
    },
    table: {
        empty: 'Không có dữ liệu',
        selectAll: 'Chọn trang hiện tại',
        selectRow: 'Chọn hàng',
        expandRowGroup: 'Mở rộng nhóm hàng',
        collapseRowGroup: 'Thu gọn nhóm hàng',
        expandRow: 'Mở rộng hàng',
        collapseRow: 'Thu gọn hàng',
        columnResize: 'Điều chỉnh độ rộng của "{column}"',
    },
    tagsInput: {
        clear: 'Xóa',
    },
    transfer: {
        source: 'Nguồn',
        target: 'Đích',
        search: 'Tìm kiếm',
        empty: 'Không có dữ liệu',
        moveToTarget: 'Chuyển sang phải',
        moveToSource: 'Chuyển sang trái',
    },
    toast: {
        label: 'Thông báo',
        viewport: 'Thông báo ({hotkey})',
        close: 'Đóng',
    },
    backTop: {
        label: 'Về đầu trang',
    },
    timePicker: {
        hour: 'Giờ',
        minute: 'Phút',
        second: 'Giây',
        am: 'SA',
        pm: 'CH',
    },
    actionSheet: {
        label: 'Bảng thao tác',
        cancel: 'Hủy',
    },
    tabbar: {
        label: 'Điều hướng chính',
    },
    tour: {
        label: 'Hướng dẫn sản phẩm',
        next: 'Tiếp',
        prev: 'Quay lại',
        skip: 'Bỏ qua',
        finish: 'Hoàn tất',
    },
    carousel: {
        prev: 'Trang trước',
        next: 'Trang sau',
        slide: 'Trang {index} trên {total}',
    },
}

export default viVN
