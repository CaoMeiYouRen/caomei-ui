import type { CaomeiLocaleMessages } from './types'

const frFR: CaomeiLocaleMessages = {
    qrcode: {
        label: 'Code QR',
        loading: 'Génération du code QR…',
        loadFailed: 'Impossible de générer le code QR. Vérifiez que qrcode est installé et que le contenu est encodable.',
    },
    rating: {
        label: 'Note',
        readonlyLabel: 'Note en lecture seule',
        valueLabel: '{value}',
    },
    anchor: {
        label: 'Navigation par ancres',
    },
    autoComplete: {
        empty: 'Aucune suggestion correspondante',
        open: 'Afficher les suggestions',
    },
    calendar: {
        prev: 'Mois précédent',
        next: 'Mois suivant',
        label: 'Calendrier',
    },
    chart: {
        loading: 'Chargement du graphique…',
        loadFailed: 'Impossible de charger le graphique. Vérifiez que vue-echarts est installé.',
    },
    cascader: {
        empty: 'Aucune donnée',
        clear: 'Effacer',
    },
    checkbox: {
        selectAll: 'Tout sélectionner',
    },
    colorPicker: {
        label: 'Couleur',
        hex: 'Couleur hexadécimale',
        hue: 'Teinte',
        area: 'Saturation et luminosité',
        swatches: 'Couleurs prédéfinies',
        saturation: 'Saturation',
        brightness: 'Luminosité',
        areaRole: 'Zone de sélection de couleur',
        thumbRole: 'Curseur de couleur',
    },
    confirm: {
        confirm: 'Confirmer',
        cancel: 'Annuler',
    },
    dataView: {
        empty: 'Aucune donnée',
    },
    datePicker: {
        label: 'Date',
        range: 'Plage de dates',
        rangeStart: 'Début',
        rangeEnd: 'Fin',
        time: 'Heure',
        hour: 'Heure',
        minute: 'Minute',
        second: 'Seconde',
        prevYear: 'Année précédente',
        nextYear: 'Année suivante',
    },
    navBar: {
        label: 'Barre de navigation',
        back: 'Retour',
    },
    dialog: {
        label: 'Boîte de dialogue',
        close: 'Fermer',
        maximize: 'Agrandir',
        restore: 'Restaurer',
    },
    drawer: {
        label: 'Panneau latéral',
        close: 'Fermer',
    },
    fileUpload: {
        choose: 'Choisir un fichier',
        prompt: 'Cliquez pour choisir des fichiers ou déposez-les ici',
        noFileChosen: 'Aucun fichier sélectionné',
        fileChosen: '{count} fichiers sélectionnés',
        sizeExceeded: '{name} dépasse la taille maximale de {max}',
        remove: 'Retirer {name}',
    },
    image: {
        label: 'Aperçu de l’image',
        preview: 'Prévisualiser l’image',
        close: 'Fermer',
        zoomIn: 'Zoom avant',
        zoomOut: 'Zoom arrière',
        resetZoom: 'Réinitialiser la vue',
        zoomToolbar: 'Commandes de zoom',
        rotateLeft: 'Pivoter à gauche',
        rotateRight: 'Pivoter à droite',
    },
    input: {
        clear: 'Effacer',
    },
    inputNumber: {
        increase: 'Augmenter',
        decrease: 'Diminuer',
    },
    inputOtp: {
        cellLabel: 'Chiffre {index} sur {total} du code de vérification',
    },
    message: {
        close: 'Fermer',
    },
    multiSelect: {
        open: 'Afficher les options',
        remove: 'Retirer',
        empty: 'Aucune option correspondante',
        clear: 'Effacer',
    },
    pagination: {
        label: 'Pagination',
        first: 'Première page',
        previous: 'Page précédente',
        next: 'Page suivante',
        last: 'Dernière page',
        page: 'Page {page}',
        rowsPerPage: 'Lignes par page',
        range: '{start} à {end} sur {total}',
    },
    password: {
        show: 'Afficher le mot de passe',
        hide: 'Masquer le mot de passe',
        prompt: 'Saisissez un mot de passe',
        weak: 'Force : faible',
        medium: 'Force : moyenne',
        strong: 'Force : élevée',
    },
    progress: {
        loading: 'Chargement',
        bar: 'Progression',
    },
    infiniteScroll: {
        loading: 'Chargement…',
        finished: 'Plus d\'éléments',
        error: 'Échec du chargement',
        retry: 'Toucher pour réessayer',
    },
    pullRefresh: {
        pulling: 'Tirer pour actualiser',
        release: 'Relâcher pour actualiser',
        refreshing: 'Actualisation…',
    },
    pinchZoom: {
        label: 'Zoom d\'image',
        zoomIn: 'Zoom avant',
        zoomOut: 'Zoom arrière',
        reset: 'Réinitialiser',
    },
    dragSort: {
        moveUp: 'Monter',
        moveDown: 'Descendre',
        moved: 'Déplacé à la position {position}',
    },
    swipeAction: {
        startLabel: 'Actions de début',
        endLabel: 'Actions de fin',
    },
    richTextEditor: {
        loading: 'Chargement de l’éditeur…',
        loadFailed: 'Impossible de charger l’éditeur. Vérifiez que md-editor-v3 est installé.',
    },
    select: {
        clear: 'Effacer',
    },
    slider: {
        thumb: 'Curseur',
        minimum: 'Minimum',
        maximum: 'Maximum',
    },
    splitButton: {
        menu: 'Plus d’actions',
    },
    splitter: {
        resize: 'Redimensionner les panneaux',
    },
    stepper: {
        label: 'Étapes',
    },
    tag: {
        close: 'Retirer',
    },
    table: {
        empty: 'Aucune donnée',
        selectAll: 'Sélectionner la page actuelle',
        selectRow: 'Sélectionner la ligne',
        expandRowGroup: 'Développer le groupe de lignes',
        collapseRowGroup: 'Réduire le groupe de lignes',
        expandRow: 'Développer la ligne',
        collapseRow: 'Réduire la ligne',
        columnResize: 'Ajuster la largeur de « {column} »',
    },
    tagsInput: {
        clear: 'Effacer',
    },
    transfer: {
        source: 'Source',
        target: 'Cible',
        search: 'Rechercher',
        empty: 'Aucune donnée',
        moveToTarget: 'Déplacer à droite',
        moveToSource: 'Déplacer à gauche',
    },
    toast: {
        label: 'Notification',
        viewport: 'Notifications ({hotkey})',
        close: 'Fermer',
    },
    backTop: {
        label: 'Retour en haut',
    },
    timePicker: {
        hour: 'Heure',
        minute: 'Minute',
        second: 'Seconde',
        am: 'AM',
        pm: 'PM',
    },
    actionSheet: {
        label: 'Panneau d\'actions',
        cancel: 'Annuler',
    },
    tabbar: {
        label: 'Navigation principale',
    },
    tour: {
        label: 'Visite du produit',
        next: 'Suivant',
        prev: 'Précédent',
        skip: 'Passer',
        finish: 'Terminer',
    },
    carousel: {
        prev: 'Diapositive précédente',
        next: 'Diapositive suivante',
        slide: 'Diapositive {index} sur {total}',
    },
}

export default frFR
