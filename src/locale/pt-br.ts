import type { CaomeiLocaleMessages } from './types'

const ptBR: CaomeiLocaleMessages = {
    qrcode: {
        label: 'Código QR',
        loading: 'Gerando código QR…',
        loadFailed: 'Não foi possível gerar o código QR. Verifique se o qrcode está instalado e o conteúdo é codificável.',
    },
    rating: {
        label: 'Avaliação',
        readonlyLabel: 'Avaliação somente leitura',
        valueLabel: '{value}',
    },
    anchor: {
        label: 'Navegação por âncoras',
    },
    autoComplete: {
        empty: 'Nenhuma sugestão correspondente',
        open: 'Mostrar sugestões',
    },
    calendar: {
        prev: 'Mês anterior',
        next: 'Próximo mês',
        label: 'Calendário',
    },
    chart: {
        loading: 'Carregando gráfico…',
        loadFailed: 'Falha ao carregar o gráfico. Verifique se o vue-echarts está instalado.',
    },
    cascader: {
        empty: 'Sem dados',
        clear: 'Limpar',
    },
    checkbox: {
        selectAll: 'Selecionar tudo',
    },
    colorPicker: {
        label: 'Cor',
        hex: 'Cor hexadecimal',
        hue: 'Matiz',
        area: 'Saturação e brilho',
        swatches: 'Cores predefinidas',
        saturation: 'Saturação',
        brightness: 'Brilho',
        areaRole: 'Área de seleção de cor',
        thumbRole: 'Controle de cor',
    },
    confirm: {
        confirm: 'Confirmar',
        cancel: 'Cancelar',
    },
    dataView: {
        empty: 'Nenhum dado',
    },
    datePicker: {
        label: 'Data',
        range: 'Intervalo de datas',
        rangeStart: 'Início',
        rangeEnd: 'Fim',
        time: 'Hora',
        hour: 'Hora',
        minute: 'Minuto',
        second: 'Segundo',
        prevYear: 'Ano anterior',
        nextYear: 'Próximo ano',
    },
    navBar: {
        label: 'Barra de navegação',
        back: 'Voltar',
    },
    dialog: {
        label: 'Diálogo',
        close: 'Fechar',
        maximize: 'Maximizar',
        restore: 'Restaurar',
    },
    drawer: {
        label: 'Painel lateral',
        close: 'Fechar',
    },
    fileUpload: {
        choose: 'Escolher arquivo',
        prompt: 'Clique para escolher arquivos ou arraste-os para cá',
        noFileChosen: 'Nenhum arquivo selecionado',
        fileChosen: '{count} arquivos selecionados',
        sizeExceeded: '{name} excede o tamanho máximo de {max}',
        remove: 'Remover {name}',
    },
    image: {
        label: 'Pré-visualização da imagem',
        preview: 'Pré-visualizar imagem',
        close: 'Fechar',
        zoomIn: 'Ampliar',
        zoomOut: 'Reduzir',
        resetZoom: 'Redefinir visualização',
        zoomToolbar: 'Controles de zoom',
        rotateLeft: 'Girar à esquerda',
        rotateRight: 'Girar à direita',
    },
    input: {
        clear: 'Limpar',
    },
    inputNumber: {
        increase: 'Aumentar',
        decrease: 'Diminuir',
    },
    inputOtp: {
        cellLabel: 'Dígito {index} de {total} do código de verificação',
    },
    message: {
        close: 'Fechar',
    },
    multiSelect: {
        open: 'Mostrar opções',
        remove: 'Remover',
        empty: 'Nenhuma opção correspondente',
        clear: 'Limpar',
    },
    pagination: {
        label: 'Paginação',
        first: 'Primeira página',
        previous: 'Página anterior',
        next: 'Próxima página',
        last: 'Última página',
        page: 'Página {page}',
        rowsPerPage: 'Linhas por página',
        range: '{start}–{end} de {total}',
    },
    password: {
        show: 'Mostrar senha',
        hide: 'Ocultar senha',
        prompt: 'Digite uma senha',
        weak: 'Força: fraca',
        medium: 'Força: média',
        strong: 'Força: forte',
    },
    progress: {
        loading: 'Carregando',
        bar: 'Progresso',
    },
    infiniteScroll: {
        loading: 'Carregando…',
        finished: 'Não há mais itens',
        error: 'Falha ao carregar',
        retry: 'Toque para tentar novamente',
    },
    pullRefresh: {
        pulling: 'Puxe para atualizar',
        release: 'Solte para atualizar',
        refreshing: 'Atualizando…',
    },
    pinchZoom: {
        label: 'Zoom de imagem',
        zoomIn: 'Ampliar',
        zoomOut: 'Reduzir',
        reset: 'Redefinir',
    },
    dragSort: {
        moveUp: 'Mover para cima',
        moveDown: 'Mover para baixo',
        moved: 'Movido para a posição {position}',
    },
    swipeAction: {
        startLabel: 'Ações no início',
        endLabel: 'Ações no fim',
    },
    richTextEditor: {
        loading: 'Carregando editor…',
        loadFailed: 'Falha ao carregar o editor. Verifique se o md-editor-v3 está instalado.',
    },
    select: {
        clear: 'Limpar',
    },
    slider: {
        thumb: 'Controle deslizante',
        minimum: 'Mínimo',
        maximum: 'Máximo',
    },
    splitButton: {
        menu: 'Mais ações',
    },
    splitter: {
        resize: 'Redimensionar painéis',
    },
    stepper: {
        label: 'Etapas',
    },
    tag: {
        close: 'Remover',
    },
    table: {
        empty: 'Nenhum dado',
        selectAll: 'Selecionar página atual',
        selectRow: 'Selecionar linha',
        expandRowGroup: 'Expandir grupo de linhas',
        collapseRowGroup: 'Recolher grupo de linhas',
        expandRow: 'Expandir linha',
        collapseRow: 'Recolher linha',
        columnResize: 'Ajustar a largura de "{column}"',
    },
    tagsInput: {
        clear: 'Limpar',
    },
    transfer: {
        source: 'Origem',
        target: 'Destino',
        search: 'Pesquisar',
        empty: 'Sem dados',
        moveToTarget: 'Mover para a direita',
        moveToSource: 'Mover para a esquerda',
    },
    toast: {
        label: 'Notificação',
        viewport: 'Notificações ({hotkey})',
        close: 'Fechar',
    },
    backTop: {
        label: 'Voltar ao topo',
    },
    timePicker: {
        hour: 'Hora',
        minute: 'Minuto',
        second: 'Segundo',
        am: 'AM',
        pm: 'PM',
    },
    actionSheet: {
        label: 'Painel de ações',
        cancel: 'Cancelar',
    },
    tabbar: {
        label: 'Navegação principal',
    },
    tour: {
        label: 'Tour do produto',
        next: 'Próximo',
        prev: 'Anterior',
        skip: 'Pular',
        finish: 'Concluir',
    },
    carousel: {
        prev: 'Slide anterior',
        next: 'Próximo slide',
        slide: 'Slide {index} de {total}',
    },
}

export default ptBR
