import type { CaomeiLocaleMessages } from './types'

const esES: CaomeiLocaleMessages = {
    qrcode: {
        label: 'Código QR',
        loading: 'Generando código QR…',
        loadFailed: 'No se pudo generar el código QR. Asegúrate de que qrcode esté instalado y el contenido sea codificable.',
    },
    rating: {
        label: 'Valoración',
        readonlyLabel: 'Valoración de solo lectura',
        valueLabel: '{value}',
    },
    anchor: {
        label: 'Navegación por anclas',
    },
    autoComplete: {
        empty: 'No hay sugerencias coincidentes',
        open: 'Mostrar sugerencias',
    },
    calendar: {
        prev: 'Mes anterior',
        next: 'Mes siguiente',
        label: 'Calendario',
    },
    chart: {
        loading: 'Cargando gráfico…',
        loadFailed: 'No se pudo cargar el gráfico. Asegúrate de que vue-echarts esté instalado.',
    },
    cascader: {
        empty: 'Sin datos',
        clear: 'Limpiar',
    },
    checkbox: {
        selectAll: 'Seleccionar todo',
    },
    colorPicker: {
        label: 'Color',
        hex: 'Color hexadecimal',
        hue: 'Matiz',
        area: 'Saturación y brillo',
        swatches: 'Colores predefinidos',
        saturation: 'Saturación',
        brightness: 'Brillo',
        areaRole: 'Área del selector de color',
        thumbRole: 'Control de color',
    },
    confirm: {
        confirm: 'Confirmar',
        cancel: 'Cancelar',
    },
    dataView: {
        empty: 'No hay datos',
    },
    datePicker: {
        label: 'Fecha',
        range: 'Rango de fechas',
        rangeStart: 'Inicio',
        rangeEnd: 'Fin',
        time: 'Hora',
        hour: 'Hora',
        minute: 'Minuto',
        second: 'Segundo',
        prevYear: 'Año anterior',
        nextYear: 'Año siguiente',
    },
    navBar: {
        label: 'Barra de navegación',
        back: 'Atrás',
    },
    dialog: {
        label: 'Diálogo',
        close: 'Cerrar',
        maximize: 'Maximizar',
        restore: 'Restaurar',
    },
    drawer: {
        label: 'Panel lateral',
        close: 'Cerrar',
    },
    fileUpload: {
        choose: 'Elegir archivo',
        prompt: 'Haz clic para elegir archivos o arrástralos aquí',
        noFileChosen: 'Ningún archivo seleccionado',
        fileChosen: '{count} archivos seleccionados',
        sizeExceeded: '{name} supera el tamaño máximo de {max}',
        remove: 'Quitar {name}',
    },
    image: {
        label: 'Vista previa de la imagen',
        preview: 'Previsualizar imagen',
        close: 'Cerrar',
        zoomIn: 'Ampliar',
        zoomOut: 'Reducir',
        resetZoom: 'Restablecer vista',
        zoomToolbar: 'Controles de zoom',
        rotateLeft: 'Girar a la izquierda',
        rotateRight: 'Girar a la derecha',
    },
    input: {
        clear: 'Borrar',
    },
    inputNumber: {
        increase: 'Aumentar',
        decrease: 'Disminuir',
    },
    inputOtp: {
        cellLabel: 'Dígito {index} de {total} del código de verificación',
    },
    message: {
        close: 'Cerrar',
    },
    multiSelect: {
        open: 'Mostrar opciones',
        remove: 'Quitar',
        empty: 'No hay opciones coincidentes',
        clear: 'Borrar',
    },
    pagination: {
        label: 'Paginación',
        first: 'Primera página',
        previous: 'Página anterior',
        next: 'Página siguiente',
        last: 'Última página',
        page: 'Página {page}',
        rowsPerPage: 'Filas por página',
        range: '{start}–{end} de {total}',
    },
    password: {
        show: 'Mostrar contraseña',
        hide: 'Ocultar contraseña',
        prompt: 'Introduce una contraseña',
        weak: 'Fuerza: baja',
        medium: 'Fuerza: media',
        strong: 'Fuerza: alta',
    },
    progress: {
        loading: 'Cargando',
        bar: 'Progreso',
    },
    infiniteScroll: {
        loading: 'Cargando…',
        finished: 'No hay más elementos',
        error: 'Error al cargar',
        retry: 'Toca para reintentar',
    },
    pullRefresh: {
        pulling: 'Desliza para actualizar',
        release: 'Suelta para actualizar',
        refreshing: 'Actualizando…',
    },
    pinchZoom: {
        label: 'Zoom de imagen',
        zoomIn: 'Acercar',
        zoomOut: 'Alejar',
        reset: 'Restablecer',
    },
    dragSort: {
        moveUp: 'Subir',
        moveDown: 'Bajar',
        moved: 'Movido a la posición {position}',
    },
    swipeAction: {
        startLabel: 'Acciones iniciales',
        endLabel: 'Acciones finales',
    },
    richTextEditor: {
        loading: 'Cargando editor…',
        loadFailed: 'No se pudo cargar el editor. Asegúrate de que md-editor-v3 esté instalado.',
    },
    select: {
        clear: 'Borrar',
    },
    slider: {
        thumb: 'Control deslizante',
        minimum: 'Mínimo',
        maximum: 'Máximo',
    },
    splitButton: {
        menu: 'Más acciones',
    },
    splitter: {
        resize: 'Cambiar el tamaño de los paneles',
    },
    stepper: {
        label: 'Pasos',
    },
    tag: {
        close: 'Quitar',
    },
    table: {
        empty: 'No hay datos',
        selectAll: 'Seleccionar página actual',
        selectRow: 'Seleccionar fila',
        expandRowGroup: 'Expandir grupo de filas',
        collapseRowGroup: 'Contraer grupo de filas',
        expandRow: 'Expandir fila',
        collapseRow: 'Contraer fila',
        columnResize: 'Ajustar el ancho de «{column}»',
    },
    tagsInput: {
        clear: 'Borrar',
    },
    transfer: {
        source: 'Origen',
        target: 'Destino',
        search: 'Buscar',
        empty: 'Sin datos',
        moveToTarget: 'Mover a la derecha',
        moveToSource: 'Mover a la izquierda',
    },
    toast: {
        label: 'Notificación',
        viewport: 'Notificaciones ({hotkey})',
        close: 'Cerrar',
    },
    backTop: {
        label: 'Volver arriba',
    },
    timePicker: {
        hour: 'Hora',
        minute: 'Minuto',
        second: 'Segundo',
        am: 'a. m.',
        pm: 'p. m.',
    },
    actionSheet: {
        label: 'Panel de acciones',
        cancel: 'Cancelar',
    },
    tabbar: {
        label: 'Navegación principal',
    },
    tour: {
        label: 'Guía del producto',
        next: 'Siguiente',
        prev: 'Anterior',
        skip: 'Omitir',
        finish: 'Finalizar',
    },
    carousel: {
        prev: 'Diapositiva anterior',
        next: 'Diapositiva siguiente',
        slide: 'Diapositiva {index} de {total}',
    },
}

export default esES
