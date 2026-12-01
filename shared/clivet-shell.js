/* ============================================================================
 * CLIVET DIAGNOSTIC SUITE — GOLDEN SHARED SHELL ENGINE
 * File: shared/clivet-shell.js
 * 100% Offline, file:// + https:// Compatible, Zero-CDN, Classic IIFE
 * Exposes: window.ClivetShell
 * ============================================================================ */

(function (global) {
    "use strict";

    var CLIVET_LOGO_SVG =
        '<svg width="48" height="48" viewBox="0 0 37 36" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M18.3028 36.0022C25.1405 36.0022 31.0882 32.1882 34.1369 26.5732H2.46875C5.51744 32.1882 11.4609 36.0022 18.3028 36.0022Z" fill="#949494"/>' +
        '<path d="M18.3001 0C11.296 0 5.23189 3.997 2.25391 9.83653H34.3462C31.3683 3.997 25.3 0 18.3001 0Z" fill="#949494"/>' +
        '<path d="M0.350692 16.6577C0.317418 17.1028 0.300781 17.5478 0.300781 18.0011C0.300781 18.6001 0.329896 19.1948 0.388124 19.7813H15.59C15.016 18.7955 14.4005 17.7308 13.7766 16.6619H0.350692V16.6577Z" fill="#007CB1"/>' +
        '<path d="M36.217 19.7813C36.2752 19.1948 36.3043 18.6042 36.3043 18.0011C36.3043 17.5478 36.2877 17.1028 36.2544 16.6577H22.8327L21.0234 19.7771H36.2128L36.217 19.7813Z" fill="#007CB1"/>' +
        '<path d="M17.351 22.8092C17.1389 22.4432 16.8976 22.0315 16.6398 21.5823H0.660156C0.876434 22.6595 1.19253 23.7035 1.59182 24.7017H35.0151C35.4144 23.7035 35.7305 22.6595 35.9468 21.5823H19.9838L19.2725 22.8092C18.8442 23.5454 17.7794 23.5496 17.351 22.8092Z" fill="#007CB1"/>' +
        '<path d="M9.53728 11.7373H1.41854C1.04837 12.7397 0.761382 13.7836 0.574219 14.8567H12.7357C12.3489 14.1912 11.9746 13.5424 11.6169 12.931C11.1843 12.1907 10.3941 11.7332 9.53728 11.7332V11.7373Z" fill="#007CB1"/>' +
        '<path d="M35.1799 11.7373H27.0695C26.2127 11.7373 25.4183 12.1948 24.9858 12.9393L23.8711 14.8609H36.0243C35.8329 13.7836 35.5501 12.7397 35.1799 11.7415V11.7373Z" fill="#007CB1"/>' +
        "</svg>";

    var LANG_CHECK_SVG =
        '<svg aria-hidden="true" class="lang-btn-check" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
        '<polyline points="5 13 9.5 17.5 19 7"/>' +
        "</svg>";

    var MENU_ICON_SVG =
        '<svg aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.6">' +
        '<rect x="3" y="4.5" width="18" height="6.5" rx="3.25"/>' +
        '<circle cx="17.75" cy="7.75" r="1.75" fill="currentColor" stroke="none"/>' +
        '<rect x="3" y="13" width="18" height="6.5" rx="3.25"/>' +
        '<circle cx="6.25" cy="16.25" r="1.75" fill="currentColor" stroke="none"/>' +
        "</svg>";

    var FLAGS = Object.freeze({
        en: '<svg viewBox="0 0 64 48" width="24" height="18" class="flag-svg" aria-hidden="true"><path fill="#012169" d="M0 0h64v48H0z"/><path stroke="#FFF" stroke-width="10" d="M0 0l64 48m0-48L0 48"/><path stroke="#C8102E" stroke-width="6" d="M0 0l64 48m0-48L0 48"/><path fill="#FFF" d="M24 0h16v48H24zM0 16h64v16H0z"/><path fill="#C8102E" d="M28 0h8v48h-8zM0 20h64v8H0z"/></svg>',
        it: '<svg viewBox="0 0 64 48" width="24" height="18" class="flag-svg" aria-hidden="true"><path fill="#009246" d="M0 0h21.3v48H0z"/><path fill="#FFF" d="M21.3 0h21.4v48H21.3z"/><path fill="#CE2B37" d="M42.7 0H64v48H42.7z"/></svg>',
        de: '<svg viewBox="0 0 64 48" width="24" height="18" class="flag-svg" aria-hidden="true"><path fill="#000" d="M0 0h64v16H0z"/><path fill="#DD0000" d="M0 16h64v16H0z"/><path fill="#FFCE00" d="M0 32h64v16H0z"/></svg>',
        fr: '<svg viewBox="0 0 64 48" width="24" height="18" class="flag-svg" aria-hidden="true"><path fill="#002395" d="M0 0h21.3v48H0z"/><path fill="#FFF" d="M21.3 0h21.4v48H21.3z"/><path fill="#ED2939" d="M42.7 0H64v48H42.7z"/></svg>',
        es: '<svg viewBox="0 0 64 48" width="24" height="18" class="flag-svg" aria-hidden="true"><path fill="#AA151B" d="M0 0h64v12H0zm0 36h64v12H0z"/><path fill="#F1BF00" d="M0 12h64v24H0z"/></svg>',
        zh: '<svg viewBox="0 0 64 48" width="24" height="18" class="flag-svg" aria-hidden="true"><path fill="#EE1C25" d="M0 0h64v48H0z"/><path fill="#FF0" d="M10.5 6a4.5 4.5 0 100 9 4.5 4.5 0 000-9zm11.5 2a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm2 4.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm-1 5a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm-4.5 3a1.5 1.5 0 100 3 1.5 1.5 0 000-3z"/></svg>',
        pt: '<svg viewBox="0 0 64 48" width="24" height="18" class="flag-svg" aria-hidden="true"><path fill="#006600" d="M0 0h25.6v48H0z"/><path fill="#FF0000" d="M25.6 0H64v48H25.6z"/><circle cx="25.6" cy="24" r="8" fill="#FF0"/></svg>',
        ru: '<svg viewBox="0 0 64 48" width="24" height="18" class="flag-svg" aria-hidden="true"><path fill="#FFF" d="M0 0h64v16H0z"/><path fill="#0039A6" d="M0 16h64v16H0z"/><path fill="#D52B1E" d="M0 32h64v16H0z"/></svg>',
        ja: '<svg viewBox="0 0 64 48" width="24" height="18" class="flag-svg" aria-hidden="true"><path fill="#FFF" d="M0 0h64v48H0z"/><circle cx="32" cy="24" r="14" fill="#BC002D"/></svg>',
        ko: '<svg viewBox="0 0 64 48" width="24" height="18" class="flag-svg" aria-hidden="true"><path fill="#FFF" d="M0 0h64v48H0z"/><circle cx="32" cy="24" r="12" fill="#CD2E3A"/><path d="M20 24a12 12 0 0024 0 6 6 0 01-12 0 6 6 0 00-12 0z" fill="#0F64CD"/></svg>',
        tr: '<svg viewBox="0 0 64 48" width="24" height="18" class="flag-svg" aria-hidden="true"><path fill="#E30A17" d="M0 0h64v48H0z"/><circle cx="24" cy="24" r="12" fill="#FFF"/><circle cx="28" cy="24" r="10" fill="#E30A17"/><path fill="#FFF" d="M36 19l2 5h5l-4 3 1 5-4-3-4 3 1-5-4-3h5z"/></svg>',
        pl: '<svg viewBox="0 0 64 48" width="24" height="18" class="flag-svg" aria-hidden="true"><path fill="#FFF" d="M0 0h64v24H0z"/><path fill="#DC143C" d="M0 24h64v24H0z"/></svg>',
        nl: '<svg viewBox="0 0 64 48" width="24" height="18" class="flag-svg" aria-hidden="true"><path fill="#AE1C28" d="M0 0h64v16H0z"/><path fill="#FFF" d="M0 16h64v16H0z"/><path fill="#21468B" d="M0 32h64v16H0z"/></svg>',
        sv: '<svg viewBox="0 0 64 48" width="24" height="18" class="flag-svg" aria-hidden="true"><path fill="#006AA7" d="M0 0h64v48H0z"/><path fill="#FECC00" d="M18 0h8v48h-8zM0 18h64v8H0z"/></svg>',
        da: '<svg viewBox="0 0 64 48" width="24" height="18" class="flag-svg" aria-hidden="true"><path fill="#C60C30" d="M0 0h64v48H0z"/><path fill="#FFF" d="M18 0h6v48h-6zM0 20h64v6H0z"/></svg>',
        fi: '<svg viewBox="0 0 64 48" width="24" height="18" class="flag-svg" aria-hidden="true"><path fill="#FFF" d="M0 0h64v48H0z"/><path fill="#002F6C" d="M18 0h10v48H18zM0 18h64v12H0z"/></svg>'
    });

    var LANG_NAMES = Object.freeze({
        en: "English", it: "Italiano", de: "Deutsch", fr: "Français",
        es: "Español", zh: "中文", pt: "Português", ru: "Русский",
        ja: "日本語", ko: "한국어", tr: "Türkçe", pl: "Polski",
        nl: "Nederlands", sv: "Svenska", da: "Dansk", fi: "Suomi"
    });

    var DEFAULT_FAVORITES = ["en", "it", "de", "fr", "es", "zh"];

var CORE_DICT = {
        en: {
            appTitle: "Clivet Diagnostic Suite",
            appSubtitle: "Field Service Hub",
            navMenu: "Menu",
            navTools: "Tools",
            navBackToTools: "Back to Tools",
            modalTitle: "Menu",
            settingsApp: "Appearance & Language",
            langTitle: "Language",
            themeTitle: "Appearance",
            themeDesc: "Choose the appearance of the application.",
            themeLight: "Light",
            themeDark: "Dark",
            themeSys: "System",
            aboutTitle: "About",
            favTitle: "Favorites",
            allLangsTitle: "All Languages",
            versionLabel: "Version",
            releaseLabel: "Release Date",
            copySysInfo: "Copy Info for Support",
            copied: "Copied",
            closePanel: "Close panel",
            toastErrorDefault: "Error",
            toastSuccessDefault: "Success",
            disclaimerTitle: "Disclaimer",
            disclaimerText: "This diagnostic tool is intended exclusively for qualified technical personnel. It is provided 'as-is' without official warranties. Any modification to system parameters or configurations is performed at the user's sole risk and responsibility.",
            viewGrid: "Grid view",
            viewList: "Compact list view",
            viewGrouped: "Grouped by category",
            ariaView: "Layout view"
        },
        it: {
            appTitle: "Clivet Diagnostic Suite",
            appSubtitle: "Hub Assistenza Tecnica",
            navMenu: "Menu",
            navTools: "Strumenti",
            navBackToTools: "Torna agli strumenti",
            modalTitle: "Menu",
            settingsApp: "Aspetto e Lingua",
            langTitle: "Lingua",
            themeTitle: "Aspetto",
            themeDesc: "Scegli il tema dell'applicazione.",
            themeLight: "Chiaro",
            themeDark: "Scuro",
            themeSys: "Sistema",
            aboutTitle: "Informazioni",
            favTitle: "Preferiti",
            allLangsTitle: "Tutte le lingue",
            versionLabel: "Versione",
            releaseLabel: "Data di rilascio",
            copySysInfo: "Copia info per il supporto",
            copied: "Copiato",
            closePanel: "Chiudi pannello",
            toastErrorDefault: "Errore",
            toastSuccessDefault: "Operazione completata",
            disclaimerTitle: "Avvertenza",
            disclaimerText: "Questo strumento diagnostico è destinato esclusivamente a personale tecnico qualificato. Viene fornito 'così com'è' senza garanzie ufficiali. Qualsiasi modifica ai parametri o alle configurazioni di sistema è eseguita a rischio e responsabilità esclusiva dell'utente.",
            viewGrid: "Vista a griglia",
            viewList: "Vista elenco compatto",
            viewGrouped: "Raggruppati per categoria",
            ariaView: "Modalità di vista"
        },
        de: {
            appTitle: "Clivet Diagnostic Suite",
            appSubtitle: "Technischer Service Hub",
            navMenu: "Menü",
            navTools: "Werkzeuge",
            navBackToTools: "Zurück zu den Werkzeugen",
            modalTitle: "Menü",
            settingsApp: "Darstellung und Sprache",
            langTitle: "Sprache",
            themeTitle: "Darstellung",
            themeDesc: "Wählen Sie das Design der Anwendung.",
            themeLight: "Hell",
            themeDark: "Dunkel",
            themeSys: "System",
            aboutTitle: "Über",
            favTitle: "Favoriten",
            allLangsTitle: "Alle Sprachen",
            versionLabel: "Version",
            releaseLabel: "Veröffentlichungsdatum",
            copySysInfo: "Infos für den Support kopieren",
            copied: "Kopiert",
            closePanel: "Bereich schließen",
            toastErrorDefault: "Fehler",
            toastSuccessDefault: "Erfolgreich",
            disclaimerTitle: "Haftungsausschluss",
            disclaimerText: "Dieses Diagnosetool ist ausschließlich für qualifiziertes technisches Personal bestimmt. Es wird 'wie besehen' ohne offizielle Garantien zur Verfügung gestellt. Jede Änderung von Systemparametern oder Konfigurationen erfolgt auf alleiniges Risiko und in alleiniger Verantwortung des Benutzers.",
            viewGrid: "Rasteransicht",
            viewList: "Kompakte Listenansicht",
            viewGrouped: "Nach Kategorie gruppiert",
            ariaView: "Ansichtsmodus"
        },
        fr: {
            appTitle: "Clivet Diagnostic Suite",
            appSubtitle: "Hub d'Assistance Technique",
            navMenu: "Menu",
            navTools: "Outils",
            navBackToTools: "Retour aux outils",
            modalTitle: "Menu",
            settingsApp: "Apparence et Langue",
            langTitle: "Langue",
            themeTitle: "Apparence",
            themeDesc: "Choisissez le thème de l'application.",
            themeLight: "Clair",
            themeDark: "Sombre",
            themeSys: "Système",
            aboutTitle: "À Propos",
            favTitle: "Favoris",
            allLangsTitle: "Toutes les Langues",
            versionLabel: "Version",
            releaseLabel: "Date de Sortie",
            copySysInfo: "Copier les Infos pour le Support",
            copied: "Copié",
            closePanel: "Fermer le panneau",
            toastErrorDefault: "Erreur",
            toastSuccessDefault: "Succès",
            disclaimerTitle: "Avertissement",
            disclaimerText: "Cet outil de diagnostic est destiné exclusivement au personnel technique qualifié. Il est fourni 'tel quel' sans garanties officielles. Toute modification des paramètres ou des configurations du système est effectuée aux risques et sous la seule responsabilité de l'utilisateur.",
            viewGrid: "Vue grille",
            viewList: "Vue liste compacte",
            viewGrouped: "Groupés par catégorie",
            ariaView: "Mode d'affichage"
        },
        es: {
            appTitle: "Clivet Diagnostic Suite",
            appSubtitle: "Hub de Asistencia Técnica",
            navMenu: "Menú",
            navTools: "Herramientas",
            navBackToTools: "Volver a herramientas",
            modalTitle: "Menú",
            settingsApp: "Apariencia e Idioma",
            langTitle: "Idioma",
            themeTitle: "Apariencia",
            themeDesc: "Elija el tema de la aplicación.",
            themeLight: "Claro",
            themeDark: "Oscuro",
            themeSys: "Sistema",
            aboutTitle: "Acerca de",
            favTitle: "Favoritos",
            allLangsTitle: "Todos los Idiomas",
            versionLabel: "Versión",
            releaseLabel: "Fecha de Lanzamiento",
            copySysInfo: "Copiar Información para Soporte",
            copied: "Copiado",
            closePanel: "Cerrar panel",
            toastErrorDefault: "Error",
            toastSuccessDefault: "Éxito",
            disclaimerTitle: "Descargo de responsabilidad",
            disclaimerText: "Esta herramienta de diagnóstico está destinada exclusivamente a personal técnico cualificado. Se proporciona 'tal cual', sin garantías oficiales. Cualquier modificación en los parámetros o configuraciones del sistema se realiza bajo el propio riesgo y responsabilidad del usuario.",
            viewGrid: "Vista de cuadrícula",
            viewList: "Vista de lista compacta",
            viewGrouped: "Agrupadas por categoría",
            ariaView: "Vista de diseño"
        },
        zh: {
            appTitle: "Clivet Diagnostic Suite",
            appSubtitle: "现场技术服务中心",
            navMenu: "菜单",
            navTools: "工具",
            navBackToTools: "返回工具列表",
            modalTitle: "菜单",
            settingsApp: "外观与语言",
            langTitle: "语言",
            themeTitle: "外观",
            themeDesc: "选择应用程序外观。",
            themeLight: "浅色",
            themeDark: "深色",
            themeSys: "系统",
            aboutTitle: "关于",
            favTitle: "收藏夹",
            allLangsTitle: "所有语言",
            versionLabel: "版本",
            releaseLabel: "发布日期",
            copySysInfo: "复制支持信息",
            copied: "已复制",
            closePanel: "关闭面板",
            toastErrorDefault: "错误",
            toastSuccessDefault: "成功",
            disclaimerTitle: "免责声明",
            disclaimerText: "此诊断工具专供合格的技术人员使用。本工具按'原样'提供，不包含任何官方保证。对系统参数或配置的任何修改均由用户自行承担风险和责任。",
            viewGrid: "网格视图",
            viewList: "紧凑列表视图",
            viewGrouped: "按类别分组",
            ariaView: "布局视图"
        },
        pt: {
            appTitle: "Clivet Diagnostic Suite",
            appSubtitle: "Hub de Assistência Técnica",
            navMenu: "Menu",
            navTools: "Ferramentas",
            navBackToTools: "Voltar às ferramentas",
            modalTitle: "Menu",
            settingsApp: "Aparência e Idioma",
            langTitle: "Idioma",
            themeTitle: "Aparência",
            themeDesc: "Escolha o tema da aplicação.",
            themeLight: "Claro",
            themeDark: "Escuro",
            themeSys: "Sistema",
            aboutTitle: "Sobre",
            favTitle: "Favoritos",
            allLangsTitle: "Todos os Idiomas",
            versionLabel: "Versão",
            releaseLabel: "Data de Lançamento",
            copySysInfo: "Copiar Informações para o Suporte",
            copied: "Copiado",
            closePanel: "Fechar painel",
            toastErrorDefault: "Erro",
            toastSuccessDefault: "Sucesso",
            disclaimerTitle: "Aviso",
            disclaimerText: "Esta ferramenta de diagnóstico destina-se exclusivamente a pessoal técnico qualificado. É fornecida 'tal como está', sem garantias oficiais. Qualquer modificação nos parâmetros ou configurações do sistema é efetuada por conta e risco e sob a responsabilidade exclusiva do utilizador.",
            viewGrid: "Vista de grelha",
            viewList: "Vista de lista compacta",
            viewGrouped: "Agrupadas por categoria",
            ariaView: "Modo de visualização"
        },
        ru: {
            appTitle: "Clivet Diagnostic Suite",
            appSubtitle: "Центр Технической Поддержки",
            navMenu: "Меню",
            navTools: "Инструменты",
            navBackToTools: "Назад к инструментам",
            modalTitle: "Меню",
            settingsApp: "Оформление и язык",
            langTitle: "Язык",
            themeTitle: "Внешний вид",
            themeDesc: "Выберите тему приложения.",
            themeLight: "Светлая",
            themeDark: "Темная",
            themeSys: "Система",
            aboutTitle: "О программе",
            favTitle: "Избранное",
            allLangsTitle: "Все языки",
            versionLabel: "Версия",
            releaseLabel: "Дата выпуска",
            copySysInfo: "Копировать сведения для поддержки",
            copied: "Скопировано",
            closePanel: "Закрыть панель",
            toastErrorDefault: "Ошибка",
            toastSuccessDefault: "Готово",
            disclaimerTitle: "Отказ от ответственности",
            disclaimerText: "Этот диагностический инструмент предназначен исключительно для квалифицированного технического персонала. Он предоставляется «как есть» без официальных гарантий. Любое изменение системных параметров или конфигураций осуществляется исключительно на страх и риск и под ответственность пользователя.",
            viewGrid: "Сетка",
            viewList: "Компактный список",
            viewGrouped: "Группировка по категориям",
            ariaView: "Режим отображения"
        },
        ja: {
            appTitle: "Clivet Diagnostic Suite",
            appSubtitle: "フィールドサービスハブ",
            navMenu: "メニュー",
            navTools: "ツール",
            navBackToTools: "ツール一覧へ戻る",
            modalTitle: "メニュー",
            settingsApp: "外観と言語",
            langTitle: "言語",
            themeTitle: "外観",
            themeDesc: "アプリケーションのテーマを選択します。",
            themeLight: "ライト",
            themeDark: "ダーク",
            themeSys: "システム",
            aboutTitle: "このアプリについて",
            favTitle: "お気に入り",
            allLangsTitle: "すべての言語",
            versionLabel: "バージョン",
            releaseLabel: "リリース日",
            copySysInfo: "サポート用の情報をコピー",
            copied: "コピー済み",
            closePanel: "パネルを閉じる",
            toastErrorDefault: "エラー",
            toastSuccessDefault: "完了",
            disclaimerTitle: "免責事項",
            disclaimerText: "この診断ツールは、資格を持つ技術スタッフ専用です。公式な保証なしで「現状有姿」で提供されます。システムパラメータまたは設定の変更は、ユーザー自身の単独の責任とリスクにおいて実行されます。",
            viewGrid: "グリッド表示",
            viewList: "コンパクトリスト表示",
            viewGrouped: "カテゴリ別にグループ化",
            ariaView: "表示レイアウト"
        },
        ko: {
            appTitle: "Clivet Diagnostic Suite",
            appSubtitle: "현장 서비스 허브",
            navMenu: "메뉴",
            navTools: "도구",
            navBackToTools: "도구 목록으로 돌아가기",
            modalTitle: "메뉴",
            settingsApp: "화면 및 언어",
            langTitle: "언어",
            themeTitle: "외관",
            themeDesc: "애플리케이션 테마를 선택하세요.",
            themeLight: "라이트",
            themeDark: "다크",
            themeSys: "시스템",
            aboutTitle: "정보",
            favTitle: "즐겨찾기",
            allLangsTitle: "모든 언어",
            versionLabel: "버전",
            releaseLabel: "출시일",
            copySysInfo: "지원용 정보 복사",
            copied: "복사됨",
            closePanel: "패널 닫기",
            toastErrorDefault: "오류",
            toastSuccessDefault: "완료",
            disclaimerTitle: "면책 조항",
            disclaimerText: "이 진단 도구는 자격을 갖춘 기술자만 사용할 수 있도록 제작되었습니다. 공식적인 보증 없이 '있는 그대로' 제공됩니다. 시스템 매개변수나 구성의 모든 수정은 전적으로 사용자의 위험과 책임하에 수행됩니다.",
            viewGrid: "그리드 보기",
            viewList: "간단한 목록 보기",
            viewGrouped: "카테고리별 그룹",
            ariaView: "보기 레이아웃"
        },
        tr: {
            appTitle: "Clivet Diagnostic Suite",
            appSubtitle: "Saha Servis Merkezi",
            navMenu: "Menü",
            navTools: "Araçlar",
            navBackToTools: "Araçlara dön",
            modalTitle: "Menü",
            settingsApp: "Görünüm ve Dil",
            langTitle: "Dil",
            themeTitle: "Görünüm",
            themeDesc: "Uygulama temasını seçin.",
            themeLight: "Açık",
            themeDark: "Koyu",
            themeSys: "Sistem",
            aboutTitle: "Hakkında",
            favTitle: "Favoriler",
            allLangsTitle: "Tüm Diller",
            versionLabel: "Sürüm",
            releaseLabel: "Yayın Tarihi",
            copySysInfo: "Destek İçin Bilgileri Kopyala",
            copied: "Kopyalandı",
            closePanel: "Paneli kapat",
            toastErrorDefault: "Hata",
            toastSuccessDefault: "Başarılı",
            disclaimerTitle: "Sorumluluk Reddi",
            disclaimerText: "Bu tanılama aracı yalnızca kalifiye teknik personel için tasarlanmıştır. Herhangi bir resmi garanti olmaksızın 'olduğu gibi' sağlanmaktadır. Sistem parametrelerinde veya yapılandırmalarında yapılan herhangi bir değişiklik, tamamen kullanıcının kendi riski ve sorumluluğu altındadır.",
            viewGrid: "Izgara görünümü",
            viewList: "Kompakt liste görünümü",
            viewGrouped: "Kategoriye göre gruplanmış",
            ariaView: "Görünüm düzeni"
        },
        pl: {
            appTitle: "Clivet Diagnostic Suite",
            appSubtitle: "Centrum Serwisu Terenowego",
            navMenu: "Menu",
            navTools: "Narzędzia",
            navBackToTools: "Powrót do narzędzi",
            modalTitle: "Menu",
            settingsApp: "Wygląd i Język",
            langTitle: "Język",
            themeTitle: "Wygląd",
            themeDesc: "Wybierz motyw aplikacji.",
            themeLight: "Jasny",
            themeDark: "Ciemny",
            themeSys: "System",
            aboutTitle: "O Programie",
            favTitle: "Ulubione",
            allLangsTitle: "Wszystkie Języki",
            versionLabel: "Wersja",
            releaseLabel: "Data Wydania",
            copySysInfo: "Kopiuj Informacje dla Pomocy Technicznej",
            copied: "Skopiowano",
            closePanel: "Zamknij panel",
            toastErrorDefault: "Błąd",
            toastSuccessDefault: "Gotowe",
            disclaimerTitle: "Zastrzeżenie",
            disclaimerText: "To narzędzie diagnostyczne jest przeznaczone wyłącznie dla wykwalifikowanego personelu technicznego. Jest dostarczane w stanie 'takim, w jakim jest', bez żadnych oficjalnych gwarancji. Wszelkie modyfikacje parametrów lub konfiguracji systemu są dokonywane wyłącznie na własne ryzyko i odpowiedzialność użytkownika.",
            viewGrid: "Widok siatki",
            viewList: "Widok listy kompaktowej",
            viewGrouped: "Pogrupowane wg kategorii",
            ariaView: "Układ widoku"
        },
        nl: {
            appTitle: "Clivet Diagnostic Suite",
            appSubtitle: "Veldservice Hub",
            navMenu: "Menu",
            navTools: "Tools",
            navBackToTools: "Terug naar tools",
            modalTitle: "Menu",
            settingsApp: "Weergave en Taal",
            langTitle: "Taal",
            themeTitle: "Uiterlijk",
            themeDesc: "Kies het thema van de applicatie.",
            themeLight: "Licht",
            themeDark: "Donker",
            themeSys: "Systeem",
            aboutTitle: "Over",
            favTitle: "Favorieten",
            allLangsTitle: "Alle Talen",
            versionLabel: "Versie",
            releaseLabel: "Releasedatum",
            copySysInfo: "Info Kopiëren voor Support",
            copied: "Gekopieerd",
            closePanel: "Paneel sluiten",
            toastErrorDefault: "Fout",
            toastSuccessDefault: "Voltooid",
            disclaimerTitle: "Vrijwaring",
            disclaimerText: "Dit diagnostische hulpmiddel is uitsluitend bedoeld voor gekwalificeerd technisch personeel. Het wordt 'as-is' geleverd zonder officiële garanties. Elke wijziging van systeemparameters of configuraties wordt uitgevoerd op eigen risico en verantwoordelijkheid van de gebruiker.",
            viewGrid: "Rasterweergave",
            viewList: "Compacte lijstweergave",
            viewGrouped: "Gegroepeerd op categorie",
            ariaView: "Weergave"
        },
        sv: {
            appTitle: "Clivet Diagnostic Suite",
            appSubtitle: "Fältservicehubb",
            navMenu: "Meny",
            navTools: "Verktyg",
            navBackToTools: "Tillbaka till verktyg",
            modalTitle: "Meny",
            settingsApp: "Utseende och Språk",
            langTitle: "Språk",
            themeTitle: "Utseende",
            themeDesc: "Välj tema för applikationen.",
            themeLight: "Ljus",
            themeDark: "Mörk",
            themeSys: "System",
            aboutTitle: "Om",
            favTitle: "Favoriter",
            allLangsTitle: "Alla Språk",
            versionLabel: "Version",
            releaseLabel: "Utgivningsdatum",
            copySysInfo: "Kopiera Info för Support",
            copied: "Kopierad",
            closePanel: "Stäng panelen",
            toastErrorDefault: "Fel",
            toastSuccessDefault: "Klart",
            disclaimerTitle: "Ansvarsfriskrivning",
            disclaimerText: "Detta diagnostikverktyg är uteslutande avsett för kvalificerad teknisk personal. Det tillhandahålls 'i befintligt skick' utan officiella garantier. All modifiering av systemparametrar eller konfigurationer utförs helt på användarens egen risk och under dennes ansvar.",
            viewGrid: "Rutnätsvy",
            viewList: "Kompakt listvy",
            viewGrouped: "Grupperad efter kategori",
            ariaView: "Visningsläge"
        },
        da: {
            appTitle: "Clivet Diagnostic Suite",
            appSubtitle: "Teknisk Service Hub",
            navMenu: "Menu",
            navTools: "Værktøjer",
            navBackToTools: "Tilbage til værktøjer",
            modalTitle: "Menu",
            settingsApp: "Udseende og Sprog",
            langTitle: "Sprog",
            themeTitle: "Udseende",
            themeDesc: "Vælg tema for applikationen.",
            themeLight: "Lys",
            themeDark: "Mørk",
            themeSys: "System",
            aboutTitle: "Om",
            favTitle: "Foretrukne",
            allLangsTitle: "Alle Sprog",
            versionLabel: "Version",
            releaseLabel: "Udgivelsesdato",
            copySysInfo: "Kopiér Info til Support",
            copied: "Kopieret",
            closePanel: "Luk panel",
            toastErrorDefault: "Fejl",
            toastSuccessDefault: "Fuldført",
            disclaimerTitle: "Ansvarsfraskrivelse",
            disclaimerText: "Dette diagnostiske værktøj er udelukkende beregnet til kvalificeret teknisk personale. Det leveres 'som det er' og uden officielle garantier. Enhver ændring af systemparametre eller konfigurationer udføres udelukkende på brugerens eget ansvar og risiko.",
            viewGrid: "Gittervisning",
            viewList: "Kompakt listevisning",
            viewGrouped: "Grupperet efter kategori",
            ariaView: "Visningslayout"
        },
        fi: {
            appTitle: "Clivet Diagnostic Suite",
            appSubtitle: "Kenttähuollon Keskus",
            navMenu: "Valikko",
            navTools: "Työkalut",
            navBackToTools: "Takaisin työkaluihin",
            modalTitle: "Valikko",
            settingsApp: "Ulkoasu ja Kieli",
            langTitle: "Kieli",
            themeTitle: "Ulkonäkö",
            themeDesc: "Valitse sovelluksen teema.",
            themeLight: "Vaalea",
            themeDark: "Tumma",
            themeSys: "Järjestelmä",
            aboutTitle: "Tietoja",
            favTitle: "Suosikit",
            allLangsTitle: "Kaikki Kielet",
            versionLabel: "Versio",
            releaseLabel: "Julkaisupäivä",
            copySysInfo: "Kopioi Tiedot Tukea Varten",
            copied: "Kopioitu",
            closePanel: "Sulje paneeli",
            toastErrorDefault: "Virhe",
            toastSuccessDefault: "Valmis",
            disclaimerTitle: "Vastuuvapauslauseke",
            disclaimerText: "Tämä diagnostiikkatyökalu on tarkoitettu yksinomaan pätevälle tekniselle henkilöstölle. Se toimitetaan 'sellaisenaan' ilman virallisia takuita. Kaikki järjestelmäparametrien tai konfiguraatioiden muutokset tehdään yksinomaan käyttäjän omalla vastuulla ja riskillä.",
            viewGrid: "Ruudukkonäkymä",
            viewList: "Tiivis luettelonäkymä",
            viewGrouped: "Ryhmitelty luokittain",
            ariaView: "Näkymäasettelu"
        }
    };

    var shellConfig = {
        source: "app",
        toolId: "",
        appMeta: { version: "v1.0.0", date: "", titleKey: "", subtitleKey: "", title: "", subtitle: "", extraSupportInfo: null },
        toolDict: null,
        backHref: "",
        onBeforeBack: null,
        onLangChange: null,
        onThemeChange: null,
        onHandoffFile: null,
        canOpenModal: null,
        isExternalModalOpen: null,
        onBeforeOpenModal: null,
        onAfterCloseModal: null,
        onBfcacheRestore: null,
        onStorageChange: null,
        autoReveal: true
    };

    var globalListenersBound = false;
    var handoffInFlight = false;
    var lastConsumedHandoffStamp = 0;

    /* ========================================================================
     * 1. STORAGE (localStorage + sessionStorage with in-memory fallback)
     * ======================================================================== */
    var storage = (function () {
        var memLocal = Object.create(null);
        var memSession = Object.create(null);

        function get(key) {
            try {
                var val = localStorage.getItem(key);
                if (val !== null) return val;
            } catch (e) {}
            return Object.prototype.hasOwnProperty.call(memLocal, key) ? memLocal[key] : null;
        }

        function set(key, val) {
            var str = String(val);
            memLocal[key] = str;
            try {
                localStorage.setItem(key, str);
                return true;
            } catch (e) {
                return false;
            }
        }

        function remove(key) {
            delete memLocal[key];
            try { localStorage.removeItem(key); } catch (e) {}
        }

        function sessionGet(key) {
            try {
                var val = sessionStorage.getItem(key);
                if (val !== null) return val;
            } catch (e) {}
            return Object.prototype.hasOwnProperty.call(memSession, key) ? memSession[key] : null;
        }

        function sessionSet(key, val) {
            var str = String(val);
            memSession[key] = str;
            try {
                sessionStorage.setItem(key, str);
                return true;
            } catch (e) {
                return false;
            }
        }

        function sessionRemove(key) {
            delete memSession[key];
            try { sessionStorage.removeItem(key); } catch (e) {}
        }

        return Object.freeze({
            get: get,
            set: set,
            remove: remove,
            sessionGet: sessionGet,
            sessionSet: sessionSet,
            sessionRemove: sessionRemove
        });
    })();

    /* ========================================================================
     * 2. SHARED UTILITIES
     * ======================================================================== */
    var util = (function () {
        var reducedMotionMql = global.matchMedia ? global.matchMedia("(prefers-reduced-motion: reduce)") : null;

        function prefersReducedMotion() {
            return Boolean(reducedMotionMql && reducedMotionMql.matches);
        }

        function escapeHtml(str) {
            return String(str === null || str === undefined ? "" : str)
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");
        }

        function isMacPlatform() {
            return /MAC|IPHONE|IPAD/i.test(navigator.platform || navigator.userAgent || "");
        }

        function isPrimaryTouchDevice() {
            var coarseNoFine = false;
            try {
                coarseNoFine = Boolean(
                    global.matchMedia &&
                    global.matchMedia("(pointer: coarse)").matches &&
                    !global.matchMedia("(any-pointer: fine)").matches
                );
            } catch (e) {}
            if (coarseNoFine) return true;
            return /ANDROID|IPHONE|IPOD/i.test(navigator.userAgent || "") ||
                (navigator.maxTouchPoints > 1 && global.matchMedia && global.matchMedia("(hover: none)").matches);
        }

        function formatBytes(bytes) {
            var n = Number(bytes) || 0;
            if (n < 1024) return n + " B";
            if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
            return (n / (1024 * 1024)).toFixed(2) + " MB";
        }

        function legacyCopy(text) {
            return new Promise(function (resolve, reject) {
                var ta = document.createElement("textarea");
                ta.value = text;
                ta.setAttribute("readonly", "");
                ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none;";
                document.body.appendChild(ta);
                ta.select();
                var ok = false;
                try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
                document.body.removeChild(ta);
                if (ok) resolve(); else reject(new Error("Clipboard unavailable"));
            });
        }

        function copyText(text) {
            if (navigator.clipboard && global.isSecureContext) {
                return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
            }
            return legacyCopy(text);
        }

        function trapFocusInContainer(container, e) {
            if (!container) return;
            var focusables = Array.prototype.slice.call(
                container.querySelectorAll('a[href]:not([tabindex="-1"]), button:not(:disabled):not([tabindex="-1"]), input:not(:disabled):not([tabindex="-1"]), select:not(:disabled):not([tabindex="-1"]), textarea:not(:disabled):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])')
            ).filter(function (el) { return el.getClientRects().length > 0; });
            if (focusables.length === 0) {
                e.preventDefault();
                return;
            }
            var first = focusables[0];
            var last = focusables[focusables.length - 1];
            if (!container.contains(document.activeElement)) {
                e.preventDefault();
                first.focus({ preventScroll: true });
            } else if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus({ preventScroll: true });
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus({ preventScroll: true });
            }
        }

        return Object.freeze({
            CLIVET_LOGO_SVG: CLIVET_LOGO_SVG,
            prefersReducedMotion: prefersReducedMotion,
            escapeHtml: escapeHtml,
            isMacPlatform: isMacPlatform,
            isPrimaryTouchDevice: isPrimaryTouchDevice,
            formatBytes: formatBytes,
            copyText: copyText,
            trapFocusInContainer: trapFocusInContainer
        });
    })();

    /* ========================================================================
     * 3. I18N (16-Language Core + Tool Dict Merge + Declarative DOM Translation)
     * ======================================================================== */
    var i18n = (function () {
        var DEFAULT_LANG = "en";
        var currentLang = DEFAULT_LANG;
        var toolDict = null;

        function isSupportedLang(code) {
            return Boolean(code && Object.prototype.hasOwnProperty.call(LANG_NAMES, code));
        }

        function detectSystemLang() {
            var prefs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ""];
            for (var i = 0; i < prefs.length; i++) {
                var base = String(prefs[i]).toLowerCase().split(/[-_]/)[0];
                if (isSupportedLang(base)) return base;
            }
            return DEFAULT_LANG;
        }

        function init(customDict) {
            if (customDict && typeof customDict === "object") {
                toolDict = customDict;
            }
            var savedLang = storage.get("clivet_lang");
            currentLang = isSupportedLang(savedLang) ? savedLang : detectSystemLang();
            document.documentElement.lang = currentLang;
            return currentLang;
        }

        function t(key, vars) {
            if (!key) return "";
            var str;
            if (toolDict && toolDict[currentLang] && toolDict[currentLang][key] !== undefined) {
                str = toolDict[currentLang][key];
            } else if (CORE_DICT[currentLang] && CORE_DICT[currentLang][key] !== undefined) {
                str = CORE_DICT[currentLang][key];
            } else if (toolDict && toolDict.en && toolDict.en[key] !== undefined) {
                str = toolDict.en[key];
            } else if (CORE_DICT.en && CORE_DICT.en[key] !== undefined) {
                str = CORE_DICT.en[key];
            } else {
                str = "";
            }
            if (str === undefined || str === null) str = "";
            str = String(str);
            if (vars && typeof vars === "object") {
                str = str.replace(/\{([^{}]+)\}/g, function (token, key) {
                    return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : token;
                });
            }
            return str;
        }

        function resolveAppTitle() {
            var meta = shellConfig.appMeta || {};
            if (meta.titleKey) {
                var byKey = t(meta.titleKey);
                if (byKey) return byKey;
            }
            if (toolDict && ((toolDict[currentLang] && toolDict[currentLang].appTitle) || (toolDict.en && toolDict.en.appTitle))) {
                return t("appTitle");
            }
            if (meta.title) return String(meta.title);
            return t("appTitle");
        }

        function resolveAppSubtitle() {
            var meta = shellConfig.appMeta || {};
            if (meta.subtitleKey) {
                var byKey = t(meta.subtitleKey);
                if (byKey) return byKey;
            }
            if (toolDict && ((toolDict[currentLang] && toolDict[currentLang].appSubtitle) || (toolDict.en && toolDict.en.appSubtitle))) {
                return t("appSubtitle");
            }
            if (meta.subtitle) return String(meta.subtitle);
            return t("appSubtitle");
        }

        function setTextById(id, txt) {
            var el = document.getElementById(id);
            if (el && txt !== undefined && txt !== null && txt !== "") {
                el.textContent = txt;
            }
        }

        function translateDOM(root) {
            var scope = root || document;
            if (scope === document) {
                document.documentElement.lang = currentLang;
            }

            scope.querySelectorAll("[data-i18n]").forEach(function (el) {
                var val = t(el.getAttribute("data-i18n"));
                if (val !== "") el.textContent = val;
            });

            scope.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
                var val = t(el.getAttribute("data-i18n-placeholder"));
                if (val !== "") el.placeholder = val;
            });

            scope.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
                var val = t(el.getAttribute("data-i18n-aria"));
                if (val !== "") el.setAttribute("aria-label", val);
            });

            scope.querySelectorAll("[data-i18n-title]").forEach(function (el) {
                var val = t(el.getAttribute("data-i18n-title"));
                if (val !== "") {
                    el.setAttribute("data-tip-title", val);
                    if (el.hasAttribute("title")) el.removeAttribute("title");
                }
            });

            scope.querySelectorAll('[data-clv-view-switcher="1"]').forEach(function (group) {
                var ariaLbl = t("ariaView");
                if (ariaLbl !== "") group.setAttribute("aria-label", ariaLbl);
                group.querySelectorAll("[data-view-mode]").forEach(function (btn) {
                    var hudKey = btn.getAttribute("data-apple-hud");
                    if (hudKey) {
                        var btnLbl = t(hudKey);
                        if (btnLbl !== "") btn.setAttribute("aria-label", btnLbl);
                    }
                });
            });

            if (scope !== document) return;

            var appTitle = resolveAppTitle();
            var appSubtitle = resolveAppSubtitle();

            setTextById("ui-nav-menu", t("navMenu"));
            var btnMenu = document.getElementById("btn-open-menu");
            if (btnMenu) btnMenu.setAttribute("aria-label", t("navMenu"));

            var btnBack = document.getElementById("btn-nav-tools");
            if (btnBack) {
                btnBack.setAttribute("aria-label", t("navBackToTools"));
                var backLbl = btnBack.querySelector(".tool-back-label");
                if (backLbl && !backLbl.hasAttribute("data-i18n")) {
                    backLbl.textContent = t("navTools");
                }
            }

            setTextById("ui-modal-title", t("modalTitle"));
            setTextById("ui-settings-app", t("settingsApp"));
            setTextById("ui-lang-title", t("langTitle"));
            setTextById("ui-theme-title", t("themeTitle"));
            setTextById("ui-theme-section", t("themeTitle"));
            setTextById("ui-theme-desc", t("themeDesc"));
            setTextById("ui-theme-light", t("themeLight"));
            setTextById("ui-theme-dark", t("themeDark"));
            setTextById("ui-theme-sys", t("themeSys"));
            setTextById("ui-about-title", t("aboutTitle"));
            setTextById("ui-fav-title", t("favTitle"));
            setTextById("ui-all-title", t("allLangsTitle"));
            setTextById("ui-about-main-title", appTitle);
            setTextById("ui-about-subtitle", appSubtitle);
            setTextById("ui-about-version", t("versionLabel"));
            setTextById("ui-about-release", t("releaseLabel"));
            setTextById("ui-copy-sysinfo", t("copySysInfo"));
            setTextById("ui-about-disc-title", t("disclaimerTitle"));
            setTextById("ui-about-disc-text", t("disclaimerText"));

            ["btn-close-error-toast", "btn-close-success-toast", "btn-close-menu"].forEach(function (id) {
                var btn = document.getElementById(id);
                if (btn) btn.setAttribute("aria-label", t("closePanel"));
            });
        }

        function getFavorites() {
            try {
                var cached = storage.get("clivet_lang_favs");
                if (cached) {
                    var parsed = JSON.parse(cached);
                    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
                }
            } catch (e) {}
            return DEFAULT_FAVORITES.slice();
        }

        function recordLanguageUsage(langCode) {
            if (!isSupportedLang(langCode)) return;
            var favs = getFavorites().filter(function (k) { return k !== langCode; });
            favs.unshift(langCode);
            if (favs.length > 6) favs = favs.slice(0, 6);
            storage.set("clivet_lang_favs", JSON.stringify(favs));
            modal.renderFavoritesGridOnly();
            modal.syncLanguageSelection();
        }

        function setLanguage(langCode, opts) {
            var options = opts || {};
            var next = isSupportedLang(langCode) ? langCode : DEFAULT_LANG;
            var prev = currentLang;
            currentLang = next;
            storage.set("clivet_lang", currentLang);
            document.documentElement.lang = currentLang;

            var copySysBtn = document.getElementById("btn-copy-sysinfo");
            if (copySysBtn && copySysBtn.dataset.copyLang && copySysBtn.dataset.copyLang !== currentLang) {
                modal.cancelCopyFeedback("btn-copy-sysinfo");
            }

            if (!options.skipRecordUsage) {
                recordLanguageUsage(currentLang);
            } else {
                modal.syncLanguageSelection();
            }

            translateDOM(document);

            if (!options.silentBroadcast) {
                bus.post({ type: "lang-change", lang: currentLang, source: shellConfig.source });
            }
            if (!options.silentCallback && typeof shellConfig.onLangChange === "function" && (prev !== currentLang || options.forceCallback)) {
                shellConfig.onLangChange(currentLang);
            }
            return currentLang;
        }

        return Object.freeze({
            init: init,
            setLanguage: setLanguage,
            getCurrentLang: function () { return currentLang; },
            t: t,
            translateDOM: translateDOM,
            resolveAppTitle: resolveAppTitle,
            resolveAppSubtitle: resolveAppSubtitle,
            getFavorites: getFavorites,
            recordLanguageUsage: recordLanguageUsage,
            getFlags: function () { return FLAGS; },
            getLangNames: function () { return LANG_NAMES; }
        });
    })();

    /* ========================================================================
     * 4. THEME (Light / Dark / System + Live OS Listener)
     * ======================================================================== */
    var theme = (function () {
        var osMediaBound = false;

        function get() {
            var saved = storage.get("clivet_theme");
            return (saved === "light" || saved === "dark") ? saved : "system";
        }

        function isDark(mode) {
            var m = mode || get();
            var prefersDark = false;
            try { prefersDark = Boolean(global.matchMedia && global.matchMedia("(prefers-color-scheme: dark)").matches); } catch (e) {}
            return m === "dark" || (m === "system" && prefersDark);
        }

        function applyResolved(mode) {
            var dark = isDark(mode);
            document.documentElement.classList.toggle("dark", dark);
            return dark;
        }

        function syncThemeCards(validMode) {
            ["light", "dark", "system"].forEach(function (mode) {
                var btn = document.getElementById("theme-card-" + mode);
                if (!btn) return;
                var isActive = mode === validMode;
                btn.classList.toggle("is-active", isActive);
                btn.setAttribute("aria-pressed", String(isActive));
            });
        }

        function set(mode, opts) {
            var options = opts || {};
            var validMode = (mode === "light" || mode === "dark") ? mode : "system";
            storage.set("clivet_theme", validMode);
            var dark = applyResolved(validMode);
            syncThemeCards(validMode);

            if (!options.silentBroadcast) {
                bus.post({ type: "theme-change", theme: validMode, source: shellConfig.source });
            }
            if (!options.silentCallback && typeof shellConfig.onThemeChange === "function") {
                shellConfig.onThemeChange(validMode, dark);
            }
            return validMode;
        }

        function bindOsListener() {
            if (osMediaBound) return;
            osMediaBound = true;
            var media = global.matchMedia ? global.matchMedia("(prefers-color-scheme: dark)") : null;
            if (media && typeof media.addEventListener === "function") {
                media.addEventListener("change", function () {
                    if (get() === "system") {
                        var dark = applyResolved("system");
                        if (typeof shellConfig.onThemeChange === "function") {
                            shellConfig.onThemeChange("system", dark);
                        }
                    }
                });
            }
        }

        return Object.freeze({
            get: get,
            isDark: isDark,
            applyResolved: applyResolved,
            syncThemeCards: syncThemeCards,
            set: set,
            bindOsListener: bindOsListener
        });
    })();

    /* ========================================================================
     * 5. CROSS-TAB SUITE BUS (BroadcastChannel + storage + bfcache)
     * ======================================================================== */
    var bus = (function () {
        var channel = null;
        var subscribers = [];
        var storageBound = false;

        function close() {
            if (!channel) return;
            try { channel.close(); } catch (e) {}
            channel = null;
        }

        function open() {
            if (channel) return;
            try {
                if ("BroadcastChannel" in global) {
                    channel = new BroadcastChannel("clivet_suite_bus");
                    channel.onmessage = function (ev) {
                        var msg = ev && ev.data;
                        if (!msg || !msg.type || msg.source === shellConfig.source) return;

                        if (msg.type === "theme-change" && msg.theme) {
                            theme.set(msg.theme, { silentBroadcast: true });
                        } else if (msg.type === "lang-change" && msg.lang) {
                            i18n.setLanguage(msg.lang, { silentBroadcast: true, skipRecordUsage: true });
                        } else if (msg.type === "request-sync") {
                            post({
                                type: "sync-state",
                                theme: theme.get(),
                                lang: i18n.getCurrentLang(),
                                source: shellConfig.source
                            });
                        } else if (msg.type === "sync-state") {
                            if (msg.theme && msg.theme !== theme.get()) {
                                theme.set(msg.theme, { silentBroadcast: true });
                            }
                            if (msg.lang && msg.lang !== i18n.getCurrentLang()) {
                                i18n.setLanguage(msg.lang, { silentBroadcast: true, skipRecordUsage: true });
                            }
                        } else if (msg.type === "file-handoff") {
                            var myId = shellConfig.toolId || shellConfig.source;
                            if (typeof shellConfig.onHandoffFile === "function" && shellConfig.source !== "hub" && myId && msg.toolId === myId) {
                                triggerAutoHandoffConsume();
                            }
                        }

                        for (var i = 0; i < subscribers.length; i++) {
                            try { subscribers[i](msg); } catch (err) {}
                        }
                    };
                }
            } catch (e) {
                channel = null;
            }
        }

        function post(payload) {
            if (!channel || !payload) return;
            try { channel.postMessage(payload); } catch (e) {}
        }

        function subscribe(fn) {
            if (typeof fn !== "function") return function () {};
            subscribers.push(fn);
            return function () {
                var idx = subscribers.indexOf(fn);
                if (idx !== -1) subscribers.splice(idx, 1);
            };
        }

        function bindStorageAndLifecycle() {
            if (storageBound) return;
            storageBound = true;

            global.addEventListener("storage", function (e) {
                if (!e || !e.key) return;
                if (e.key === "clivet_theme") {
                    theme.set(e.newValue || "system", { silentBroadcast: true });
                } else if (e.key === "clivet_lang") {
                    i18n.setLanguage(e.newValue || "en", { silentBroadcast: true, skipRecordUsage: true });
                } else if (e.key === "clivet_lang_favs") {
                    modal.renderLanguageGrids();
                }
                if (typeof shellConfig.onStorageChange === "function") {
                    shellConfig.onStorageChange(e);
                }
            });

            global.addEventListener("pagehide", function () {
                modal.cancelCopyFeedback("btn-copy-sysinfo");
                close();
                hud.hide(true);
            });

            global.addEventListener("pageshow", function (ev) {
                open();
                if (!ev.persisted) return;
                hud.hide(true);
                var storedTheme = theme.get();
                theme.set(storedTheme, { silentBroadcast: true });
                var storedLang = storage.get("clivet_lang");
                var langChanged = Boolean(storedLang && storedLang !== i18n.getCurrentLang());
                if (langChanged) {
                    i18n.setLanguage(storedLang, { silentBroadcast: true, skipRecordUsage: true, silentCallback: true });
                } else {
                    modal.renderLanguageGrids();
                    i18n.translateDOM(document);
                }
                if (typeof shellConfig.onBfcacheRestore === "function") {
                    shellConfig.onBfcacheRestore({ langChanged: langChanged, theme: storedTheme });
                } else if (langChanged && typeof shellConfig.onLangChange === "function") {
                    shellConfig.onLangChange(i18n.getCurrentLang());
                }
            });
        }

        return Object.freeze({
            open: open,
            close: close,
            post: post,
            subscribe: subscribe,
            bindStorageAndLifecycle: bindStorageAndLifecycle
        });
    })();

    /* ========================================================================
     * 6. INDEXEDDB FILE HANDOFF BRIDGE
     * ======================================================================== */
    var fileBridge = (function () {
        var DB_NAME = "clivet_suite_bridge";
        var STORE_NAME = "file_handoff";
        var DB_VER = 1;

        function openDb() {
            return new Promise(function (resolve, reject) {
                try {
                    if (!global.indexedDB) {
                        reject(new Error("IndexedDB unavailable"));
                        return;
                    }
                    var req = indexedDB.open(DB_NAME, DB_VER);
                    req.onupgradeneeded = function (e) {
                        var db = e.target.result;
                        if (!db.objectStoreNames.contains(STORE_NAME)) {
                            db.createObjectStore(STORE_NAME);
                        }
                    };
                    req.onsuccess = function (e) {
                        var db = e.target.result;
                        db.onversionchange = function () { try { db.close(); } catch (err) {} };
                        resolve(db);
                    };
                    req.onerror = function (e) { reject((e && e.target && e.target.error) || new Error("IDB open error")); };
                    req.onblocked = function () { reject(new Error("IDB blocked")); };
                } catch (err) {
                    reject(err);
                }
            });
        }

        function hasHandoffQueryParam() {
            try {
                if (typeof URLSearchParams === "function") {
                    return new URLSearchParams(global.location.search).get("handoff") === "latest";
                }
            } catch (e) {}
            return /[?&]handoff=latest(?:&|$)/.test(global.location.search || "");
        }

        function stripHandoffQueryParam() {
            try {
                if (!global.history || typeof global.history.replaceState !== "function") return;
                if (!hasHandoffQueryParam()) return;
                var search = global.location.search || "";
                var nextSearch = "";
                if (typeof URLSearchParams === "function") {
                    var params = new URLSearchParams(search);
                    params.delete("handoff");
                    var serialized = params.toString();
                    nextSearch = serialized ? ("?" + serialized) : "";
                } else {
                    nextSearch = search.replace(/([?&])handoff=latest(&|$)/, function (_, p1, p2) {
                        return p2 === "&" ? p1 : "";
                    });
                    if (nextSearch === "?") nextSearch = "";
                }
                var cleanUrl = global.location.pathname + nextSearch + (global.location.hash || "");
                global.history.replaceState(global.history.state, "", cleanUrl);
            } catch (e) {}
        }

        async function stageLatestFile(file, ext) {
            var record = {
                blob: file,
                name: file.name || ("staged" + ext),
                size: file.size || 0,
                type: file.type || "application/octet-stream",
                ext: ext,
                lastModified: file.lastModified || Date.now(),
                stagedAt: Date.now()
            };
            var db = null;
            try {
                db = await openDb();
                await new Promise(function (resolve, reject) {
                    try {
                        var tx = db.transaction(STORE_NAME, "readwrite");
                        tx.oncomplete = function () { resolve(true); };
                        tx.onerror = function (ev) { reject((ev && ev.target && ev.target.error) || new Error("IDB tx error")); };
                        tx.onabort = function (ev) { reject((ev && ev.target && ev.target.error) || new Error("IDB tx aborted")); };
                        tx.objectStore(STORE_NAME).put(record, "latest");
                    } catch (err) { reject(err); }
                });
                return { persisted: true, meta: record };
            } catch (e) {
                return { persisted: false, meta: record };
            } finally {
                if (db) {
                    try { db.close(); } catch (closeErr) {}
                }
            }
        }

        async function clearLatestFile() {
            var db = null;
            try {
                db = await openDb();
                await new Promise(function (resolve) {
                    try {
                        var tx = db.transaction(STORE_NAME, "readwrite");
                        tx.oncomplete = function () { resolve(); };
                        tx.onerror = function () { resolve(); };
                        tx.onabort = function () { resolve(); };
                        tx.objectStore(STORE_NAME).delete("latest");
                    } catch (err) { resolve(); }
                });
            } catch (e) {
            } finally {
                if (db) {
                    try { db.close(); } catch (closeErr) {}
                }
            }
        }

        async function hasLatestFile() {
            var db = null;
            try {
                db = await openDb();
                return await new Promise(function (resolve) {
                    try {
                        var tx = db.transaction(STORE_NAME, "readonly");
                        var store = tx.objectStore(STORE_NAME);
                        var req = typeof store.getKey === "function" ? store.getKey("latest") : store.get("latest");
                        req.onsuccess = function () { resolve(req.result !== undefined); };
                        req.onerror = function () { resolve(true); };
                        tx.onabort = function () { resolve(true); };
                    } catch (err) { resolve(true); }
                });
            } catch (e) {
                return true;
            } finally {
                if (db) {
                    try { db.close(); } catch (closeErr) {}
                }
            }
        }

        async function consumeLatestFile() {
            var db = null;
            var record = null;
            try {
                db = await openDb();
                record = await new Promise(function (resolve, reject) {
                    try {
                        var tx = db.transaction(STORE_NAME, "readwrite");
                        var store = tx.objectStore(STORE_NAME);
                        var found = null;
                        var req = store.get("latest");
                        req.onsuccess = function () {
                            found = req.result || null;
                            if (found) {
                                try { store.delete("latest"); } catch (delErr) {}
                            }
                        };
                        req.onerror = function () { found = null; };
                        tx.oncomplete = function () { resolve(found); };
                        tx.onerror = function (ev) { reject((ev && ev.target && ev.target.error) || new Error("IDB consume error")); };
                        tx.onabort = function (ev) { reject((ev && ev.target && ev.target.error) || new Error("IDB consume aborted")); };
                    } catch (err) { reject(err); }
                });
            } catch (e) {
                record = null;
            } finally {
                if (db) {
                    try { db.close(); } catch (closeErr) {}
                }
            }

            if (hasHandoffQueryParam()) {
                stripHandoffQueryParam();
            }

            if (!record || !record.blob) return null;
            return {
                blob: record.blob,
                name: record.name || ("handoff" + (record.ext || "")),
                size: typeof record.size === "number" ? record.size : (record.blob.size || 0),
                type: record.type || record.blob.type || "application/octet-stream",
                ext: record.ext || "",
                lastModified: record.lastModified || Date.now(),
                stagedAt: record.stagedAt || Date.now()
            };
        }

        return Object.freeze({
            stageLatestFile: stageLatestFile,
            clearLatestFile: clearLatestFile,
            hasLatestFile: hasLatestFile,
            consumeLatestFile: consumeLatestFile,
            hasHandoffQueryParam: hasHandoffQueryParam
        });
    })();

    function triggerAutoHandoffConsume() {
        if (handoffInFlight || typeof shellConfig.onHandoffFile !== "function") return;
        handoffInFlight = true;
        fileBridge.consumeLatestFile().then(function (record) {
            handoffInFlight = false;
            if (!record) return;
            if (record.stagedAt && record.stagedAt === lastConsumedHandoffStamp) return;
            lastConsumedHandoffStamp = record.stagedAt || Date.now();
            try {
                shellConfig.onHandoffFile(record);
            } catch (err) {}
        }).catch(function () {
            handoffInFlight = false;
        });
    }

    /* ========================================================================
     * 7. TOAST STACK (Auto-Mount + Pause-on-Hover + GPU Spring)
     * ======================================================================== */
    var toast = (function () {
        function ensureMounted() {
            var stack = document.getElementById("toast-stack");
            if (!stack && document.body) {
                var wrap = document.createElement("div");
                wrap.id = "toast-stack";
                wrap.className = "toast-stack";
                wrap.innerHTML =
                    '<div id="error-toast" role="alert" aria-live="assertive" class="hidden toast-item toast-err">' +
                        '<div class="toast-icon toast-icon-err">' +
                            '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.75">' +
                                '<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>' +
                            "</svg>" +
                        "</div>" +
                        '<span id="error-toast-text" class="toast-msg">' + util.escapeHtml(i18n.t("toastErrorDefault") || "Error") + "</span>" +
                        '<button id="btn-close-error-toast" type="button" aria-label="' + util.escapeHtml(i18n.t("closePanel") || "Close panel") + '" class="hit-44 toast-close">' +
                            '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.1">' +
                                '<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path>' +
                            "</svg>" +
                        "</button>" +
                    "</div>" +
                    '<div id="success-toast" role="status" aria-live="polite" class="hidden toast-item toast-succ">' +
                        '<div class="toast-icon toast-icon-succ">' +
                            '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.75">' +
                                '<path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"></path>' +
                            "</svg>" +
                        "</div>" +
                        '<span id="success-toast-text" class="toast-msg">' + util.escapeHtml(i18n.t("toastSuccessDefault") || "Success") + "</span>" +
                        '<button id="btn-close-success-toast" type="button" aria-label="' + util.escapeHtml(i18n.t("closePanel") || "Close panel") + '" class="hit-44 toast-close">' +
                            '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.1">' +
                                '<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path>' +
                            "</svg>" +
                        "</button>" +
                    "</div>";
                document.body.appendChild(wrap);
                stack = wrap;
            }

            var btnErrClose = document.getElementById("btn-close-error-toast");
            if (btnErrClose && !btnErrClose.dataset.shellBound) {
                btnErrClose.dataset.shellBound = "1";
                btnErrClose.addEventListener("click", function () { dismiss("error-toast"); });
            }
            var btnSuccClose = document.getElementById("btn-close-success-toast");
            if (btnSuccClose && !btnSuccClose.dataset.shellBound) {
                btnSuccClose.dataset.shellBound = "1";
                btnSuccClose.addEventListener("click", function () { dismiss("success-toast"); });
            }
            return stack;
        }

        function dismiss(toastId) {
            var el = document.getElementById(toastId);
            if (!el || el.classList.contains("hidden")) return;
            clearTimeout(el._hideTimer);
            clearTimeout(el._collapseTimer);
            if (el._showRaf) { cancelAnimationFrame(el._showRaf); el._showRaf = 0; }
            el.classList.remove("is-shown");
            el._collapseTimer = setTimeout(function () {
                el.classList.add("hidden");
            }, util.prefersReducedMotion() ? 0 : 260);
        }

        function show(toastId, textId, msg, duration) {
            ensureMounted();
            var el = document.getElementById(toastId);
            var textEl = document.getElementById(textId);
            if (!el || !textEl) return;

            if (!el.dataset.hoverBound) {
                el.dataset.hoverBound = "1";
                var pauseHide = function () { clearTimeout(el._hideTimer); };
                var resumeHide = function () {
                    if (el.classList.contains("hidden")) return;
                    clearTimeout(el._hideTimer);
                    el._hideTimer = setTimeout(function () { dismiss(toastId); }, 2000);
                };
                el.addEventListener("mouseenter", pauseHide);
                el.addEventListener("focusin", pauseHide);
                el.addEventListener("mouseleave", resumeHide);
                el.addEventListener("focusout", resumeHide);
            }

            clearTimeout(el._hideTimer);
            clearTimeout(el._collapseTimer);
            if (el._showRaf) { cancelAnimationFrame(el._showRaf); el._showRaf = 0; }
            textEl.textContent = msg;
            el.classList.remove("hidden");

            el._showRaf = requestAnimationFrame(function () {
                el._showRaf = requestAnimationFrame(function () {
                    el._showRaf = 0;
                    el.classList.add("is-shown");
                });
            });

            el._hideTimer = setTimeout(function () { dismiss(toastId); }, duration || 4000);
        }

        function error(msg, duration) {
            show("error-toast", "error-toast-text", msg || i18n.t("toastErrorDefault") || "Error", duration || 4200);
        }

        function success(msg, duration) {
            show("success-toast", "success-toast-text", msg || i18n.t("toastSuccessDefault") || "Success", duration || 3600);
        }

        return Object.freeze({
            ensureMounted: ensureMounted,
            success: success,
            error: error,
            dismiss: dismiss
        });
    })();

    /* ========================================================================
     * 8. UNIVERSAL APPLE HUD POPOVER (Standard + Error Validation + Tracking)
     * ======================================================================== */
    var hud = (function () {
        var hudEl = null;
        var initialized = false;
        var showTimer = null;
        var cooldownTimer = null;
        var touchTimer = null;
        var hideTouchTimer = null;
        var clearLongPressTimer = null;
        var activeTarget = null;
        var isVisible = false;
        var isWarm = false;
        var didLongPress = false;
        var lastPointerX = null;
        var renderRaf = 0;
        var moveRaf = 0;
        var isActiveTrackable = false;
        var activeRect = null;
        var activeHudWidth = 80;
        var activeHudHeight = 24;
        var lastMeasuredKey = "";
        var hoveredCardLink = null;
        var hoveredCardLinkRect = null;

        var TARGET_SELECTOR =
            "[data-apple-hud], [data-apple-hud-raw], [data-err-msg], [data-hud-if-truncated='1'], [data-hud-track], .tool-card-link, .qa-card-link, button[title], [data-tip-title], [data-original-title]";

        function isPointerInRect(rect, x, y) {
            return Boolean(rect && x >= rect.left - 4 && x <= rect.right + 4 && y >= rect.top - 4 && y <= rect.bottom + 4);
        }

        function ensureMounted() {
            if (!hudEl || !hudEl.isConnected) {
                hudEl = document.getElementById("apple-hud-popover");
                if (!hudEl && document.body) {
                    hudEl = document.createElement("div");
                    hudEl.id = "apple-hud-popover";
                    hudEl.setAttribute("role", "tooltip");
                    hudEl.setAttribute("aria-hidden", "true");
                    document.body.insertBefore(hudEl, document.body.firstChild);
                }
            }
            return hudEl;
        }

        function resolvePayload(el) {
            if (!el) return { text: "", isError: false };

            var errMsg = el.getAttribute("data-err-msg");
            if (errMsg && errMsg.trim() !== "") {
                return { text: errMsg.trim(), isError: true };
            }

            var isStretchedLink = Boolean(el.classList && (el.classList.contains("tool-card-link") || el.classList.contains("qa-card-link")));
            var isTruncatedOnly = isStretchedLink || el.getAttribute("data-hud-if-truncated") === "1";
            if (isTruncatedOnly) {
                if (el.scrollWidth > el.clientWidth + 1) {
                    var truncRaw = el.getAttribute("data-apple-hud-raw") || el.getAttribute("data-tip-title") || el.textContent.trim();
                    return { text: truncRaw, isError: false };
                }
                return { text: "", isError: false };
            }

            var raw = el.getAttribute("data-apple-hud-raw");
            if (raw && raw.trim() !== "") {
                return { text: raw, isError: false };
            }

            var key = el.getAttribute("data-apple-hud");
            if (key) {
                var translated = i18n.t(key);
                if (translated) return { text: translated, isError: false };
            }

            var fallback = el.getAttribute("data-tip-title") ||
                (el.dataset ? el.dataset.originalTitle : "") ||
                el.getAttribute("title") ||
                el.getAttribute("aria-label") ||
                "";

            return { text: fallback, isError: false };
        }

        function applyPositionAndRender(el, payload, isContinuous, isTouch) {
            var h = ensureMounted();
            if (!h || activeTarget !== el) return;
            var rect = el.getBoundingClientRect();
            if (!rect || (rect.width === 0 && rect.height === 0)) {
                h.classList.remove("hud-active", "hud-continuous", "hud-error");
                h.setAttribute("aria-hidden", "true");
                isVisible = false;
                return;
            }
            var viewW = global.innerWidth;
            var viewH = global.innerHeight;
            var text = payload.text;
            var isError = Boolean(payload.isError);
            var measureKey = (isError ? "E:" : "N:") + text;

            if (h.textContent !== text) h.textContent = text;
            h.classList.toggle("hud-error", isError);
            h.classList.toggle("hud-continuous", Boolean(isContinuous));

            if (measureKey !== lastMeasuredKey) {
                activeHudWidth = h.offsetWidth || 80;
                activeHudHeight = h.offsetHeight || 24;
                lastMeasuredKey = measureKey;
            }

            isVisible = true;
            isWarm = true;
            isActiveTrackable = el.hasAttribute("data-hud-track") || rect.width > 120;
            activeRect = rect;

            var w = activeHudWidth;
            var hH = activeHudHeight;
            var left;
            if (!isTouch && isActiveTrackable && typeof lastPointerX === "number" && lastPointerX >= rect.left && lastPointerX <= rect.right) {
                left = Math.round(lastPointerX - (w / 2));
            } else {
                left = Math.round(rect.left + (rect.width / 2) - (w / 2));
            }

            var top = isTouch ? Math.round(rect.top - hH - 12) : Math.round(rect.bottom + 6);
            if (left < 8) left = 8;
            if (left + w > viewW - 8) left = viewW - w - 8;
            if (isTouch && top < 8) {
                top = Math.round(rect.bottom + 12);
            } else if (!isTouch && (top + hH > viewH - 8)) {
                top = Math.round(rect.top - hH - 6);
            }

            h.style.setProperty("--hud-x", left + "px");
            h.style.setProperty("--hud-y", top + "px");
            h.classList.add("hud-active");
            h.setAttribute("aria-hidden", "false");
            el.setAttribute("aria-describedby", "apple-hud-popover");
        }

        function positionAndRender(el, payload, isContinuous, isTouch) {
            if (renderRaf) cancelAnimationFrame(renderRaf);
            renderRaf = requestAnimationFrame(function () {
                renderRaf = 0;
                applyPositionAndRender(el, payload, isContinuous, isTouch);
            });
        }

        function showInternal(el, instant, isTouch) {
            var h = ensureMounted();
            if (!h || !el) return;
            if (el.hasAttribute("title")) {
                el.dataset.originalTitle = el.getAttribute("title");
                el.removeAttribute("title");
            }
            var payload = resolvePayload(el);
            if (!payload.text || payload.text.trim() === "") {
                if (isVisible) hide(activeTarget === el);
                return;
            }

            clearTimeout(cooldownTimer);
            clearTimeout(showTimer);
            clearTimeout(hideTouchTimer);

            if (activeTarget && activeTarget !== el) activeTarget.removeAttribute("aria-describedby");
            activeTarget = el;

            if (instant || payload.isError || isVisible || isWarm) {
                positionAndRender(el, payload, isVisible, isTouch);
            } else {
                showTimer = setTimeout(function () {
                    positionAndRender(el, payload, false, isTouch);
                }, 100);
            }
        }

        function showFor(el, opts) {
            if (!el) return;
            var options = opts || {};
            var instant = options.instant !== false;
            var isTouch = Boolean(options.isTouch);
            showInternal(el, instant, isTouch);
        }

        function refresh(el) {
            var target = el || activeTarget;
            if (!target || target !== activeTarget) return;
            var payload = resolvePayload(target);
            if (!payload.text || payload.text.trim() === "") {
                hide(true);
                return;
            }
            positionAndRender(target, payload, isVisible, false);
        }

        function hide(immediate) {
            var h = ensureMounted();
            if (!h) return;
            clearTimeout(showTimer);
            clearTimeout(hideTouchTimer);
            if (renderRaf) { cancelAnimationFrame(renderRaf); renderRaf = 0; }
            if (moveRaf) { cancelAnimationFrame(moveRaf); moveRaf = 0; }
            isActiveTrackable = false;
            activeRect = null;
            if (activeTarget) {
                activeTarget.removeAttribute("aria-describedby");
                activeTarget = null;
            }
            h.classList.remove("hud-active", "hud-continuous", "hud-error");
            h.setAttribute("aria-hidden", "true");
            isVisible = false;
            clearTimeout(cooldownTimer);
            if (immediate) isWarm = false;
            else cooldownTimer = setTimeout(function () { isWarm = false; }, 250);
        }

        function findTarget(tgt) {
            return (tgt && typeof tgt.closest === "function") ? tgt.closest(TARGET_SELECTOR) : null;
        }

        function init() {
            ensureMounted();
            if (initialized) return;
            initialized = true;

            document.addEventListener("mousemove", function (e) {
                if (hoveredCardLink) {
                    if (!hoveredCardLink.isConnected) {
                        hoveredCardLink = null;
                        hoveredCardLinkRect = null;
                    } else {
                        if (!hoveredCardLinkRect) hoveredCardLinkRect = hoveredCardLink.getBoundingClientRect();
                        var overTitle = isPointerInRect(hoveredCardLinkRect, e.clientX, e.clientY);
                        if (overTitle && activeTarget !== hoveredCardLink) {
                            lastPointerX = e.clientX;
                            showInternal(hoveredCardLink, isWarm, false);
                        } else if (!overTitle && activeTarget === hoveredCardLink && (isVisible || showTimer)) {
                            hide(false);
                        }
                    }
                }
                if (!isVisible || !isActiveTrackable || !activeTarget || !activeRect) return;
                var prevX = lastPointerX;
                lastPointerX = e.clientX;
                if (!moveRaf && (prevX === null || Math.abs(e.clientX - prevX) >= 2)) {
                    moveRaf = requestAnimationFrame(function () {
                        moveRaf = 0;
                        if (!isVisible || !isActiveTrackable || !activeTarget || !activeRect) return;
                        var h = ensureMounted();
                        if (!h) return;
                        var clampedX = Math.max(activeRect.left, Math.min(lastPointerX, activeRect.right));
                        var left = Math.round(clampedX - (activeHudWidth / 2));
                        left = Math.max(8, Math.min(left, global.innerWidth - activeHudWidth - 8));
                        if (!h.classList.contains("hud-continuous")) h.classList.add("hud-continuous");
                        h.style.setProperty("--hud-x", left + "px");
                    });
                }
            }, { passive: true, capture: true });

            document.addEventListener("mouseover", function (e) {
                lastPointerX = e.clientX;
                var el = findTarget(e.target);
                if (el && el.classList && (el.classList.contains("tool-card-link") || el.classList.contains("qa-card-link"))) {
                    if (el.scrollWidth > el.clientWidth + 1) {
                        hoveredCardLink = el;
                        hoveredCardLinkRect = el.getBoundingClientRect();
                        if (isPointerInRect(hoveredCardLinkRect, e.clientX, e.clientY)) {
                            if (el !== activeTarget || !isVisible) showInternal(el, isWarm, false);
                        } else if (isVisible || activeTarget) {
                            hide(false);
                        }
                    } else {
                        hoveredCardLink = null;
                        hoveredCardLinkRect = null;
                        if (isVisible || activeTarget) hide(false);
                    }
                    return;
                }
                hoveredCardLink = null;
                hoveredCardLinkRect = null;
                if (el) {
                    if (el === activeTarget && isVisible) return;
                    showInternal(el, isWarm, false);
                } else if (isVisible || activeTarget) {
                    hide(false);
                }
            }, true);

            document.addEventListener("mouseout", function (e) {
                var el = findTarget(e.target);
                if (el && (!e.relatedTarget || !el.contains(e.relatedTarget))) {
                    if (el === hoveredCardLink) {
                        hoveredCardLink = null;
                        hoveredCardLinkRect = null;
                    }
                    hide(false);
                }
            }, true);

            document.addEventListener("focusin", function (e) {
                var el = findTarget(e.target);
                if (el) showInternal(el, true, false);
            }, true);

            document.addEventListener("focusout", function (e) {
                var el = findTarget(e.target);
                if (el) hide(true);
            }, true);

            document.addEventListener("touchstart", function (e) {
                var el = findTarget(e.target);
                clearTimeout(clearLongPressTimer);
                clearTimeout(hideTouchTimer);
                didLongPress = false;
                if (el) {
                    clearTimeout(touchTimer);
                    touchTimer = setTimeout(function () {
                        var payload = resolvePayload(el);
                        if (!payload.text) return;
                        didLongPress = true;
                        showInternal(el, true, true);
                        if (navigator.vibrate) navigator.vibrate(10);
                    }, 300);
                }
            }, { passive: true, capture: true });

            document.addEventListener("touchend", function () {
                clearTimeout(touchTimer);
                if (didLongPress) {
                    clearTimeout(clearLongPressTimer);
                    clearLongPressTimer = setTimeout(function () { didLongPress = false; }, 450);
                }
                if (isVisible) {
                    clearTimeout(hideTouchTimer);
                    hideTouchTimer = setTimeout(function () { hide(false); }, 900);
                }
            }, { passive: true });

            function cancelTouchHud() {
                clearTimeout(touchTimer);
                clearTimeout(clearLongPressTimer);
                didLongPress = false;
                if (isVisible) hide(true);
            }
            document.addEventListener("touchmove", cancelTouchHud, { passive: true });
            document.addEventListener("touchcancel", cancelTouchHud, { passive: true });

            document.addEventListener("click", function (e) {
                if (didLongPress) {
                    e.preventDefault();
                    e.stopPropagation();
                    clearTimeout(clearLongPressTimer);
                    didLongPress = false;
                }
            }, true);

            document.addEventListener("scroll", function () {
                hoveredCardLinkRect = null;
                if (isVisible || activeTarget) hide(true);
            }, { passive: true, capture: true });

            function onViewportChange() {
                lastMeasuredKey = "";
                hoveredCardLinkRect = null;
                if (isVisible || activeTarget) hide(true);
            }
            global.addEventListener("resize", onViewportChange, { passive: true });
            global.addEventListener("orientationchange", onViewportChange, { passive: true });
        }

        return Object.freeze({
            init: init,
            ensureMounted: ensureMounted,
            showFor: showFor,
            refresh: refresh,
            hide: hide
        });
    })();

    /* ========================================================================
     * 9. 3-TAB MENU MODAL & MORPHING COPY FEEDBACK
     * ======================================================================== */
    var modal = (function () {
        var lastFocusedTrigger = null;

        function rememberFocus(fallbackEl) {
            var active = document.activeElement;
            if (active && active !== document.body && active !== document.documentElement) {
                lastFocusedTrigger = active;
            } else {
                lastFocusedTrigger = fallbackEl || active;
            }
        }

        function restoreFocus() {
            if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function" && document.contains(lastFocusedTrigger)) {
                lastFocusedTrigger.focus({ preventScroll: true });
            }
            lastFocusedTrigger = null;
        }

        function buildDefaultModalHtml() {
            return (
                '<div id="menu-modal-bg" class="modal-backdrop"></div>' +
                '<div id="menu-modal-content" role="dialog" aria-modal="true" aria-labelledby="ui-modal-title" class="modal-dialog">' +
                    '<div class="modal-header">' +
                        '<div class="modal-header-left">' +
                            '<div class="modal-header-icon" aria-hidden="true">' +
                                '<svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.75">' +
                                    '<rect x="3" y="4.5" width="18" height="6.5" rx="3.25"/>' +
                                    '<circle cx="17.75" cy="7.75" r="1.75" fill="currentColor" stroke="none"/>' +
                                    '<rect x="3" y="13" width="18" height="6.5" rx="3.25"/>' +
                                    '<circle cx="6.25" cy="16.25" r="1.75" fill="currentColor" stroke="none"/>' +
                                "</svg>" +
                            "</div>" +
                            '<h2 id="ui-modal-title" class="modal-title">Menu</h2>' +
                        "</div>" +
                        '<button id="btn-close-menu" type="button" aria-label="Close panel" class="hit-44 hig-modal-close">' +
                            '<svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.1">' +
                                '<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path>' +
                            "</svg>" +
                        "</button>" +
                    "</div>" +
                    '<div class="modal-body-split">' +
                        '<div class="modal-sidebar custom-scrollbar" role="tablist" aria-labelledby="ui-settings-app">' +
                            '<div id="ui-settings-app" class="sidebar-eyebrow" role="presentation">Appearance &amp; Language</div>' +
                            '<button id="tab-btn-lang" type="button" role="tab" tabindex="0" class="tab-nav-btn is-active" aria-selected="true" aria-controls="tab-content-lang">' +
                                '<svg aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">' +
                                    '<path stroke-linecap="round" stroke-linejoin="round" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"></path>' +
                                "</svg>" +
                                '<span id="ui-lang-title">Language</span>' +
                            "</button>" +
                            '<button id="tab-btn-theme" type="button" role="tab" tabindex="-1" class="tab-nav-btn" aria-selected="false" aria-controls="tab-content-theme">' +
                                '<svg aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">' +
                                    '<path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>' +
                                "</svg>" +
                                '<span id="ui-theme-title">Appearance</span>' +
                            "</button>" +
                            '<div class="sidebar-divider" aria-hidden="true" role="presentation"></div>' +
                            '<button id="tab-btn-about" type="button" role="tab" tabindex="-1" class="tab-nav-btn" aria-selected="false" aria-controls="tab-content-about">' +
                                '<svg aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">' +
                                    '<path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>' +
                                "</svg>" +
                                '<span id="ui-about-title">About</span>' +
                            "</button>" +
                        "</div>" +
                        '<div class="modal-content-pane custom-scrollbar">' +
                            '<div id="tab-content-lang" class="settings-pane" role="tabpanel" aria-labelledby="tab-btn-lang">' +
                                '<h3 id="ui-fav-title" class="pane-section-title">Favorites</h3>' +
                                '<div id="fav-lang-grid" class="lang-grid"></div>' +
                                '<h3 id="ui-all-title" class="pane-section-title">All Languages</h3>' +
                                '<div id="all-lang-grid" class="lang-grid"></div>' +
                            "</div>" +
                            '<div id="tab-content-theme" class="settings-pane hidden" role="tabpanel" aria-labelledby="tab-btn-theme">' +
                                '<h3 id="ui-theme-section" class="pane-section-title">Appearance</h3>' +
                                '<p id="ui-theme-desc" class="theme-desc">Choose the appearance of the application.</p>' +
                                '<div class="theme-grid">' +
                                    '<button id="theme-card-light" type="button" class="theme-card" aria-pressed="false">' +
                                        '<svg aria-hidden="true" class="theme-card-check" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 13 9.5 17.5 19 7"/></svg>' +
                                        '<svg aria-hidden="true" width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.65">' +
                                            '<path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>' +
                                        "</svg>" +
                                        '<span id="ui-theme-light">Light</span>' +
                                    "</button>" +
                                    '<button id="theme-card-dark" type="button" class="theme-card" aria-pressed="false">' +
                                        '<svg aria-hidden="true" class="theme-card-check" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 13 9.5 17.5 19 7"/></svg>' +
                                        '<svg aria-hidden="true" width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.65">' +
                                            '<path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>' +
                                        "</svg>" +
                                        '<span id="ui-theme-dark">Dark</span>' +
                                    "</button>" +
                                    '<button id="theme-card-system" type="button" class="theme-card" aria-pressed="true">' +
                                        '<svg aria-hidden="true" class="theme-card-check" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 13 9.5 17.5 19 7"/></svg>' +
                                        '<svg aria-hidden="true" width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.65">' +
                                            '<path stroke-linecap="round" stroke-linejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>' +
                                        "</svg>" +
                                        '<span id="ui-theme-sys">System</span>' +
                                    "</button>" +
                                "</div>" +
                            "</div>" +
                            '<div id="tab-content-about" class="settings-pane hidden" role="tabpanel" aria-labelledby="tab-btn-about">' +
                                '<div class="pane-stack">' +
                                    '<div class="about-hero-row">' +
                                        '<div class="about-logo-box" aria-hidden="true">' + CLIVET_LOGO_SVG + "</div>" +
                                        "<div>" +
                                            '<h2 id="ui-about-main-title" class="about-title">Clivet Diagnostic Suite</h2>' +
                                            '<p id="ui-about-subtitle" class="about-sub">Field Service Hub</p>' +
                                        "</div>" +
                                    "</div>" +
                                    '<div class="about-meta-grid">' +
                                        '<div class="hig-inset-group">' +
                                            '<span id="ui-about-version" class="meta-lbl">Version</span>' +
                                            '<span class="meta-val app-version">-</span>' +
                                        "</div>" +
                                        '<div class="hig-inset-group">' +
                                            '<span id="ui-about-release" class="meta-lbl">Release Date</span>' +
                                            '<span class="meta-val app-date">-</span>' +
                                        "</div>" +
                                    "</div>" +
                                    '<div class="about-copy-row">' +
                                        '<button id="btn-copy-sysinfo" type="button" aria-live="polite" class="hit-44 hig-btn hig-btn-tinted hig-btn-sm copy-morph-btn">' +
                                            '<svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">' +
                                                '<path stroke-linecap="round" stroke-linejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75"></path>' +
                                            "</svg>" +
                                            '<span id="ui-copy-sysinfo">Copy Info for Support</span>' +
                                        "</button>" +
                                    "</div>" +
                                    '<div class="disclaimer-box">' +
                                        '<h3 class="disclaimer-title">' +
                                            '<svg aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.75">' +
                                                '<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>' +
                                            "</svg>" +
                                            '<span id="ui-about-disc-title">Disclaimer</span>' +
                                        "</h3>" +
                                        '<p id="ui-about-disc-text" class="disclaimer-text"></p>' +
                                    "</div>" +
                                "</div>" +
                            "</div>" +
                        "</div>" +
                    "</div>" +
                "</div>"
            );
        }

        function ensureMounted() {
            var m = document.getElementById("menu-modal");
            if (!m && document.body) {
                m = document.createElement("div");
                m.id = "menu-modal";
                m.className = "modal-root";
                m.setAttribute("aria-hidden", "true");
                m.innerHTML = buildDefaultModalHtml();
                document.body.appendChild(m);
            }
            if (!m || m.dataset.shellBound === "1") return m;
            m.dataset.shellBound = "1";

            var btnClose = document.getElementById("btn-close-menu");
            if (btnClose) btnClose.addEventListener("click", function () { close(); });
            var bg = document.getElementById("menu-modal-bg");
            if (bg) bg.addEventListener("click", function () { close(); });

            ["lang", "theme", "about"].forEach(function (tabId) {
                var btn = document.getElementById("tab-btn-" + tabId);
                if (btn) btn.addEventListener("click", function () { switchTab(tabId); });
            });

            var sidebar = m.querySelector(".modal-sidebar");
            if (sidebar) {
                if (!sidebar.hasAttribute("data-active-tab")) {
                    sidebar.setAttribute("data-active-tab", "lang");
                }
                var tabOrder = ["lang", "theme", "about"];
                sidebar.addEventListener("keydown", function (e) {
                    var currBtn = e.target && e.target.closest ? e.target.closest('[role="tab"]') : null;
                    if (!currBtn) return;
                    var currIdx = tabOrder.indexOf(currBtn.id.replace("tab-btn-", ""));
                    if (currIdx === -1) return;
                    var nextIdx = -1;
                    if (e.key === "ArrowDown" || e.key === "ArrowRight") nextIdx = (currIdx + 1) % tabOrder.length;
                    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") nextIdx = (currIdx - 1 + tabOrder.length) % tabOrder.length;
                    else if (e.key === "Home") nextIdx = 0;
                    else if (e.key === "End") nextIdx = tabOrder.length - 1;
                    if (nextIdx === -1) return;
                    e.preventDefault();
                    switchTab(tabOrder[nextIdx]);
                    var nextBtn = document.getElementById("tab-btn-" + tabOrder[nextIdx]);
                    if (nextBtn) nextBtn.focus({ preventScroll: true });
                });
            }

            ["light", "dark", "system"].forEach(function (mode) {
                var card = document.getElementById("theme-card-" + mode);
                if (card) card.addEventListener("click", function () { theme.set(mode); });
            });

            ["fav-lang-grid", "all-lang-grid"].forEach(function (gridId) {
                var grid = document.getElementById(gridId);
                if (grid) {
                    grid.addEventListener("click", function (e) {
                        var btn = e.target && e.target.closest ? e.target.closest("[data-lang-select]") : null;
                        if (btn) i18n.setLanguage(btn.getAttribute("data-lang-select"));
                    });
                }
            });

            var btnCopySys = document.getElementById("btn-copy-sysinfo");
            if (btnCopySys) {
                btnCopySys.addEventListener("click", function () { copySystemInfo("btn-copy-sysinfo"); });
            }

            return m;
        }

        function syncLanguageSelection() {
            var activeLang = i18n.getCurrentLang();
            document.querySelectorAll(".lang-btn").forEach(function (btn) {
                var isActive = btn.getAttribute("data-lang-btn") === activeLang;
                btn.classList.toggle("is-active", isActive);
                btn.setAttribute("aria-pressed", String(isActive));
            });
        }

        function renderFavoritesGridOnly() {
            var favGrid = document.getElementById("fav-lang-grid");
            if (!favGrid) return;
            var currentFavs = i18n.getFavorites();
            var favHtml = "";
            for (var i = 0; i < currentFavs.length; i++) {
                var k = currentFavs[i];
                if (!LANG_NAMES[k]) continue;
                favHtml += '<button type="button" data-lang-select="' + k + '" data-lang-btn="' + k + '" class="lang-btn">' +
                    FLAGS[k] + '<span class="lang-btn-label">' + util.escapeHtml(LANG_NAMES[k]) + "</span>" + LANG_CHECK_SVG +
                    "</button>";
            }
            favGrid.innerHTML = favHtml;
            syncLanguageSelection();
        }

        function renderLanguageGrids() {
            var favGrid = document.getElementById("fav-lang-grid");
            var allGrid = document.getElementById("all-lang-grid");
            if (!favGrid || !allGrid) return;

            var currentFavs = i18n.getFavorites();
            var favHtml = "";
            var allHtml = "";

            for (var f = 0; f < currentFavs.length; f++) {
                var fk = currentFavs[f];
                if (!LANG_NAMES[fk]) continue;
                favHtml += '<button type="button" data-lang-select="' + fk + '" data-lang-btn="' + fk + '" class="lang-btn">' +
                    FLAGS[fk] + '<span class="lang-btn-label">' + util.escapeHtml(LANG_NAMES[fk]) + "</span>" + LANG_CHECK_SVG +
                    "</button>";
            }
            Object.keys(LANG_NAMES).forEach(function (k) {
                allHtml += '<button type="button" data-lang-select="' + k + '" data-lang-btn="' + k + '" class="lang-btn">' +
                    FLAGS[k] + '<span class="lang-btn-label">' + util.escapeHtml(LANG_NAMES[k]) + "</span>" + LANG_CHECK_SVG +
                    "</button>";
            });
            favGrid.innerHTML = favHtml;
            allGrid.innerHTML = allHtml;
            syncLanguageSelection();
        }

        function cancelCopyFeedback(btnId) {
            var btn = document.getElementById(btnId);
            if (!btn) return;
            if (Array.isArray(btn._copyTimers)) {
                btn._copyTimers.forEach(function (timer) { clearTimeout(timer); });
                btn._copyTimers = null;
            }
            if (btn._copyRaf) {
                cancelAnimationFrame(btn._copyRaf);
                btn._copyRaf = 0;
            }
            if (btn._copyOriginalHtml !== undefined) {
                btn.innerHTML = btn._copyOriginalHtml;
                btn._copyOriginalHtml = undefined;
            }
            btn.classList.remove("copy-out", "copy-success", "copy-in");
            btn.style.width = "";
            delete btn.dataset.copyState;
            delete btn.dataset.copyLang;
        }

        function copyWithFeedback(text, btnId, duration) {
            var btn = document.getElementById(btnId);
            if (!btn || btn.dataset.copyState) return;
            util.copyText(text).then(function () {
                cancelCopyFeedback(btnId);
                var originalHtml = btn.innerHTML;
                var copyLang = i18n.getCurrentLang();
                var startWidth = Math.ceil(btn.getBoundingClientRect().width);
                var reducedMotion = util.prefersReducedMotion();
                var copiedLabel = i18n.t("copied") || "Copied";
                var menu = document.getElementById("menu-modal");
                var isInsideMenu = Boolean(menu && menu.contains(btn));
                var timers = [];

                btn._copyTimers = timers;
                btn._copyOriginalHtml = originalHtml;
                btn.dataset.copyState = "done";
                btn.dataset.copyLang = copyLang;
                if (startWidth > 0 && !reducedMotion) btn.style.width = startWidth + "px";
                btn.classList.add("copy-out");

                function schedule(fn, ms) {
                    var id = setTimeout(function () {
                        if (!btn.isConnected || btn.dataset.copyLang !== i18n.getCurrentLang() || (isInsideMenu && menu && !menu.classList.contains("is-open"))) {
                            cancelCopyFeedback(btnId);
                            i18n.translateDOM(document);
                            return;
                        }
                        fn();
                    }, ms);
                    timers.push(id);
                    return id;
                }

                schedule(function () {
                    btn.classList.remove("copy-out");
                    btn.innerHTML = '<svg class="copy-check" width="14" height="14" style="flex-shrink:0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.4" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path></svg><span>' + util.escapeHtml(copiedLabel) + "</span>";
                    if (startWidth > 0 && !reducedMotion) {
                        btn.style.width = "auto";
                        var targetWidth = Math.ceil(btn.getBoundingClientRect().width);
                        if (targetWidth > 0) {
                            btn.style.width = startWidth + "px";
                            void btn.offsetWidth;
                            btn._copyRaf = requestAnimationFrame(function () {
                                btn._copyRaf = 0;
                                btn.classList.add("copy-success");
                                btn.style.width = targetWidth + "px";
                            });
                        } else {
                            btn.style.width = "";
                            btn.classList.add("copy-success");
                        }
                    } else {
                        btn.classList.add("copy-success");
                    }
                }, 110);

                schedule(function () {
                    btn.classList.add("copy-out");
                    schedule(function () {
                        btn.classList.remove("copy-out", "copy-success");
                        var fromWidth = Math.ceil(btn.getBoundingClientRect().width);
                        btn.innerHTML = originalHtml;
                        btn._copyOriginalHtml = undefined;
                        i18n.translateDOM(document);
                        if (fromWidth > 0 && !reducedMotion) {
                            btn.style.width = "auto";
                            var restoreWidth = Math.ceil(btn.getBoundingClientRect().width);
                            if (restoreWidth > 0) {
                                btn.style.width = fromWidth + "px";
                                void btn.offsetWidth;
                                btn._copyRaf = requestAnimationFrame(function () {
                                    btn._copyRaf = 0;
                                    btn.style.width = restoreWidth + "px";
                                });
                            } else {
                                btn.style.width = "";
                            }
                        }
                        btn.classList.add("copy-in");
                        schedule(function () {
                            btn.classList.remove("copy-in");
                            btn.style.width = "";
                            btn._copyTimers = null;
                            delete btn.dataset.copyState;
                            delete btn.dataset.copyLang;
                        }, 280);
                    }, 110);
                }, duration || 1500);
            }).catch(function () {});
        }

        function copySystemInfo(btnId) {
            var meta = shellConfig.appMeta || {};
            var ver = meta.version || "v1.0.0";
            var rel = meta.date || new Date().toISOString().slice(0, 7);
            var extra = "";
            if (typeof meta.extraSupportInfo === "function") {
                try { extra = String(meta.extraSupportInfo() || ""); } catch (e) { extra = ""; }
            } else if (meta.extraSupportInfo) {
                extra = String(meta.extraSupportInfo);
            }
            var metaLine = ver + " | " + rel + (extra ? (" | " + extra) : "");
            var info = [
                i18n.resolveAppTitle(),
                i18n.resolveAppSubtitle(),
                metaLine,
                "Language: " + i18n.getCurrentLang(),
                "Browser: " + navigator.userAgent
            ].join("\n");
            copyWithFeedback(info, btnId || "btn-copy-sysinfo", 1500);
        }

        function switchTab(tabId) {
            var validTab = (tabId === "theme" || tabId === "about") ? tabId : "lang";
            if (validTab !== "about") cancelCopyFeedback("btn-copy-sysinfo");

            var m = document.getElementById("menu-modal");
            if (m) {
                var sidebar = m.querySelector(".modal-sidebar");
                if (sidebar) sidebar.setAttribute("data-active-tab", validTab);
                m.querySelectorAll(".settings-pane").forEach(function (el) { el.classList.add("hidden"); });
            }
            var pane = document.getElementById("tab-content-" + validTab);
            if (pane) pane.classList.remove("hidden");

            ["lang", "theme", "about"].forEach(function (id) {
                var btn = document.getElementById("tab-btn-" + id);
                if (btn) {
                    var isAct = id === validTab;
                    btn.classList.toggle("is-active", isAct);
                    btn.setAttribute("aria-selected", String(isAct));
                    btn.setAttribute("tabindex", isAct ? "0" : "-1");
                }
            });

            if (typeof shellConfig.onTabChange === "function") {
                shellConfig.onTabChange(validTab);
            }
        }

        function isOpen() {
            var m = document.getElementById("menu-modal");
            return Boolean(m && m.classList.contains("is-open") && m.dataset.closing !== "1");
        }

        function setModalState(openFlag, onClosed) {
            var m = ensureMounted();
            if (!m) return;
            var bg = document.getElementById("menu-modal-bg");
            var c = document.getElementById("menu-modal-content");
            var openBtn = document.getElementById("btn-open-menu");

            if (!openFlag && (!m.classList.contains("is-open") || m.dataset.closing === "1")) return;
            clearTimeout(m._closeTimer);
            if (m._onTransitionEnd && c) {
                c.removeEventListener("transitionend", m._onTransitionEnd);
                m._onTransitionEnd = null;
            }

            if (openFlag) {
                delete m.dataset.closing;
                m.setAttribute("aria-hidden", "false");
                if (openBtn) openBtn.setAttribute("aria-expanded", "true");
                m.classList.add("is-open");
                if (bg) bg.classList.add("is-open");
                if (c) c.classList.add("is-open");
                return;
            }

            m.dataset.closing = "1";
            if (m.contains(document.activeElement)) {
                restoreFocus();
            }
            m.setAttribute("aria-hidden", "true");
            if (openBtn) openBtn.setAttribute("aria-expanded", "false");
            m.classList.remove("is-open");
            if (bg) bg.classList.remove("is-open");
            if (c) c.classList.remove("is-open");

            function complete() {
                delete m.dataset.closing;
                cancelCopyFeedback("btn-copy-sysinfo");
                if (typeof shellConfig.onAfterCloseModal === "function") {
                    try { shellConfig.onAfterCloseModal(); } catch (err) {}
                }
                if (typeof onClosed === "function") onClosed();
            }

            if (util.prefersReducedMotion()) {
                complete();
                return;
            }

            function finalizeClose(e) {
                if (e && c && (e.target !== c || (e.propertyName !== "transform" && e.propertyName !== "opacity"))) return;
                if (c && m._onTransitionEnd) c.removeEventListener("transitionend", m._onTransitionEnd);
                m._onTransitionEnd = null;
                clearTimeout(m._closeTimer);
                if (m.classList.contains("is-open")) return;
                complete();
            }

            if (c) {
                m._onTransitionEnd = finalizeClose;
                c.addEventListener("transitionend", finalizeClose);
            }
            m._closeTimer = setTimeout(function () { finalizeClose(null); }, 360);
        }

        function open(defaultTab) {
            if (typeof shellConfig.canOpenModal === "function" && shellConfig.canOpenModal() === false) {
                return;
            }
            hud.hide(true);
            var menuTrigger = document.getElementById("btn-open-menu");
            var customTrigger = null;
            if (typeof shellConfig.onBeforeOpenModal === "function") {
                try { customTrigger = shellConfig.onBeforeOpenModal(); } catch (err) { customTrigger = null; }
            }
            if (customTrigger && customTrigger.nodeType === 1) {
                lastFocusedTrigger = customTrigger;
            } else {
                rememberFocus(menuTrigger);
            }
            var wasOpen = isOpen();
            switchTab(defaultTab || "lang");
            if (!wasOpen) {
                var mEl = document.getElementById("menu-modal");
                var sb = mEl ? mEl.querySelector(".modal-sidebar") : null;
                if (sb) void sb.offsetWidth;
            }
            setModalState(true);
            requestAnimationFrame(function () {
                var closeBtn = document.getElementById("btn-close-menu");
                if (closeBtn) closeBtn.focus({ preventScroll: true });
            });
        }

        function close(onClosed) {
            setModalState(false, onClosed);
        }

        return Object.freeze({
            ensureMounted: ensureMounted,
            open: open,
            close: close,
            isOpen: isOpen,
            switchTab: switchTab,
            renderLanguageGrids: renderLanguageGrids,
            renderFavoritesGridOnly: renderFavoritesGridOnly,
            syncLanguageSelection: syncLanguageSelection,
            getLastTrigger: function () { return lastFocusedTrigger; },
            setLastTrigger: function (el) { lastFocusedTrigger = el || null; },
            copyWithFeedback: copyWithFeedback,
            cancelCopyFeedback: cancelCopyFeedback,
            copySystemInfo: copySystemInfo
        });
    })();

/* ========================================================================
     * 10. VIEW SWITCHER & 120HZ SPATIAL VIEW TRANSITIONS
     * ======================================================================== */
    var viewSwitcher = (function () {
        var ICONS = Object.freeze({
            grid:
                '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.85">' +
                '<path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"></path>' +
                "</svg>",
            list:
                '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.85">' +
                '<path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"></path>' +
                "</svg>",
            grouped:
                '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.85">' +
                '<path stroke-linecap="round" stroke-linejoin="round" d="M3.75 5.25h16.5m-16.5 4.5h7.5m-7.5 4.5h16.5m-16.5 4.5h7.5"></path>' +
                "</svg>"
        });

        var MODES = [
            { mode: "grid", id: "btn-view-grid", hudKey: "viewGrid", fallbackLabel: "Grid view" },
            { mode: "list", id: "btn-view-list", hudKey: "viewList", fallbackLabel: "Compact list view" },
            { mode: "grouped", id: "btn-view-grouped", hudKey: "viewGrouped", fallbackLabel: "Grouped by category" }
        ];

        var activeTransition = null;

        function resolveElement(targetOrId, fallbackId) {
            if (!targetOrId) return fallbackId ? document.getElementById(fallbackId) : null;
            if (typeof targetOrId === "string") return document.getElementById(targetOrId);
            return targetOrId.nodeType === 1 ? targetOrId : null;
        }

        function normalizeMode(mode) {
            return (mode === "list" || mode === "grouped") ? mode : "grid";
        }

        function sync(targetOrId, activeMode) {
            var groupEl = resolveElement(targetOrId, "view-toggle-group");
            if (!groupEl) return;
            var current = normalizeMode(activeMode);
            groupEl.setAttribute("data-active-view", current);
            groupEl.querySelectorAll("[data-view-mode]").forEach(function (btn) {
                var isAct = btn.getAttribute("data-view-mode") === current;
                btn.setAttribute("aria-pressed", String(isAct));
            });
        }

        function mount(targetOrId, options) {
            var groupEl = resolveElement(targetOrId, "view-toggle-group");
            if (!groupEl) return null;
            var opts = (options && typeof options === "object") ? options : {};
            var activeMode = normalizeMode(opts.activeMode);

            groupEl.classList.add("view-toggle-group");
            groupEl.setAttribute("role", "group");
            groupEl.setAttribute("data-clv-view-switcher", "1");
            groupEl.setAttribute("aria-label", i18n.t("ariaView") || "Layout view");

            var hasCustomId = Boolean(groupEl.id && groupEl.id !== "view-toggle-group");
            var html = "";
            for (var i = 0; i < MODES.length; i++) {
                var m = MODES[i];
                var isAct = m.mode === activeMode;
                var label = i18n.t(m.hudKey) || m.fallbackLabel;
                var idAttr = hasCustomId ? "" : (' id="' + m.id + '"');
                html += '<button' + idAttr + ' type="button" class="view-toggle-btn" data-view-mode="' + m.mode + '" aria-pressed="' + String(isAct) + '" data-apple-hud="' + m.hudKey + '" aria-label="' + util.escapeHtml(label) + '">' +
                    ICONS[m.mode] +
                    "</button>";
            }
            groupEl.innerHTML = html;
            groupEl.setAttribute("data-active-view", activeMode);
            groupEl._onViewChange = typeof opts.onChange === "function" ? opts.onChange : null;

            if (groupEl.dataset.viewSwitcherBound !== "1") {
                groupEl.dataset.viewSwitcherBound = "1";
                groupEl.addEventListener("click", function (e) {
                    var btn = e.target && e.target.closest ? e.target.closest(".view-toggle-btn[data-view-mode]") : null;
                    if (!btn || !groupEl.contains(btn)) return;
                    var nextMode = normalizeMode(btn.getAttribute("data-view-mode"));
                    if (typeof groupEl._onViewChange === "function") {
                        groupEl._onViewChange(nextMode, groupEl);
                    } else {
                        sync(groupEl, nextMode);
                    }
                });
            }

            return groupEl;
        }

        function isCardVisible(card) {
            return !card.classList.contains("is-cat-hidden") &&
                !card.classList.contains("is-proto-hidden") &&
                !card.classList.contains("is-drop-hidden") &&
                !card.classList.contains("is-search-hidden");
        }

        function assignTransitionNames(containerEl, cardSelector, idAttr, maxCards) {
            if (!containerEl) return [];
            var selector = cardSelector || ".tool-card";
            var attr = idAttr || "data-tool-id";
            var limit = typeof maxCards === "number" && maxCards > 0 ? maxCards : 24;
            var viewH = global.innerHeight || 900;
            var cards = containerEl.querySelectorAll(selector);
            var namedCards = [];
            var usedNames = Object.create(null);

            for (var i = 0; i < cards.length && namedCards.length < limit; i++) {
                var card = cards[i];
                if (!isCardVisible(card)) continue;
                var rect = card.getBoundingClientRect();
                if (!rect || rect.width <= 0 || rect.height <= 0) continue;
                if (rect.bottom < -140 || rect.top > viewH + 140) continue;

                var rawId = card.getAttribute(attr) ||
                    card.getAttribute("data-tool-id") ||
                    card.getAttribute("data-sys-id") ||
                    ("item-" + i);
                var slug = String(rawId).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 44);
                var base = "clv-vt-" + (slug || "item");
                var candidate = base;
                var suffix = 2;
                while (usedNames[candidate]) {
                    candidate = base + "-" + suffix;
                    suffix++;
                }
                usedNames[candidate] = true;
                card.style.viewTransitionName = candidate;
                namedCards.push(card);
            }
            return namedCards;
        }

        function clearTransitionNames(cardsList) {
            if (!cardsList) return;
            for (var i = 0; i < cardsList.length; i++) {
                if (cardsList[i] && cardsList[i].style) {
                    cardsList[i].style.viewTransitionName = "";
                }
            }
        }

        function transition(mutator, options) {
            if (typeof mutator !== "function") return;
            var opts = (options && typeof options === "object") ? options : {};
            var onSettled = typeof opts.onSettled === "function" ? opts.onSettled : null;

            hud.hide(true);

            if (typeof document.startViewTransition !== "function" || util.prefersReducedMotion() || activeTransition) {
                mutator();
                if (onSettled) onSettled();
                return;
            }

            var containerEl = resolveElement(opts.container, null) || document;
            var cardSelector = opts.cardSelector || ".tool-card";
            var idAttr = opts.idAttr || "data-tool-id";
            var maxCards = typeof opts.maxCards === "number" && opts.maxCards > 0 ? opts.maxCards : 24;

            var oldNamedCards = assignTransitionNames(containerEl, cardSelector, idAttr, maxCards);
            var newNamedCards = [];

            function cleanup() {
                activeTransition = null;
                clearTransitionNames(oldNamedCards);
                clearTransitionNames(newNamedCards);
                if (onSettled) {
                    try { onSettled(); } catch (e) {}
                }
            }

            try {
                var vt = document.startViewTransition(function () {
                    mutator();
                    clearTransitionNames(oldNamedCards);
                    newNamedCards = assignTransitionNames(containerEl, cardSelector, idAttr, maxCards);
                });
                activeTransition = vt;
                if (vt && vt.finished && typeof vt.finished.then === "function") {
                    vt.finished.then(cleanup, cleanup);
                } else {
                    cleanup();
                }
            } catch (e) {
                cleanup();
                mutator();
                if (onSettled) {
                    try { onSettled(); } catch (err) {}
                }
            }
        }

        return Object.freeze({
            ICONS: ICONS,
            mount: mount,
            sync: sync,
            transition: transition
        });
    })();

    /* ========================================================================
     * 11. BOOTSTRAP & PUBLIC ENTRY POINT (ClivetShell.init / ClivetShell.reveal)
     * ======================================================================== */
    function bindGlobalShellEvents() {
        if (globalListenersBound) return;
        globalListenersBound = true;

        document.addEventListener("keydown", function (e) {
            if (typeof shellConfig.isExternalModalOpen === "function" && shellConfig.isExternalModalOpen()) {
                return;
            }
            if (!modal.isOpen()) return;
            var menuModal = document.getElementById("menu-modal");
            if (e.key === "Escape") {
                e.preventDefault();
                modal.close();
                return;
            }
            if (e.key === "Tab") {
                util.trapFocusInContainer(menuModal, e);
            }
        });
    }

    function wireHeaderControls() {
        var btnOpenMenu = document.getElementById("btn-open-menu");
        if (btnOpenMenu) {
            if (btnOpenMenu.dataset.shellIconNormalized !== "1") {
                btnOpenMenu.dataset.shellIconNormalized = "1";
                var tmp = document.createElement("div");
                tmp.innerHTML = MENU_ICON_SVG;
                var canonicalSvg = tmp.firstElementChild;
                if (canonicalSvg) {
                    var existingSvg = btnOpenMenu.querySelector("svg");
                    if (existingSvg) {
                        btnOpenMenu.replaceChild(canonicalSvg, existingSvg);
                    } else {
                        btnOpenMenu.insertBefore(canonicalSvg, btnOpenMenu.firstChild);
                    }
                }
            }
            if (!btnOpenMenu.dataset.shellBound) {
                btnOpenMenu.dataset.shellBound = "1";
                btnOpenMenu.addEventListener("click", function () { modal.open("lang"); });
            }
        }

        var btnBack = document.getElementById("btn-nav-tools");
        if (btnBack) {
            if (shellConfig.backHref) {
                btnBack.setAttribute("href", shellConfig.backHref);
            }
            if (!btnBack.dataset.shellBound) {
                btnBack.dataset.shellBound = "1";
                btnBack.addEventListener("click", function (e) {
                    if (typeof shellConfig.onBeforeBack === "function") {
                        var res = shellConfig.onBeforeBack(e);
                        if (res === false) {
                            e.preventDefault();
                        }
                    }
                });
            }
        }
    }

    function populateAppMeta() {
        var meta = shellConfig.appMeta || {};
        var ver = meta.version || "v1.0.0";
        var rel = meta.date || new Date().toISOString().slice(0, 7);
        document.querySelectorAll(".app-version").forEach(function (el) { el.textContent = ver; });
        document.querySelectorAll(".app-date").forEach(function (el) { el.textContent = rel; });
    }

    function reveal() {
        document.documentElement.classList.add("i18n-ready");
        if (global.__clivetI18nTimer) {
            clearTimeout(global.__clivetI18nTimer);
            global.__clivetI18nTimer = 0;
        }
    }

    function init(config) {
        var cfg = (config && typeof config === "object") ? config : {};
        shellConfig.source = cfg.source ? String(cfg.source) : "app";
        shellConfig.toolId = cfg.toolId ? String(cfg.toolId) : shellConfig.source;
        shellConfig.appMeta = Object.assign(
            { version: "v1.0.0", date: "", titleKey: "", subtitleKey: "", title: "", subtitle: "", extraSupportInfo: null },
            (cfg.appMeta && typeof cfg.appMeta === "object") ? cfg.appMeta : {}
        );
        shellConfig.toolDict = (cfg.toolDict && typeof cfg.toolDict === "object") ? cfg.toolDict : null;
        shellConfig.backHref = cfg.backHref ? String(cfg.backHref) : "";
        shellConfig.onBeforeBack = typeof cfg.onBeforeBack === "function" ? cfg.onBeforeBack : null;
        shellConfig.onLangChange = typeof cfg.onLangChange === "function" ? cfg.onLangChange : null;
        shellConfig.onThemeChange = typeof cfg.onThemeChange === "function" ? cfg.onThemeChange : null;
        shellConfig.onHandoffFile = typeof cfg.onHandoffFile === "function" ? cfg.onHandoffFile : null;
        shellConfig.canOpenModal = typeof cfg.canOpenModal === "function" ? cfg.canOpenModal : null;
        shellConfig.isExternalModalOpen = typeof cfg.isExternalModalOpen === "function" ? cfg.isExternalModalOpen : null;
        shellConfig.onBeforeOpenModal = typeof cfg.onBeforeOpenModal === "function" ? cfg.onBeforeOpenModal : null;
        shellConfig.onAfterCloseModal = typeof cfg.onAfterCloseModal === "function" ? cfg.onAfterCloseModal : null;
        shellConfig.onTabChange = typeof cfg.onTabChange === "function" ? cfg.onTabChange : null;
        shellConfig.onBfcacheRestore = typeof cfg.onBfcacheRestore === "function" ? cfg.onBfcacheRestore : null;
        shellConfig.onStorageChange = typeof cfg.onStorageChange === "function" ? cfg.onStorageChange : null;
        shellConfig.autoReveal = cfg.autoReveal !== false;

        i18n.init(shellConfig.toolDict);
        hud.init();
        toast.ensureMounted();
        modal.ensureMounted();
        wireHeaderControls();
        bindGlobalShellEvents();
        populateAppMeta();
        modal.renderLanguageGrids();
        theme.bindOsListener();
        theme.set(theme.get(), { silentBroadcast: true, silentCallback: true });
        bus.open();
        bus.bindStorageAndLifecycle();
        i18n.translateDOM(document);

        if (shellConfig.source !== "hub") {
            bus.post({ type: "request-sync", source: shellConfig.source });
        }

        if (typeof shellConfig.onHandoffFile === "function" && fileBridge.hasHandoffQueryParam()) {
            Promise.resolve().then(triggerAutoHandoffConsume);
        }

        if (shellConfig.autoReveal) {
            reveal();
        }

        return ClivetShell;
    }

    var ClivetShell = Object.freeze({
        storage: storage,
        util: util,
        i18n: i18n,
        theme: theme,
        bus: bus,
        fileBridge: fileBridge,
        toast: toast,
        hud: hud,
        modal: modal,
        viewSwitcher: viewSwitcher,
        init: init,
        reveal: reveal,
        getConfig: function () { return Object.assign({}, shellConfig); }
    });

    global.ClivetShell = ClivetShell;
})(typeof window !== "undefined" ? window : globalThis);